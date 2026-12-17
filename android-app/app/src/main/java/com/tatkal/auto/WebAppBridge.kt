package com.tatkal.auto

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import android.widget.Toast

/**
 * Exposes native Android callbacks to the WebView under window.AndroidBridge.
 */
class WebAppBridge(
    private val context: Context,
    private val selectorManager: SelectorManager,
    private val onSelectorsUpdated: ((Int) -> Unit)? = null
) {

    private val mainHandler = Handler(Looper.getMainLooper())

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
}
