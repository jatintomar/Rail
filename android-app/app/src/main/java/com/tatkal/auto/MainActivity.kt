package com.tatkal.auto

import android.annotation.SuppressLint
import android.content.Intent
import android.content.SharedPreferences
import android.graphics.Typeface
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Spinner
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.app.AppCompatDelegate
import androidx.core.os.LocaleListCompat
import com.google.android.material.button.MaterialButton
import com.google.android.material.progressindicator.LinearProgressIndicator
import com.google.android.material.switchmaterial.SwitchMaterial
import com.google.android.material.tabs.TabLayout
import org.json.JSONException
import org.json.JSONObject
import java.time.Duration
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.time.ZonedDateTime

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var webProgressBar: LinearProgressIndicator
    private lateinit var formsContainer: ScrollView
    private lateinit var toolsContainer: ScrollView
    private lateinit var lockGateContainer: LinearLayout
    private lateinit var unlockedFormsContent: LinearLayout
    private lateinit var etUnlockPin: EditText
    private lateinit var btnUnlockForms: MaterialButton
    private lateinit var tabLayout: TabLayout
    private lateinit var btnAutoScan: MaterialButton
    private lateinit var btnViewSelectors: MaterialButton
    private lateinit var spinnerProfiles: Spinner
    private lateinit var btnNewProfile: MaterialButton
    private lateinit var btnDeleteProfile: MaterialButton
    private lateinit var etTargetUrl: EditText
    private lateinit var etUserConfigJson: EditText
    private lateinit var switchAutoFill: SwitchMaterial
    private lateinit var btnSaveConfig: MaterialButton
    private lateinit var btnRunAutoFillManual: MaterialButton
    private lateinit var spinnerLanguage: Spinner
    private lateinit var btnManageFormLock: MaterialButton
    private lateinit var btnAccessibilitySettings: MaterialButton
    private lateinit var tvTatkalCountdown: TextView
    private lateinit var btnOpenIrctcWeb: MaterialButton
    private lateinit var btnLaunchRailConnect: MaterialButton
    private lateinit var btnCheckPnr: MaterialButton
    private lateinit var btnLiveTrainStatus: MaterialButton
    private lateinit var btnSeatAvailability: MaterialButton

    private lateinit var selectorManager: SelectorManager
    private lateinit var formProfileManager: FormProfileManager
    private lateinit var appPrefs: SharedPreferences

    private var cachedScannerJs: String? = null
    private var cachedAutoFillJs: String? = null
    private var isFormsUnlockedThisSession = false
    private val profileIds = mutableListOf<String>()
    private val countdownHandler = Handler(Looper.getMainLooper())

    companion object {
        private const val APP_PREFS_NAME = "tatkal_auto_app_prefs"
        private const val KEY_TARGET_URL = "target_url"
        private const val KEY_AUTOFILL_ENABLED = "autofill_enabled"
        private const val DEFAULT_URL = "https://www.irctc.co.in/nget/train-search"
        private const val URL_PNR_STATUS = "https://www.indianrail.gov.in/enquiry/PNR/PnrEnquiry.html"
        private const val URL_LIVE_TRAIN = "https://enquiry.indianrail.gov.in/mntes/"
        private const val URL_SEAT_AVAILABILITY = "https://www.indianrail.gov.in/enquiry/SEAT/SeatAvailability.html"
        private const val IRCTC_APP_PACKAGE = "cris.org.in.prs.ima"

        private val LANGUAGE_OPTIONS = listOf(
            "English" to "en",
            "हिन्दी (Hindi)" to "hi",
            "ગુજરાતી (Gujarati)" to "gu",
            "मराठी (Marathi)" to "mr",
            "বাংলা (Bengali)" to "bn"
        )
    }

    private val countdownRunnable = object : Runnable {
        override fun run() {
            updateTatkalCountdownDisplay()
            countdownHandler.postDelayed(this, 1000L)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        selectorManager = SelectorManager(this)
        formProfileManager = FormProfileManager(this)
        appPrefs = getSharedPreferences(APP_PREFS_NAME, MODE_PRIVATE)
        isFormsUnlockedThisSession = !formProfileManager.isFormLockEnabled()

        bindViews()
        setupTabs()
        setupToolbarActions()
        setupFormsTab()
        setupToolsTab()
        setupWebView()
        setupBackNavigation()

        val initialUrl = appPrefs.getString(KEY_TARGET_URL, DEFAULT_URL) ?: DEFAULT_URL
        webView.loadUrl(initialUrl)
    }

    override fun onResume() {
        super.onResume()
        countdownHandler.post(countdownRunnable)
    }

    override fun onPause() {
        super.onPause()
        countdownHandler.removeCallbacks(countdownRunnable)
    }

    private fun bindViews() {
        webView = findViewById(R.id.webView)
        webProgressBar = findViewById(R.id.webProgressBar)
        formsContainer = findViewById(R.id.formsContainer)
        toolsContainer = findViewById(R.id.toolsContainer)
        lockGateContainer = findViewById(R.id.lockGateContainer)
        unlockedFormsContent = findViewById(R.id.unlockedFormsContent)
        etUnlockPin = findViewById(R.id.etUnlockPin)
        btnUnlockForms = findViewById(R.id.btnUnlockForms)
        tabLayout = findViewById(R.id.tabLayout)
        btnAutoScan = findViewById(R.id.btnAutoScan)
        btnViewSelectors = findViewById(R.id.btnViewSelectors)
        spinnerProfiles = findViewById(R.id.spinnerProfiles)
        btnNewProfile = findViewById(R.id.btnNewProfile)
        btnDeleteProfile = findViewById(R.id.btnDeleteProfile)
        etTargetUrl = findViewById(R.id.etTargetUrl)
        etUserConfigJson = findViewById(R.id.etUserConfigJson)
        switchAutoFill = findViewById(R.id.switchAutoFill)
        btnSaveConfig = findViewById(R.id.btnSaveConfig)
        btnRunAutoFillManual = findViewById(R.id.btnRunAutoFillManual)
        spinnerLanguage = findViewById(R.id.spinnerLanguage)
        btnManageFormLock = findViewById(R.id.btnManageFormLock)
        btnAccessibilitySettings = findViewById(R.id.btnAccessibilitySettings)
        tvTatkalCountdown = findViewById(R.id.tvTatkalCountdown)
        btnOpenIrctcWeb = findViewById(R.id.btnOpenIrctcWeb)
        btnLaunchRailConnect = findViewById(R.id.btnLaunchRailConnect)
        btnCheckPnr = findViewById(R.id.btnCheckPnr)
        btnLiveTrainStatus = findViewById(R.id.btnLiveTrainStatus)
        btnSeatAvailability = findViewById(R.id.btnSeatAvailability)
    }

    private fun setupTabs() {
        tabLayout.addOnTabSelectedListener(object : TabLayout.OnTabSelectedListener {
            override fun onTabSelected(tab: TabLayout.Tab) {
                webView.visibility = if (tab.position == 0) View.VISIBLE else View.GONE
                formsContainer.visibility = if (tab.position == 1) View.VISIBLE else View.GONE
                toolsContainer.visibility = if (tab.position == 2) View.VISIBLE else View.GONE
                btnAutoScan.visibility = if (tab.position == 0) View.VISIBLE else View.GONE

                if (tab.position == 1) {
                    refreshFormLockVisibility()
                }
            }

            override fun onTabUnselected(tab: TabLayout.Tab) = Unit
            override fun onTabReselected(tab: TabLayout.Tab) = Unit
        })
    }

    private fun setupToolbarActions() {
        btnAutoScan.setOnClickListener {
            if (tabLayout.selectedTabPosition != 0) {
                tabLayout.getTabAt(0)?.select()
            }
            executeDomScanner()
        }

        btnViewSelectors.setOnClickListener {
            showViewSelectorsDialog()
        }
    }

    private fun refreshFormLockVisibility() {
        val locked = formProfileManager.isFormLockEnabled() && !isFormsUnlockedThisSession
        lockGateContainer.visibility = if (locked) View.VISIBLE else View.GONE
        unlockedFormsContent.visibility = if (locked) View.GONE else View.VISIBLE
    }

    private fun setupFormsTab() {
        btnUnlockForms.setOnClickListener {
            val entered = etUnlockPin.text.toString()
            if (formProfileManager.verifyPin(entered)) {
                isFormsUnlockedThisSession = true
                etUnlockPin.text.clear()
                refreshFormLockVisibility()
            } else {
                Toast.makeText(this, "Incorrect PIN", Toast.LENGTH_SHORT).show()
            }
        }

        etTargetUrl.setText(appPrefs.getString(KEY_TARGET_URL, DEFAULT_URL))
        switchAutoFill.isChecked = appPrefs.getBoolean(KEY_AUTOFILL_ENABLED, true)

        reloadProfilesSpinner()

        spinnerProfiles.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, pos: Int, id: Long) {
                val selectedId = profileIds.getOrNull(pos) ?: return
                formProfileManager.setActiveProfileId(selectedId)
                etUserConfigJson.setText(formProfileManager.getActiveProfile().toString(2))
            }

            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }

        btnNewProfile.setOnClickListener {
            val base = formProfileManager.getActiveProfile()
            val copy = JSONObject(base.toString()).apply {
                put("id", "profile_${System.currentTimeMillis()}")
                put("formName", "New Tatkal Form")
            }
            formProfileManager.upsertProfile(copy)
            reloadProfilesSpinner()
            Toast.makeText(this, "Created new encrypted booking form.", Toast.LENGTH_SHORT).show()
        }

        btnDeleteProfile.setOnClickListener {
            val activeId = formProfileManager.getActiveProfileId()
            formProfileManager.deleteProfile(activeId)
            reloadProfilesSpinner()
        }

        btnSaveConfig.setOnClickListener {
            val url = etTargetUrl.text.toString().trim().ifEmpty { DEFAULT_URL }
            val rawJson = etUserConfigJson.text.toString().trim()
            try {
                val parsed = JSONObject(rawJson)
                formProfileManager.upsertProfile(parsed)
                appPrefs.edit()
                    .putString(KEY_TARGET_URL, url)
                    .putBoolean(KEY_AUTOFILL_ENABLED, switchAutoFill.isChecked)
                    .apply()
                reloadProfilesSpinner()
                Toast.makeText(this, "Encrypted form saved.", Toast.LENGTH_SHORT).show()
            } catch (e: JSONException) {
                Toast.makeText(this, "Invalid form JSON: ${e.message}", Toast.LENGTH_LONG).show()
            }
        }

        btnRunAutoFillManual.setOnClickListener {
            tabLayout.getTabAt(0)?.select()
            injectAndRunAutoFill()
        }

        val langLabels = LANGUAGE_OPTIONS.map { it.first }
        spinnerLanguage.adapter = ArrayAdapter(this, android.R.layout.simple_spinner_dropdown_item, langLabels)
        val currentTag = AppCompatDelegate.getApplicationLocales().toLanguageTags().ifEmpty { "en" }
        val currentIdx = LANGUAGE_OPTIONS.indexOfFirst { currentTag.startsWith(it.second) }.coerceAtLeast(0)
        spinnerLanguage.setSelection(currentIdx, false)
        spinnerLanguage.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, pos: Int, id: Long) {
                val chosenTag = LANGUAGE_OPTIONS[pos].second
                val activeTag = AppCompatDelegate.getApplicationLocales().toLanguageTags().ifEmpty { "en" }
                if (!activeTag.startsWith(chosenTag)) {
                    AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags(chosenTag))
                }
            }

            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }

        btnManageFormLock.setOnClickListener { showFormLockDialog() }
        btnAccessibilitySettings.setOnClickListener {
            startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
        }
    }

    private fun reloadProfilesSpinner() {
        val all = formProfileManager.getAllProfiles()
        val labels = mutableListOf<String>()
        profileIds.clear()
        for (i in 0 until all.length()) {
            val obj = all.optJSONObject(i) ?: continue
            profileIds.add(obj.optString("id"))
            labels.add(obj.optString("formName").ifBlank { "Form ${i + 1}" })
        }
        spinnerProfiles.adapter = ArrayAdapter(this, android.R.layout.simple_spinner_dropdown_item, labels)
        val activeIndex = profileIds.indexOf(formProfileManager.getActiveProfileId()).coerceAtLeast(0)
        spinnerProfiles.setSelection(activeIndex)
        etUserConfigJson.setText(formProfileManager.getActiveProfile().toString(2))
    }

    private fun showFormLockDialog() {
        val input = EditText(this).apply {
            hint = "Enter 4-6 digit PIN (leave empty to disable)"
            inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
        }
        AlertDialog.Builder(this)
            .setTitle("Configure Form Lock PIN")
            .setView(input)
            .setPositiveButton("Save PIN") { _, _ ->
                val pin = input.text.toString().trim()
                if (pin.length >= 4) {
                    formProfileManager.enableFormLock(pin)
                    isFormsUnlockedThisSession = true
                    Toast.makeText(this, "Form Lock enabled.", Toast.LENGTH_SHORT).show()
                } else if (pin.isEmpty()) {
                    formProfileManager.disableFormLock()
                    isFormsUnlockedThisSession = true
                    Toast.makeText(this, "Form Lock disabled.", Toast.LENGTH_SHORT).show()
                } else {
                    Toast.makeText(this, "PIN must be at least 4 digits.", Toast.LENGTH_SHORT).show()
                }
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun setupToolsTab() {
        btnOpenIrctcWeb.setOnClickListener { openUrlInWebView(DEFAULT_URL) }
        btnCheckPnr.setOnClickListener { openUrlInWebView(URL_PNR_STATUS) }
        btnLiveTrainStatus.setOnClickListener { openUrlInWebView(URL_LIVE_TRAIN) }
        btnSeatAvailability.setOnClickListener { openUrlInWebView(URL_SEAT_AVAILABILITY) }

        btnLaunchRailConnect.setOnClickListener {
            val launchIntent = packageManager.getLaunchIntentForPackage(IRCTC_APP_PACKAGE)
            if (launchIntent != null) {
                startActivity(launchIntent)
            } else {
                Toast.makeText(this, "IRCTC Rail Connect app is not installed.", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun openUrlInWebView(url: String) {
        tabLayout.getTabAt(0)?.select()
        webView.loadUrl(url)
    }

    private fun updateTatkalCountdownDisplay() {
        val istZone = ZoneId.of("Asia/Kolkata")
        val now = ZonedDateTime.now(istZone)
        val acTarget = nextTargetTime(now, LocalTime.of(10, 0), istZone)
        val slTarget = nextTargetTime(now, LocalTime.of(11, 0), istZone)

        val acRem = Duration.between(now, acTarget)
        val slRem = Duration.between(now, slTarget)

        tvTatkalCountdown.text = buildString {
            append("IST Time: %02d:%02d:%02d\n".format(now.hour, now.minute, now.second))
            append("AC Tatkal (10:00):  %02dh %02dm %02ds\n".format(acRem.toHours(), acRem.toMinutesPart(), acRem.toSecondsPart()))
            append("SL Tatkal (11:00):  %02dh %02dm %02ds".format(slRem.toHours(), slRem.toMinutesPart(), slRem.toSecondsPart()))
        }
    }

    private fun nextTargetTime(now: ZonedDateTime, time: LocalTime, zone: ZoneId): ZonedDateTime {
        val today = ZonedDateTime.of(LocalDate.now(zone), time, zone)
        return if (now.isBefore(today)) today else today.plusDays(1)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        val cookieManager = android.webkit.CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        cookieManager.setAcceptThirdPartyCookies(webView, true)

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            loadsImagesAutomatically = true
            useWideViewPort = true
            loadWithOverviewMode = true
            javaScriptCanOpenWindowsAutomatically = true
            setSupportMultipleWindows(false)
            allowFileAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            // Strip "; wv" token so IRCTC Angular portal serves full desktop/mobile web flow cleanly
            userAgentString = userAgentString.replace("; wv", "")
        }

        webView.addJavascriptInterface(
            WebAppBridge(this, selectorManager),
            "AndroidBridge"
        )

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                if (newProgress in 1..99) {
                    webProgressBar.visibility = View.VISIBLE
                    webProgressBar.progress = newProgress
                } else {
                    webProgressBar.visibility = View.GONE
                }
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: android.webkit.WebResourceRequest?
            ): Boolean {
                val uri = request?.url ?: return false
                val scheme = uri.scheme?.lowercase() ?: return false
                if (scheme == "http" || scheme == "https") {
                    return false
                }
                return try {
                    val intent = if (scheme == "intent") {
                        Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME)
                    } else {
                        Intent(Intent.ACTION_VIEW, uri)
                    }
                    startActivity(intent)
                    true
                } catch (_: Exception) {
                    Toast.makeText(
                        this@MainActivity,
                        "No app found to handle $scheme payment link.",
                        Toast.LENGTH_SHORT
                    ).show()
                    true
                }
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                cookieManager.flush()
                if (appPrefs.getBoolean(KEY_AUTOFILL_ENABLED, true)) {
                    injectAndRunAutoFill()
                }
            }

            override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) {
                super.doUpdateVisitedHistory(view, url, isReload)
                // Fires on IRCTC Angular SPA route changes (train-search -> train-list -> psgninput -> payment)
                if (appPrefs.getBoolean(KEY_AUTOFILL_ENABLED, true)) {
                    countdownHandler.postDelayed({ injectAndRunAutoFill() }, 350L)
                }
            }
        }
    }

    private fun executeDomScanner() {
        val scannerScript = cachedScannerJs ?: readAssetFile("scanner.js").also {
            cachedScannerJs = it
        }
        webView.evaluateJavascript(scannerScript, null)
    }

    private fun injectAndRunAutoFill() {
        val autofillScript = cachedAutoFillJs ?: readAssetFile("autofill.js").also {
            cachedAutoFillJs = it
        }
        val userConfigJson = formProfileManager.getActiveProfileJson()
        val savedSelectorsJson = selectorManager.getSelectorsJson()

        val jsCall = buildString {
            append(autofillScript)
            append("\n")
            append("if (typeof window.runAutoFill === 'function') { ")
            append("window.runAutoFill(")
            append(JSONObject.quote(userConfigJson))
            append(", ")
            append(JSONObject.quote(savedSelectorsJson))
            append("); }")
        }

        webView.evaluateJavascript(jsCall, null)
    }

    private fun showViewSelectorsDialog() {
        val paddingPx = (16 * resources.displayMetrics.density).toInt()
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(paddingPx, paddingPx / 2, paddingPx, 0)
        }

        val editor = EditText(this).apply {
            setText(selectorManager.getFormattedSelectorsJson())
            typeface = Typeface.MONOSPACE
            textSize = 12f
            gravity = Gravity.TOP or Gravity.START
            inputType = InputType.TYPE_CLASS_TEXT or
                InputType.TYPE_TEXT_FLAG_MULTI_LINE or
                InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
            minLines = 14
            maxLines = 22
            isVerticalScrollBarEnabled = true
        }
        container.addView(editor)

        val dialog = AlertDialog.Builder(this)
            .setTitle("Saved Selectors (selectors.json)")
            .setView(container)
            .setPositiveButton("Save", null)
            .setNeutralButton("Reset", null)
            .setNegativeButton("Close", null)
            .create()

        dialog.setOnShowListener {
            dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                val updatedRaw = editor.text.toString()
                if (selectorManager.saveRawJson(updatedRaw)) {
                    Toast.makeText(this, "Selectors saved!", Toast.LENGTH_SHORT).show()
                    dialog.dismiss()
                } else {
                    Toast.makeText(this, "Invalid JSON format. Please fix syntax.", Toast.LENGTH_LONG).show()
                }
            }

            dialog.getButton(AlertDialog.BUTTON_NEUTRAL).setOnClickListener {
                val resetFormatted = selectorManager.resetToDefaults()
                editor.setText(resetFormatted)
                Toast.makeText(this, "Reset to default selectors.", Toast.LENGTH_SHORT).show()
            }
        }

        dialog.show()
    }

    private fun readAssetFile(fileName: String): String {
        return assets.open(fileName).bufferedReader().use { it.readText() }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (tabLayout.selectedTabPosition != 0) {
                    tabLayout.getTabAt(0)?.select()
                } else if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })
    }
}
