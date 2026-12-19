package com.tatkal.auto

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject
import java.time.Instant
import java.time.ZoneId

/**
 * Manages multiple AES-256 encrypted Tatkal booking profiles and the Form Lock PIN.
 */
class FormProfileManager(context: Context) {

    private val prefs: SharedPreferences =
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    private val crypto = CryptoManager()

    companion object {
        private const val PREFS_NAME = "tatkal_auto_forms_encrypted_prefs"
        private const val KEY_PROFILES_CIPHER = "encrypted_profiles_json"
        private const val KEY_ACTIVE_PROFILE_ID = "active_profile_id"
        private const val KEY_PIN_HASH = "form_lock_pin_hash"
        private const val KEY_LOCK_ENABLED = "form_lock_enabled"

        const val DEFAULT_PROFILE_ID = "profile_default"

        fun createDefaultProfilesArray(): JSONArray {
            val tomorrowIst = Instant.now()
                .atZone(ZoneId.of("Asia/Kolkata"))
                .toLocalDate()
                .plusDays(1)
                .toString()
            val defaultProfile = JSONObject().apply {
                put("id", DEFAULT_PROFILE_ID)
                put("formName", "My Tatkal Form")
                put("username", "")
                put("password", "")
                put("loginManually", false)
                put("securityAnswer", "")
                put("trainNumber", "")
                put("backupTrainNumber", "")
                put("srcStation", "")
                put("dstStation", "")
                put("boardingStation", "")
                put("journeyDate", tomorrowIst)
                put("quota", "TQ")
                put("fallbackToPt", false)
                put("travelClass", "3A")
                put("backupClass", "")
                put("availabilityMode", "AT_10AM")
                put("autoRefreshSecond", "59:57")
                put("maxRetries", 5)
                put("windowReminder", true)
                put("autoUpgrade", true)
                put("bookOnlyConfirm", true)
                put("gstin", "")
                put("paymentMode", "UPI")
                put("upiApp", "BHIM_UPI")
                put("upiVpa", "")
                put("walletPin", "")
                put("passengers", JSONArray().apply {
                    put(JSONObject().apply {
                        put("name", "")
                        put("age", 0)
                        put("optBerth", true)
                        put("gender", "M")
                        put("berth", "LB")
                        put("meal", "V")
                        put("concession", "NO")
                        put("bedRoll", false)
                        put("nationality", "India")
                    })
                })
                put("children", JSONArray())
            }
            return JSONArray().apply { put(defaultProfile) }
        }
    }

    @Synchronized
    fun getAllProfiles(): JSONArray {
        val cipherText = prefs.getString(KEY_PROFILES_CIPHER, null)
        if (!cipherText.isNullOrBlank()) {
            val decrypted = crypto.decrypt(cipherText)
            if (!decrypted.isNullOrBlank()) {
                try {
                    val arr = JSONArray(decrypted)
                    if (arr.length() > 0) return arr
                } catch (_: JSONException) {
                    // Fall back to default
                }
            }
        }
        val defaults = createDefaultProfilesArray()
        saveAllProfiles(defaults)
        return defaults
    }

    @Synchronized
    fun saveAllProfiles(profiles: JSONArray) {
        val encrypted = crypto.encrypt(profiles.toString())
        prefs.edit().putString(KEY_PROFILES_CIPHER, encrypted).apply()
    }

    fun getActiveProfileId(): String {
        return prefs.getString(KEY_ACTIVE_PROFILE_ID, DEFAULT_PROFILE_ID) ?: DEFAULT_PROFILE_ID
    }

    fun setActiveProfileId(profileId: String) {
        prefs.edit().putString(KEY_ACTIVE_PROFILE_ID, profileId).apply()
    }

    @Synchronized
    fun getActiveProfile(): JSONObject {
        val all = getAllProfiles()
        val activeId = getActiveProfileId()
        for (i in 0 until all.length()) {
            val item = all.optJSONObject(i) ?: continue
            if (item.optString("id") == activeId) {
                return item
            }
        }
        return all.optJSONObject(0) ?: createDefaultProfilesArray().getJSONObject(0)
    }

