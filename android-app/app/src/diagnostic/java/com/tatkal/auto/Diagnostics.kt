package com.tatkal.auto

import android.app.*
import android.content.Intent
import android.os.*
import android.view.Gravity
import android.webkit.WebView
import android.widget.*
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.FileProvider
import org.json.*
import java.io.*
import java.util.zip.*

class Diagnostics : Application(), Application.ActivityLifecycleCallbacks {
    private val prefs by lazy { getSharedPreferences("diagnostics", MODE_PRIVATE) }
    private var enabled = true
    private val log by lazy { File(filesDir, "events.jsonl") }
    private val crash by lazy { File(filesDir, "last-crash") }
    private val archive by lazy { File(cacheDir, "reports/Rail_Debug_Report.zip") }
    private val script by lazy { assets.open("diagnose.js").bufferedReader().use { it.readText() } }
    private val handler = Handler(Looper.getMainLooper())
    private var active: MainActivity? = null
    private var generation = 0
    private var lastState = ""
    private var lastRoute = ""
    private var since = 0L
    private var lastSnapshot = 0L
    private var afterTap = false
    private var followUp = false
    private var sessionStart = System.currentTimeMillis()
    private var previous: JSONObject? = null
    private val seat = "SL|[123]A|3E|2S|CC|EC|EA"
    private val control = "(?:class_(?:$seat)|availability|search|fare|payment|login|book|date|from|to|calendar_cell|calendar|quota|passenger|insurance|upi|captcha|other)"
    private val controlState = Regex("$control:(visible|hidden|disabled|selected)")
    private val netCat = "(?:auth|search|train|availability|fare|booking|payment|captcha|api)"
    private val safeDetail = Regex("$control|img|link|script|video|audio|unknown|" +
        "(?:[45][0-9]{2}|0):$netCat|" +
        "(?:not_callable|property_access|undefined_symbol|syntax|unknown):(?:site|autofill|external|unknown):[0-9]{1,8}:[0-9]{1,8}")
    private val allowed = setOf("trusted_click","trusted_change","trusted_input",
        "synthetic_click","synthetic_change","synthetic_input","type_error","js_error",
        "promise_error","resource_error","http_error","invalid_from","invalid_to","invalid_date",
        "irctc_invalid_captcha","irctc_invalid_credentials","irctc_session_expired",
        "irctc_no_trains","irctc_not_available","irctc_server_busy")
    private val routes = setOf("train-search","train-list","passenger","booking","review","payment","other")

    override fun onCreate() {
        super.onCreate()
        enabled = prefs.getBoolean("enabled", true)
        val priorHandler = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { thread, error ->
            if (enabled) runCatching {
                val kind = when (error) {
                    is NullPointerException -> "null_pointer"
                    is IllegalStateException -> "illegal_state"
                    is OutOfMemoryError -> "memory"
                    else -> "uncaught"
                }
                val line = error.stackTrace.firstOrNull { it.className.startsWith("com.tatkal.auto.") }?.lineNumber
                crash.writeText("${System.currentTimeMillis()} $kind line=$line")
            }
            priorHandler?.uncaughtException(thread, error)
        }
        registerActivityLifecycleCallbacks(this)
    }

    private fun rows() = if (!log.exists()) emptyList() else log.readLines().mapNotNull {
        runCatching { JSONObject(it) }.getOrNull()
    }

    private fun add(kind: String, data: JSONObject = JSONObject()) {
        if (!enabled) return
        runCatching {
            if (log.length() > 512000) log.writeText(log.readLines().takeLast(150).joinToString("\n", postfix="\n"))
            log.appendText(data.put("schema",4).put("sessionStart",sessionStart).put("timeMs", System.currentTimeMillis()).put("event", kind).toString() + "\n")
        }.onFailure { enabled = false; toast("Recording stopped. Storage unavailable.") }
    }

