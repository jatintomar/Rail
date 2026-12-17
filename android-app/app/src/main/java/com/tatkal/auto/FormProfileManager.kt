package com.tatkal.auto

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject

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
            val defaultProfile = JSONObject().apply {
                put("id", DEFAULT_PROFILE_ID)
                put("formName", "Delhi -> Mumbai (Tatkal 3A)")
                put("username", "traveler_demo")
                put("password", "StrongPassword123")
                put("securityAnswer", "Delhi")
                put("trainNumber", "12952")
                put("srcStation", "NDLS - NEW DELHI")
                put("dstStation", "MMCT - MUMBAI CENTRAL")
                put("journeyDate", "2026-12-20")
                put("quota", "TQ")
                put("travelClass", "3A")
                put("autoUpgrade", true)
                put("bookOnlyConfirm", true)
                put("gstin", "")
                put("paymentMode", "UPI")
                put("upiApp", "BHIM_UPI")
                put("upiVpa", "traveler@okaxis")
                put("passengers", JSONArray().apply {
                    put(JSONObject().apply {
                        put("name", "Aarav Sharma")
                        put("age", 29)
                        put("gender", "M")
                        put("berth", "LB")
                        put("meal", "V")
                    })
                    put(JSONObject().apply {
                        put("name", "Meera Sharma")
                        put("age", 27)
                        put("gender", "F")
                        put("berth", "UB")
                        put("meal", "V")
                    })
                })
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
