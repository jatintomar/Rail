package com.tatkal.auto

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import android.widget.Toast
import org.json.JSONException
import org.json.JSONObject

/**
 * Exposes native Android callbacks to the WebView under window.AndroidBridge.
 */
class WebAppBridge(
    private val context: Context,
    private val selectorManager: SelectorManager,
    private val formProfileManager: FormProfileManager,
    private val onSelectorsUpdated: ((Int) -> Unit)? = null,
    private val onFormCapturedCallback: ((Int, String) -> Unit)? = null,
    private val onStepCallback: ((String) -> Unit)? = null,
    private val onCaptchaCallback: ((String) -> Unit)? = null,
    private val onBookingConfirmedCallback: ((JSONObject) -> Unit)? = null
) {

    private val mainHandler = Handler(Looper.getMainLooper())

    @JavascriptInterface
    fun onStepChanged(stepLabel: String) {
        val clean = stepLabel.trim()
        if (clean.isEmpty()) return
        mainHandler.post {
            onStepCallback?.invoke(clean)
        }
    }

    @JavascriptInterface
    fun onCaptchaDetected(stage: String) {
        val clean = stage.trim().ifEmpty { "Page" }
        mainHandler.post {
            onCaptchaCallback?.invoke(clean)
        }
    }

    @JavascriptInterface
    fun onBookingConfirmed(jsonString: String) {
        val parsed = try {
            JSONObject(jsonString)
        } catch (_: JSONException) {
            null
        } ?: return
        mainHandler.post {
            onBookingConfirmedCallback?.invoke(parsed)
        }
    }

    @JavascriptInterface
    fun onSelectorsScanned(jsonString: String) {
        val updatedCount = selectorManager.mergeSelectors(jsonString)

        mainHandler.post {
            val message = if (updatedCount > 0) {
                "Updated $updatedCount selectors for this page!"
            } else {
                "No matching selectors detected on this page."
            }
            Toast.makeText(context.applicationContext, message, Toast.LENGTH_LONG).show()
            onSelectorsUpdated?.invoke(updatedCount)
        }
    }

    @JavascriptInterface
    fun onFormCaptured(jsonString: String) {
        val parsed = try {
            JSONObject(jsonString)
        } catch (_: JSONException) {
            null
        }

        val result = if (parsed != null) {
            formProfileManager.mergeCapturedFields(parsed)
        } else {
            0 to formProfileManager.getActiveProfile().optString("formName", "Saved Form")
        }

        val count = result.first
        val formName = result.second

        mainHandler.post {
            val message = if (count > 0) {
                "Saved $count field(s) from website into \"$formName\"!"
            } else {
                "Fill fields on the IRCTC website first, then tap Save from Web."
            }
            Toast.makeText(context.applicationContext, message, Toast.LENGTH_LONG).show()
            if (count > 0) {
                onFormCapturedCallback?.invoke(count, formName)
            }
        }
    }
}
