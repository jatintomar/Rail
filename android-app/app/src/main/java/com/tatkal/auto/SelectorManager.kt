package com.tatkal.auto

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONException
import org.json.JSONObject

/**
 * Persists and manages dynamic CSS selectors in SharedPreferences.
 * Supports non-destructive multi-page merging and fallback defaults.
 */
class SelectorManager(context: Context) {

    private val prefs: SharedPreferences =
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    companion object {
        private const val PREFS_NAME = "tatkal_auto_selectors_prefs"
        private const val KEY_SELECTORS_JSON = "selectors_json"

        val DEFAULT_SELECTORS: Map<String, String> = linkedMapOf(
            "login_user" to "[formcontrolname=\"userid\"]",
            "login_pass" to "[formcontrolname=\"password\"]",
            "login_captcha" to "[formcontrolname=\"captcha\"]",
            "login_submit" to "button[type=\"submit\"]",
            "security_ans" to "[formcontrolname=\"securityAnswer\"]",
            "src_station" to "[formcontrolname=\"origin\"]",
            "dst_station" to "[formcontrolname=\"destination\"]",
            "journey_date" to "[formcontrolname=\"jDate\"]",
            "train_no" to "[formcontrolname=\"trainNumber\"]",
            "boarding_station" to "[formcontrolname=\"boardingStation\"]",
            "quota_select" to "[formcontrolname=\"journeyQuota\"]",
            "class_select" to "[formcontrolname=\"journeyClass\"]",
            "search_trains_btn" to "button[type=\"submit\"]",
            "psgn_name" to "[formcontrolname=\"passengerName\"]",
            "psgn_age" to "[formcontrolname=\"passengerAge\"]",
            "psgn_gender" to "[formcontrolname=\"passengerGender\"]",
            "psgn_berth" to "[formcontrolname=\"passengerBerthChoice\"]",
            "psgn_meal" to "[formcontrolname=\"passengerFoodChoice\"]",
            "psgn_nationality" to "[formcontrolname=\"passengerNationality\"]",
            "add_psgn_btn" to "button[aria-label=\"Add Passenger\"]",
            "child_name" to "[formcontrolname=\"infantName\"]",
            "child_age" to "[formcontrolname=\"infantAge\"]",
            "child_gender" to "[formcontrolname=\"infantGender\"]",
            "add_child_btn" to "button[aria-label=\"Add Infant\"]",
            "auto_upgrade_chk" to "[formcontrolname=\"autoUpgradation\"]",
            "confirm_berth_chk" to "[formcontrolname=\"bookOnlyIfConfirm\"]",
            "gst_number" to "[formcontrolname=\"gstNumber\"]",
            "payment_method" to "[formcontrolname=\"paymentMethod\"]",
            "upi_vpa" to "[formcontrolname=\"upiId\"]",
            "pay_btn" to "button[aria-label=\"Pay\"]"
        )
    }

    /**
     * Returns the merged JSONObject combining built-in fallbacks with saved overrides.
     */
    @Synchronized
    fun getSelectorsObject(): JSONObject {
        val merged = JSONObject()
        for ((key, fallbackValue) in DEFAULT_SELECTORS) {
            merged.put(key, fallbackValue)
        }

        val savedRaw = prefs.getString(KEY_SELECTORS_JSON, null)
        if (!savedRaw.isNullOrBlank()) {
            try {
                val savedObj = JSONObject(savedRaw)
                val keys = savedObj.keys()
                while (keys.hasNext()) {
                    val key = keys.next()
                    val value = savedObj.optString(key, "").trim()
                    if (value.isNotEmpty()) {
                        merged.put(key, value)
                    }
                }
            } catch (_: JSONException) {
                // Corrupt storage falls back cleanly to defaults
            }
        }
        return merged
    }

    /**
     * Compact JSON string used when injecting into autofill.js.
     */
    fun getSelectorsJson(): String {
        return getSelectorsObject().toString()
    }

    /**
     * Pretty-printed JSON string used inside the View Selectors AlertDialog.
     */
    fun getFormattedSelectorsJson(): String {
        return getSelectorsObject().toString(2)
    }

    /**
     * Merges newly scanned selectors from the active page into the existing JSON
     * without overwriting keys belonging to other pages.
     *
     * @return Number of selectors written from the scanned payload.
     */
    @Synchronized
    fun mergeSelectors(scannedJsonString: String): Int {
        if (scannedJsonString.isBlank()) return 0

        val incoming = try {
            JSONObject(scannedJsonString)
        } catch (_: JSONException) {
            return 0
        }

        val current = getSelectorsObject()
        var updatedCount = 0

        val keys = incoming.keys()
        while (keys.hasNext()) {
            val key = keys.next()
            val selector = incoming.optString(key, "").trim()
            if (selector.isNotEmpty()) {
                current.put(key, selector)
                updatedCount++
            }
        }

        if (updatedCount > 0) {
            prefs.edit().putString(KEY_SELECTORS_JSON, current.toString()).apply()
        }
        return updatedCount
    }

    /**
     * Validates and saves manually edited JSON from the View Selectors dialog.
     */
    @Synchronized
    fun saveRawJson(rawJson: String): Boolean {
        return try {
            val parsed = JSONObject(rawJson)
            val cleaned = JSONObject()
            val keys = parsed.keys()
            while (keys.hasNext()) {
                val key = keys.next()
                val value = parsed.optString(key, "").trim()
                if (key.isNotBlank() && value.isNotEmpty()) {
                    cleaned.put(key.trim(), value)
                }
            }
            prefs.edit().putString(KEY_SELECTORS_JSON, cleaned.toString()).apply()
            true
        } catch (_: JSONException) {
            false
        }
    }

    /**
     * Resets all selectors back to default fallbacks and returns formatted JSON.
     */
    @Synchronized
    fun resetToDefaults(): String {
        val defaults = JSONObject()
        for ((key, value) in DEFAULT_SELECTORS) {
            defaults.put(key, value)
        }
        prefs.edit().putString(KEY_SELECTORS_JSON, defaults.toString()).apply()
        return defaults.toString(2)
    }
}