    // Revalidate page-provided data before writing anything to disk.
    private val stages = setOf("run","popups","login","fields","queue","from","to","date",
        "search","availability","class","train","passengers","timer","observer","page",
        "insurance","upi","fare","captcha","booking")
    private val reasons = setOf("start","done","exception","cancel","waiting","timeout","resume",
        "busy","user_touch","pending_search","stop","render_wait","paused","stale","no_code",
        "missing","match","limit","locked","attempt","picked","not_picked","unconfirmed",
        "fields_match","check","detected","dialog","action","journey","other_page","mode",
        "not_ready","scheduled","clicked","skipped","ambiguous","click_attempt","navigation",
        "profile_change","installed","invalid_config","already_done","no_grid","no_day","manual",
        "disabled","enabled","visible","hidden","already_selected","unselected","selected_no",
        "selected_yes","no_modal","modal_open","pax_incomplete","pax_ready","code_first","code_last",
        "no_button","user_missing","pass_missing","confirm_only","captcha")
    private val framePattern = Regex("(?:site:|external:|autofill:)?[0-9]{1,7}:[0-9]{1,7}")
    private val actionKindSet = setOf("filled","clicked","skipped")
    private val actionNameRegex = Regex("[a-z0-9_:-]{1,48}")
    private val pageStateAllowed = mapOf(
        "loginOverlay" to setOf("open","closed"),
        "loginUser" to setOf("filled","empty","missing"),
        "loginPass" to setOf("filled","empty","missing"),
        "captcha" to setOf("visible","hidden"),
        "fromShape" to setOf("missing","empty","code_last","code_first","code_paren","code_embedded","text_only"),
        "toShape" to setOf("missing","empty","code_last","code_first","code_paren","code_embedded","text_only"),
        "insurance" to setOf("no","yes","unselected","missing"),
        "upi" to setOf("selected","unselected","missing"),
        "fare" to setOf("enabled","disabled","hidden","missing"),
        "modal" to setOf("open","closed")
    )

    private fun executionLog(input: JSONArray?): JSONArray {
        val result = JSONArray()
        if (input == null) return result
        for (index in 0 until minOf(96,input.length())) {
            val src = input.optJSONObject(index) ?: continue
            val stage = src.optString("stage")
            val reason = src.optString("reason")
            if (stage !in stages || reason !in reasons) continue
            val event = JSONObject().put("stage",stage).put("reason",reason)
            val at = src.optLong("at")
            if (at in (System.currentTimeMillis() - 120000L)..(System.currentTimeMillis() + 1000L)) event.put("timeMs",at)
            if (reason == "exception") {
                val kind = src.optString("kind")
                event.put("kind",if (kind in listOf("type","reference","range","other")) kind else "other")
                val frames = JSONArray()
                val raw = src.optJSONArray("frames")
                if (raw != null) for (j in 0 until minOf(4,raw.length())) {
                    val pos = raw.optString(j)
                    if (framePattern.matches(pos)) frames.put(pos)
                }
                event.put("frames",frames)
            }
            result.put(event)
        }
        return result
    }

    private val tapControl = Regex(control)
    private val sources = setOf("manual","automatic","script","unknown")
    private val inventoryKey = Regex("$control:(hidden|disabled|selected|visible):(button|a|input|span|div|td|other)")

    private fun cleanTaps(input: JSONArray?): JSONArray {
        val result = JSONArray()
        if (input == null) return result
        val now = System.currentTimeMillis()
        for (i in 0 until minOf(48,input.length())) {
            val tap = input.optJSONObject(i) ?: continue
            val source = tap.optString("source")
            val target = tap.optString("control")
            val route = tap.optString("route")
            val at = tap.optLong("at")
            if (at !in (now-120000L)..(now+1000L) || route !in routes || route == "payment") continue
            if (source !in sources || target == "other" || !tapControl.matches(target)) continue
            result.put(JSONObject().put("timeMs",at).put("route",route)
                .put("control",target).put("source",source))
        }
        return result
    }

    private fun cleanInventory(input: JSONArray?): JSONObject {
        val result = JSONObject()
        if (input == null) return result
        for (i in 0 until minOf(80,input.length())) {
            val item = input.optJSONObject(i) ?: continue
            val key = item.optString("key")
            if (inventoryKey.matches(key)) result.put(key,item.optInt("count").coerceIn(1,1000))
        }
        return result
    }