    fun getActiveProfileJson(): String {
        return getActiveProfile().toString()
    }

    @Synchronized
    fun upsertProfile(profile: JSONObject) {
        val id = profile.optString("id").ifBlank { "profile_${System.currentTimeMillis()}" }
        profile.put("id", id)
        val all = getAllProfiles()
        val updated = JSONArray()
        var replaced = false
        for (i in 0 until all.length()) {
            val item = all.optJSONObject(i) ?: continue
            if (item.optString("id") == id) {
                updated.put(profile)
                replaced = true
            } else {
                updated.put(item)
            }
        }
        if (!replaced) {
            updated.put(profile)
        }
        saveAllProfiles(updated)
        setActiveProfileId(id)
    }

    @Synchronized
    fun deleteProfile(profileId: String) {
        val all = getAllProfiles()
        if (all.length() <= 1) return
        val remaining = JSONArray()
        for (i in 0 until all.length()) {
            val item = all.optJSONObject(i) ?: continue
            if (item.optString("id") != profileId) {
                remaining.put(item)
            }
        }
        saveAllProfiles(remaining)
        if (getActiveProfileId() == profileId && remaining.length() > 0) {
            setActiveProfileId(remaining.getJSONObject(0).optString("id"))
        }
    }

    @Synchronized
    fun mergeCapturedFields(captured: JSONObject): Pair<Int, String> {
        val active = JSONObject(getActiveProfile().toString())
        var capturedCount = 0

        val stringFields = listOf(
            "username",
            "password",
            "securityAnswer",
            "srcStation",
            "dstStation",
            "boardingStation",
            "journeyDate",
            "trainNumber",
            "gstin",
            "upiVpa",
            "walletPin"
        )
        for (key in stringFields) {
            val value = captured.optString(key, "").trim()
            if (value.isNotEmpty()) {
                active.put(key, value)
                capturedCount++
            }
        }

        val rawQuota = captured.optString("quota", "").trim()
        if (rawQuota.isNotEmpty()) {
            active.put("quota", normalizeQuota(rawQuota))
            capturedCount++
        }

        val rawClass = captured.optString("travelClass", "").trim()
        if (rawClass.isNotEmpty()) {
            active.put("travelClass", normalizeClass(rawClass))
            capturedCount++
        }

        val rawUpiApp = captured.optString("upiApp", "").trim()
        if (rawUpiApp.isNotEmpty()) {
            val normalizedPay = normalizeUpiApp(rawUpiApp)
            active.put("upiApp", normalizedPay)
            active.put("paymentMode", if (normalizedPay == "IRCTC_EWALLET") "IRCTC_EWALLET" else "UPI")
            capturedCount++
        }

        if (captured.has("autoUpgrade")) {
            active.put("autoUpgrade", captured.optBoolean("autoUpgrade", active.optBoolean("autoUpgrade", true)))
            capturedCount++
        }
        if (captured.has("bookOnlyConfirm")) {
            active.put("bookOnlyConfirm", captured.optBoolean("bookOnlyConfirm", active.optBoolean("bookOnlyConfirm", true)))
            capturedCount++
        }

        val capturedPassengers = captured.optJSONArray("passengers")
        if (capturedPassengers != null && capturedPassengers.length() > 0) {
            val normalizedPassengers = JSONArray()
            for (i in 0 until capturedPassengers.length()) {
                val item = capturedPassengers.optJSONObject(i) ?: continue
                val pName = item.optString("name", "").trim()
                val pAge = item.optInt("age", 25)
                if (pName.isNotEmpty() || pAge > 0) {
                    normalizedPassengers.put(JSONObject().apply {
                        put("name", pName)
                        put("age", pAge)
                        put("optBerth", item.optBoolean("optBerth", true))
                        put("gender", normalizeGender(item.optString("gender", "M")))
                        put("berth", normalizeBerth(item.optString("berth", "LB")))
                        put("meal", normalizeMeal(item.optString("meal", "V")))
                        put("concession", item.optString("concession", "NO"))
                        put("bedRoll", item.optBoolean("bedRoll", false))
                        put("nationality", item.optString("nationality", "India"))
                    })
                }
            }
            if (normalizedPassengers.length() > 0) {
                active.put("passengers", normalizedPassengers)
                capturedCount++
            }
        }

        val capturedChildren = captured.optJSONArray("children")
        if (capturedChildren != null && capturedChildren.length() > 0) {
            val normalizedChildren = JSONArray()
            for (i in 0 until capturedChildren.length()) {
                val item = capturedChildren.optJSONObject(i) ?: continue
                val cName = item.optString("name", "").trim()
                val cAge = item.optInt("age", 2)
                if (cName.isNotEmpty()) {
                    normalizedChildren.put(JSONObject().apply {
                        put("name", cName)
                        put("age", cAge)
                        put("gender", normalizeGender(item.optString("gender", "M")))
                    })
                }
            }
            if (normalizedChildren.length() > 0) {
                active.put("children", normalizedChildren)
                capturedCount++
            }
        }

        if (capturedCount > 0) {
            val currentName = active.optString("formName", "").trim()
            val src = active.optString("srcStation", "").trim()
            val dst = active.optString("dstStation", "").trim()
            if ((currentName.isEmpty() || currentName.startsWith("New Tatkal Form")) && src.isNotEmpty() && dst.isNotEmpty()) {
                val srcShort = extractStationCode(src)
                val dstShort = extractStationCode(dst)
                val q = active.optString("quota", "TQ")
                val c = active.optString("travelClass", "3A")
                active.put("formName", "$srcShort -> $dstShort ($q $c)")
            }
            upsertProfile(active)
        }

        return capturedCount to active.optString("formName", "Saved Form")
    }

