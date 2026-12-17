package com.tatkal.auto

import android.accessibilityservice.AccessibilityService
import android.os.Bundle
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import org.json.JSONObject

/**
 * Automates form filling inside the official IRCTC Rail Connect app (cris.org.in.prs.ima)
 * using the user's active encrypted booking profile.
 */
class TatkalAccessibilityService : AccessibilityService() {

    private lateinit var formProfileManager: FormProfileManager
    private var lastFillTimestampMs = 0L

    companion object {
        private const val IRCTC_APP_PACKAGE = "cris.org.in.prs.ima"
        private const val FILL_THROTTLE_MS = 650L
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        formProfileManager = FormProfileManager(applicationContext)
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return
        val pkg = event.packageName?.toString() ?: return
        if (pkg != IRCTC_APP_PACKAGE) return

        val now = System.currentTimeMillis()
        if (now - lastFillTimestampMs < FILL_THROTTLE_MS) return

        val rootNode = rootInActiveWindow ?: return
        lastFillTimestampMs = now

        val profile = formProfileManager.getActiveProfile()
        fillIrctcRailConnectScreen(rootNode, profile)
        rootNode.recycle()
    }

    private fun fillIrctcRailConnectScreen(root: AccessibilityNodeInfo, profile: JSONObject) {
        val editNodes = mutableListOf<AccessibilityNodeInfo>()
        collectEditableNodes(root, editNodes)
        if (editNodes.isEmpty()) return

        val passengers = profile.optJSONArray("passengers")
        var passengerNameIdx = 0
        var passengerAgeIdx = 0

        for (node in editNodes) {
            val hint = (node.hintText?.toString() ?: "").lowercase()
            val viewId = (node.viewIdResourceName ?: "").lowercase()
            val currentText = node.text?.toString() ?: ""

            when {
                hint.contains("user") || viewId.contains("et_username") -> {
                    setNodeTextIfEmpty(node, currentText, profile.optString("username"))
                }
                node.isPassword || hint.contains("password") || viewId.contains("et_password") -> {
                    setNodeTextIfEmpty(node, currentText, profile.optString("password"))
                }
                hint.contains("security") || viewId.contains("security_ans") -> {
                    setNodeTextIfEmpty(node, currentText, profile.optString("securityAnswer"))
                }
                hint.contains("passenger name") || hint.contains("name") && !hint.contains("user") -> {
                    val psgn = passengers?.optJSONObject(passengerNameIdx)
                    if (psgn != null) {
                        setNodeTextIfEmpty(node, currentText, psgn.optString("name"))
                        passengerNameIdx++
                    }
                }
                hint.contains("age") -> {
                    val psgn = passengers?.optJSONObject(passengerAgeIdx)
                    if (psgn != null) {
                        setNodeTextIfEmpty(node, currentText, psgn.optString("age"))
                        passengerAgeIdx++
                    }
                }
                hint.contains("gst") || viewId.contains("gst") -> {
                    val gstin = profile.optString("gstin")
                    if (gstin.isNotBlank()) {
                        setNodeTextIfEmpty(node, currentText, gstin)
                    }
                }
                hint.contains("upi") || hint.contains("vpa") -> {
                    setNodeTextIfEmpty(node, currentText, profile.optString("upiVpa"))
                }
            }
        }
    }

    private fun collectEditableNodes(
        node: AccessibilityNodeInfo,
        out: MutableList<AccessibilityNodeInfo>
    ) {
        if (node.isEditable && node.isVisibleToUser) {
            out.add(node)
        }
        for (i in 0 until node.childCount) {
            val child = node.getChild(i) ?: continue
            collectEditableNodes(child, out)
        }
    }

    private fun setNodeTextIfEmpty(
        node: AccessibilityNodeInfo,
        currentText: String,
        targetValue: String
    ) {
        if (targetValue.isBlank() || currentText == targetValue) return
        val args = Bundle().apply {
            putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, targetValue)
        }
        node.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, args)
    }

    override fun onInterrupt() = Unit
}