    private fun cleanAutoActions(input: JSONArray?): JSONArray {
        val result = JSONArray()
        if (input == null) return result
        val now = System.currentTimeMillis()
        for (i in 0 until minOf(64, input.length())) {
            val item = input.optJSONObject(i) ?: continue
            val kind = item.optString("kind")
            val name = item.optString("name")
            val at = item.optLong("at")
            if (kind !in actionKindSet || !actionNameRegex.matches(name)) continue
            val obj = JSONObject().put("kind", kind).put("name", name)
            if (at in (now - 120000L)..(now + 1000L)) obj.put("timeMs", at)
            result.put(obj)
        }
        return result
    }

    private fun cleanPageState(input: JSONObject?): JSONObject? {
        if (input == null || input.length() == 0) return null
        val out = JSONObject()
        for ((k, validSet) in pageStateAllowed) {
            val v = input.optString(k)
            if (v in validSet) out.put(k, v)
        }
        for (cntKey in listOf("paxCount", "expectedPax")) {
            if (input.has(cntKey)) out.put(cntKey, input.optInt(cntKey, 0).coerceIn(0, 12))
        }
        return if (out.length() > 0) out else null
    }

    private fun tapTimeline(data: List<JSONObject>): List<JSONObject> {
        val taps = mutableListOf<JSONObject>()
        for (row in data) {
            val list = row.optJSONArray("taps") ?: continue
            for (index in 0 until list.length()) {
                val tap = list.getJSONObject(index)
                taps.add(JSONObject(tap.toString()).put("sessionStart",row.optLong("sessionStart")))
            }
        }
        return taps
    }