    fun extractStationCode(raw: String): String {
        val trimmed = raw.trim().uppercase()
        if (trimmed.isEmpty()) return ""

        // Handle formats like "MATHURA JN - MTJ" or "NEW DELHI - NDLS (NEW ...)"
        if (trimmed.contains(" - ")) {
            val parts = trimmed.split(" - ")
            val first = parts.first().trim()
            val afterDash = parts.last().trim()
                .substringBefore("(")
                .trim()
                .split(Regex("\\s+"))
                .firstOrNull()
                .orEmpty()
            if (afterDash.matches(Regex("^[A-Z0-9]{2,5}$"))) return afterDash
            if (first.matches(Regex("^[A-Z0-9]{2,5}$"))) return first
        }

        val parenMatch = Regex("\\(([A-Z0-9]{2,5})\\)").find(trimmed)
        if (parenMatch != null) {
            return parenMatch.groupValues[1]
        }

        if (trimmed.matches(Regex("^[A-Z0-9]{2,5}$"))) {
            return trimmed
        }

        return KNOWN_STATION_NAME_CODES[trimmed] ?: trimmed
    }

    private val KNOWN_STATION_NAME_CODES = mapOf(
        "MATHURA" to "MTJ",
        "MATHURA JN" to "MTJ",
        "NEW DELHI" to "NDLS",
        "DELHI" to "DLI",
        "HAZRAT NIZAMUDDIN" to "NZM",
        "ANAND VIHAR" to "ANVT",
        "GWALIOR" to "GWL",
        "GWALIOR JN" to "GWL",
        "MORENA" to "MRA",
        "AGRA" to "AGC",
        "AGRA CANTT" to "AGC",
        "JHANSI" to "VGLJ",
        "BHOPAL" to "BPL",
        "RANI KAMALAPATI" to "RKMP",
        "MUMBAI" to "CSMT",
        "MUMBAI CENTRAL" to "MMCT",
        "PUNE" to "PUNE",
        "LUCKNOW" to "LKO",
        "KANPUR" to "CNB",
        "VARANASI" to "BSB",
        "PATNA" to "PNBE",
        "HOWRAH" to "HWH",
        "KOLKATA" to "KOAA",
        "CHENNAI" to "MAS",
        "BENGALURU" to "SBC",
        "BANGALORE" to "SBC",
        "HYDERABAD" to "SC",
        "JAIPUR" to "JP",
        "AHMEDABAD" to "ADI",
        "SURAT" to "ST",
        "INDORE" to "INDB",
        "CHANDIGARH" to "CDG",
        "NAGPUR" to "NGP"
    )