    private fun inspect(a: MainActivity, manual: Boolean = false) {
        val web = a.findViewById<WebView>(R.id.webView) ?: return
        if (!enabled || !web.isShown) {
            if (manual) toast("Enable recording and open the web page first")
            return
        }
        val token = generation
        val start = SystemClock.elapsedRealtime()
        web.evaluateJavascript(script) { raw ->
            if (!enabled || generation != token || active !== a) return@evaluateJavascript
            val obj = runCatching { JSONObject(raw) }.getOrNull()
            if (obj == null) {
                if (manual) toast("No supported page available")
                return@evaluateJavascript
            }
            val route = obj.optString("route").takeIf { it in routes } ?: "other"
            if (route == "train-search" && lastRoute != route) sessionStart = System.currentTimeMillis()
            if (route != lastRoute) {
                add("page", JSONObject().put("route", route).put("previousMs", if (since == 0L) 0L else start-since))
                since = start
                lastRoute = route
            }
            val fields = JSONArray()
            val input = obj.optJSONArray("fields") ?: JSONArray()
            for (i in 0 until minOf(input.length(),4)) {
                val src = input.optJSONObject(i) ?: continue
                val label = src.optString("label")
                if (label !in listOf("From","To","Date","Quota")) continue
                val clean = JSONObject().put("label",label).put("disabled",src.optBoolean("disabled"))
                val status = src.optString("status")
                if (status in listOf("match","mismatch","empty","missing","hidden","unknown")) clean.put("status",status)
                val tag = src.optString("tag")
                if (tag in listOf("div","label","span","button","p","section")) clean.put("tag",tag)
                val pattern = when (label) {
                    "Date" -> Regex("[0-9]{4}-[0-9]{2}-[0-9]{2}")
                    "Quota" -> Regex("GENERAL|TATKAL|PREMIUM TATKAL")
                    else -> Regex("[A-Z]{2,5}")
                }
                for (key in listOf("expected","actual")) {
                    val v = src.optString(key)
                    if (pattern.matches(v)) clean.put(key,v)
                }
                fields.put(clean)
            }
            fun codes(key: String): List<String> {
                val list = obj.optJSONArray(key) ?: return emptyList()
                return (0 until minOf(32,list.length())).map { list.optString(it) }.filter { it in allowed }
            }
            val errors = codes("errors")
            val events = codes("events")
            val controls = JSONArray()
            val list = obj.optJSONArray("controls") ?: JSONArray()
            for (i in 0 until minOf(64, list.length())) {
                val item = list.optString(i)
                if (controlState.matches(item)) controls.put(item)
            }
            val expectedClass = obj.optString("expectedClass").takeIf { Regex(seat).matches(it) }
            val ui = JSONObject().put("route",route).put("fields",fields)
                .put("controls",controls).put("expectedClass",expectedClass)
            val details = obj.optJSONArray("details")
            val actions = obj.optJSONArray("events")
            val trace = JSONArray()
            for (i in 0 until minOf(32, actions?.length() ?: 0)) {
                val action = actions?.optString(i) ?: continue
                if (action !in allowed) continue
                val detail = details?.optString(i)?.takeIf { safeDetail.matches(it) } ?: "unknown"
                trace.put(JSONObject().put("action",action).put("detail",detail))
            }
            val taps = cleanTaps(obj.optJSONArray("taps"))
            val inventory = cleanInventory(obj.optJSONArray("inventory"))
            val autoActions = cleanAutoActions(obj.optJSONArray("autoActions"))
            val pageState = if (route == "payment") null else cleanPageState(obj.optJSONObject("pageState"))
            ui.put("inventory",inventory)
            if (pageState != null) ui.put("pageState", pageState)
            val state = "$ui|$errors"
            val execution = executionLog(obj.optJSONArray("execution"))
            val exception = (0 until execution.length()).any { execution.getJSONObject(it).optString("reason") == "exception" }
            val failed = exception || errors.isNotEmpty() || events.any { it.endsWith("_error") }
            val incident = exception || events.any { it.endsWith("_error") } || (failed && state != lastState)
            val snapshot = taps.length() > 0 || autoActions.length() > 0 || afterTap || manual || followUp || incident || state != lastState || (failed && start-lastSnapshot > 5000)
            if (snapshot || events.isNotEmpty() || execution.length() > 0 || autoActions.length() > 0) {
                val row = JSONObject().put("route",route).put("actions",JSONArray(events))
                    .put("trace",trace).put("execution",execution).put("controls",controls).put("expectedClass",expectedClass)
                    .put("documentLoadMs",obj.optLong("loadMs").coerceIn(0L,3600000L))
                    .put("errors",JSONArray(errors)).put("sampleMs",SystemClock.elapsedRealtime()-start)
                if (autoActions.length() > 0) row.put("autoActions", autoActions)
                if (pageState != null) row.put("pageState", pageState)
                if (incident || taps.length() > 0) row.put("before",previous)
                if (taps.length() > 0) row.put("taps",taps)
                if (followUp) row.put("afterError",true)
                if (afterTap) row.put("afterTap",true)
                afterTap = taps.length() > 0
                followUp = incident
                previous = ui
                if (snapshot) {
                    row.put("fields",fields).put("inventory",inventory)
                    lastSnapshot = start
                }
                add(if (failed) "error" else if (manual) "manual" else "sample",row)
                lastState = state
                if (manual) toast("Snapshot saved")
            }
        }
    }

    private val tick = object : Runnable {
        override fun run() {
            active?.let { if (enabled) inspect(it) }
            handler.postDelayed(this, 500)
        }
    }

    @Suppress("DEPRECATION")
    private fun appVersionInfo(): Pair<String, Long> = runCatching {
        val info = packageManager.getPackageInfo(packageName, 0)
        val code = if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else info.versionCode.toLong()
        (info.versionName ?: "debug") to code
    }.getOrDefault("debug" to 0L)

    private fun report(out: OutputStream, data: List<JSONObject>) {
        ZipOutputStream(out).use { zip ->
            fun entry(name: String, value: String) {
                zip.putNextEntry(ZipEntry(name))
                zip.write(value.toByteArray())
                zip.closeEntry()
            }
            val (appVersion, appVersionCode) = appVersionInfo()
            val errors = data.filter { it.optString("event") == "error" }
            val errorBreakdown = JSONObject()
            for (errRow in errors) {
                val eList = errRow.optJSONArray("errors")
                if (eList != null) for (ei in 0 until eList.length()) {
                    val code = eList.optString(ei)
                    if (code.isNotBlank()) errorBreakdown.put(code, errorBreakdown.optInt(code, 0) + 1)
                }
                val aList = errRow.optJSONArray("actions")
                if (aList != null) for (ai in 0 until aList.length()) {
                    val act = aList.optString(ai)
                    if (act.endsWith("_error")) errorBreakdown.put(act, errorBreakdown.optInt(act, 0) + 1)
                }
            }
            entry("summary.json",JSONObject().put("schema",5).put("records",data.size).put("errorSamples",errors.size)
                .put("errorBreakdown",errorBreakdown)
                .put("versionName",appVersion).put("versionCode",appVersionCode)
                .put("androidApi",Build.VERSION.SDK_INT).toString())
            entry("events.json",JSONArray(data).toString())
            val taps = tapTimeline(data)
            val totals = JSONObject()
            for (source in sources) totals.put(source,taps.count { it.optString("source") == source })
            entry("interactions.json",JSONObject().put("totals",totals).put("events",JSONArray(taps)).toString(2))
            val pages = JSONArray()
            for (row in data) {
                if (!row.has("inventory") || row.optString("route") == "payment") continue
                val pageEntry = JSONObject().put("timeMs",row.optLong("timeMs"))
                    .put("sessionStart",row.optLong("sessionStart")).put("route",row.optString("route"))
                    .put("afterTap",row.optBoolean("afterTap")).put("taps",row.optJSONArray("taps"))
                    .put("controlCounts",row.optJSONObject("inventory")).put("fields",row.optJSONArray("fields"))
                    .put("expectedClass",row.opt("expectedClass")).put("errors",row.optJSONArray("errors"))
                if (row.has("pageState")) pageEntry.put("pageState", row.optJSONObject("pageState"))
                if (row.has("autoActions")) pageEntry.put("autoActions", row.optJSONArray("autoActions"))
                pages.put(pageEntry)
            }
            entry("website.json",pages.toString(2))
            val timeline = JSONArray()
            for (row in data) {
                val steps = row.optJSONArray("execution") ?: continue
                if (steps.length() == 0) continue
                timeline.put(JSONObject().put("sampleMsUtc",row.optLong("timeMs"))
                    .put("sessionStart",row.optLong("sessionStart")).put("route",row.optString("route"))
                    .put("steps",steps))
            }
            entry("execution.json",timeline.toString(2))
            entry("errors.log",errors.joinToString("\n") + "\n" + if (crash.exists()) crash.readText() else "")
            entry("performance.json",JSONArray(data.map { JSONObject().put("timeMs",it.optLong("timeMs"))
                .put("documentLoadMs",it.opt("documentLoadMs")).put("sampleMs",it.opt("sampleMs")).put("previousMs",it.opt("previousMs")) }).toString())
            data.forEachIndexed { index, row ->
                val fields = row.optJSONArray("fields") ?: return@forEachIndexed
                val html = StringBuilder("<!doctype html><meta charset=utf-8><title>UI snapshot</title>")
                html.append("<h1>").append(row.optString("route")).append("</h1>")
                html.append("<section><h2>Controls on page</h2><pre>")
                    .append(android.text.TextUtils.htmlEncode(row.optString("controls","[]"))).append("</pre></section>")
                for (i in 0 until fields.length()) {
                    val f = fields.getJSONObject(i)
                    html.append("<section><h2>").append(f.getString("label")).append("</h2><pre>")
                        .append(android.text.TextUtils.htmlEncode(f.toString())).append("</pre></section>")
                }
                entry("snapshots/$index.html",html.toString())
            }
        }
    }