    private fun normalizeQuota(raw: String): String {
        val u = raw.uppercase()
        return when {
            u.contains("PT") || u.contains("PREMIUM") -> "PT"
            u.contains("TQ") || u.contains("TATKAL") -> "TQ"
            u.contains("HP") || u.contains("PHYSICALLY") || u.contains("DIVYANG") -> "HP"
            u.contains("DP") || u.contains("DUTY") -> "DP"
            u.contains("LD") || u.contains("LADIES") -> "LD"
            u.contains("SS") || u.contains("LOWER BERTH") || u.contains("SENIOR") -> "SS"
            u.contains("GN") || u.contains("GENERAL") -> "GN"
            else -> raw.trim()
        }
    }

    private fun normalizeClass(raw: String): String {
        val u = raw.uppercase()
        return when {
            u.contains("EA") || u.contains("ANUBHUTI") -> "EA"
            u.contains("EC") || u.contains("EXEC") -> "EC"
            u.contains("1A") || u.contains("FIRST AC") -> "1A"
            u.contains("2A") -> "2A"
            u.contains("3E") || u.contains("ECONOMY") -> "3E"
            u.contains("3A") -> "3A"
            u.contains("SL") || u.contains("SLEEPER") -> "SL"
            u.contains("CC") || u.contains("CHAIR") -> "CC"
            u.contains("2S") || u.contains("SECOND") -> "2S"
            else -> raw.trim()
        }
    }

    private fun normalizeUpiApp(raw: String): String {
        val u = raw.uppercase()
        return when {
            u.contains("EWALLET") || u.contains("RWALLET") || u.contains("WALLET") -> "IRCTC_EWALLET"
            u.contains("GPAY") || u.contains("GOOGLE") -> "GPAY"
            u.contains("PHONEPE") -> "PHONEPE"
            u.contains("PAYTM") -> "PAYTM"
            else -> "BHIM_UPI"
        }
    }

    private fun normalizeGender(raw: String): String {
        val u = raw.trim().uppercase()
        return when {
            u.startsWith("F") -> "F"
            u.startsWith("T") -> "T"
            else -> "M"
        }
    }

    private fun normalizeBerth(raw: String): String {
        val u = raw.trim().uppercase()
        return when {
            u == "WS" || u.contains("WINDOW") -> "WS"
            u.contains("SL") || u.contains("SIDE LOWER") -> "SL"
            u.contains("SU") || u.contains("SIDE UPPER") -> "SU"
            u.contains("LB") || u.contains("LOWER") -> "LB"
            u.contains("MB") || u.contains("MIDDLE") -> "MB"
            u.contains("UB") || u.contains("UPPER") -> "UB"
            else -> ""
        }
    }

    private fun normalizeMeal(raw: String): String {
        val u = raw.trim().uppercase()
        return when {
            u.startsWith("N") && !u.contains("NO") -> "N"
            u.contains("NONE") || u.contains("NO FOOD") || u == "D" -> "D"
            else -> "V"
        }
    }

    fun isFormLockEnabled(): Boolean {
        return prefs.getBoolean(KEY_LOCK_ENABLED, false) &&
            !prefs.getString(KEY_PIN_HASH, null).isNullOrBlank()
    }

    fun enableFormLock(pin: String) {
        prefs.edit()
            .putString(KEY_PIN_HASH, crypto.hashPin(pin.trim()))
            .putBoolean(KEY_LOCK_ENABLED, true)
            .apply()
    }

    fun disableFormLock() {
        prefs.edit()
            .remove(KEY_PIN_HASH)
            .putBoolean(KEY_LOCK_ENABLED, false)
            .apply()
    }

    fun verifyPin(pin: String): Boolean {
        val savedHash = prefs.getString(KEY_PIN_HASH, null) ?: return true
        return savedHash == crypto.hashPin(pin.trim())
    }
}