    private fun toast(msg: String) = Toast.makeText(this,msg,Toast.LENGTH_SHORT).show()
    private fun export(a: MainActivity, uri: android.net.Uri? = null) {
        val data = rows()
        Thread {
            val success = runCatching {
                val stream = if (uri != null) requireNotNull(contentResolver.openOutputStream(uri,"wt"))
                    else { archive.parentFile?.mkdirs(); archive.outputStream() }
                stream.use { report(it,data) }
            }.isSuccess
            handler.post {
                if (!success) toast("Export failed")
                else if (uri != null) toast("ZIP saved")
                else if (!a.isDestroyed && !a.isFinishing) {
                    val file = FileProvider.getUriForFile(a,"$packageName.reports",archive)
                    a.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply {
                        type = "application/zip"
                        putExtra(Intent.EXTRA_STREAM,file)
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    },"Share diagnostic ZIP"))
                }
            }
        }.start()
    }

    override fun onActivityCreated(activity: Activity, state: Bundle?) {
        val a = activity as? MainActivity ?: return
        val save = a.registerForActivityResult(ActivityResultContracts.CreateDocument("application/zip")) {
            if (it != null) export(a,it)
        }
        a.window.decorView.post {
            val button = Button(a).apply {
                text = "DBG"
                textSize = 11f
                alpha = 0.85f
                setOnClickListener {
                    val data = rows()
                    val taps = tapTimeline(data)
                    val count = data.count { it.optString("event") == "error" }
                    val warnings = data.count { it.optString("fields").contains("mismatch") }
                    val httpErrs = data.count { it.optString("actions").contains("http_error") }
                    val (appVer, _) = appVersionInfo()
                    val choices = arrayOf(if (enabled) "Pause recording" else "Resume recording",
                        "View logs","Manual snapshot","Export ZIP","Share ZIP","Clear logs","Manual and automatic taps")
                    AlertDialog.Builder(a).setTitle("Debug Center V5 · v$appVer · ${if (enabled) "ON" else "OFF"}\n$count errors · $warnings mismatches · $httpErrs net")
                        .setItems(choices) { _, i -> when (i) {
                            0 -> {
                                enabled = !enabled
                                prefs.edit().putBoolean("enabled",enabled).apply()
                                generation++
                                lastState = ""
                                previous = null
                                afterTap = false
                                followUp = false
                                if (!enabled) a.findViewById<WebView>(R.id.webView)?.evaluateJavascript(
                                    "delete window.__railExecution; window.__railDiagnosticsV1?.stop()",null)
                            }
                            1 -> AlertDialog.Builder(a).setTitle("Recent events").setMessage(
                                data.takeLast(40).reversed().joinToString("\n\n")).setPositiveButton("OK",null).show()
                            2 -> inspect(a,true)
                            3 -> save.launch("Rail_Debug_Report.zip")
                            4 -> export(a)
                            6 -> {
                                val lines = taps.takeLast(50).reversed().joinToString("\n") {
                                    val time = android.text.format.DateFormat.format("HH:mm:ss",it.optLong("timeMs"))
                                    "$time  " + it.optString("source") + " • " + it.optString("control")
                                }
                                AlertDialog.Builder(a).setTitle("Recent website taps")
                                    .setMessage(lines.ifBlank { "No recognized taps recorded yet" } +
                                        "\n\nManual = pointer and click matched\nAutomatic = app script\nScript = origin unverified\nUnknown = click without a matched tap")
                                    .setPositiveButton("OK",null).show()
                            }
                            5 -> AlertDialog.Builder(a).setMessage("Delete local logs and cached report?")
                                .setNegativeButton("Cancel",null).setPositiveButton("Clear") { _,_ ->
                                    generation++
                                    previous = null
                                    afterTap = false
                                    followUp = false
                                    log.delete()
                                    crash.delete()
                                    archive.delete()
                                    lastState = ""
                                    a.findViewById<WebView>(R.id.webView)?.evaluateJavascript("delete window.__railExecution; window.__railDiagnosticsV1?.stop()",null)
                                }.show()
                        } }.show()
                }
            }
            val dp = resources.displayMetrics.density
            a.addContentView(button, FrameLayout.LayoutParams((64*dp).toInt(),(46*dp).toInt(),
                Gravity.END or Gravity.CENTER_VERTICAL))
        }
    }
    override fun onActivityResumed(a: Activity) {
        active = a as? MainActivity ?: return
        handler.removeCallbacks(tick)
        handler.post(tick)
    }
    override fun onActivityPaused(a: Activity) {
        if (active === a) {
            handler.removeCallbacks(tick)
            active = null
            generation++
            previous = null
            afterTap = false
            followUp = false
            lastState = ""
            since = 0L
            lastRoute = ""
        }
    }
    override fun onActivityStarted(a: Activity) {}
    override fun onActivityStopped(a: Activity) {}
    override fun onActivityDestroyed(a: Activity) {}
    override fun onActivitySaveInstanceState(a: Activity, state: Bundle) {}
}
