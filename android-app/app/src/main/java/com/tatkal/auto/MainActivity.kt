package com.tatkal.auto

import android.annotation.SuppressLint
import android.app.AlarmManager
import android.app.DatePickerDialog
import android.app.PendingIntent
import android.content.ClipData
import android.content.ClipboardManager
import android.content.ContentValues
import android.content.Intent
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Typeface
import android.media.AudioManager
import android.media.ToneGenerator
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.provider.MediaStore
import android.provider.Settings
import android.text.Editable
import android.text.InputType
import android.text.TextWatcher
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.WindowManager
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.AutoCompleteTextView
import android.widget.CheckBox
import android.widget.EditText
import android.widget.ImageButton
import android.widget.LinearLayout
import android.widget.PopupMenu
import android.widget.RadioGroup
import android.widget.ScrollView
import android.widget.Spinner
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.app.AppCompatDelegate
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.os.LocaleListCompat
import androidx.webkit.UserAgentMetadata
import androidx.webkit.WebSettingsCompat
import androidx.webkit.WebViewFeature
import com.google.android.material.button.MaterialButton
import com.google.android.material.progressindicator.LinearProgressIndicator
import com.google.android.material.switchmaterial.SwitchMaterial
import com.google.android.material.tabs.TabLayout
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.concurrent.thread

class MainActivity : AppCompatActivity() {

    private lateinit var mainShellContainer: LinearLayout
    private lateinit var tabLayout: TabLayout
    private lateinit var btnEyePreview: ImageButton
    private lateinit var btnToolbarSave: ImageButton
    private lateinit var btnManageFormLock: ImageButton

    private lateinit var websiteTabContainer: LinearLayout
    private lateinit var betaWebContainer: ScrollView

    private lateinit var lockGateContainer: LinearLayout
    private lateinit var unlockedFormsContent: LinearLayout
    private lateinit var etUnlockPin: EditText
    private lateinit var btnUnlockForms: MaterialButton

    private lateinit var spinnerProfiles: Spinner
    private lateinit var btnNewProfile: MaterialButton
    private lateinit var btnDeleteProfile: MaterialButton

    private lateinit var tvReadySummary: TextView
    private lateinit var tvReadyPing: TextView
    private lateinit var tvReadyDetails: TextView
    private lateinit var btnRunReadyCheck: MaterialButton
    private lateinit var btnBatteryOptimize: TextView

    private lateinit var etUsername: EditText
    private lateinit var etPassword: EditText
    private lateinit var etSecurityAnswer: EditText
    private lateinit var cbLoginManually: CheckBox

    private lateinit var etFormName: EditText
    private lateinit var etSrcStation: AutoCompleteTextView
    private lateinit var btnSwapStations: ImageButton
    private lateinit var etDstStation: AutoCompleteTextView
    private lateinit var etJourneyDate: EditText
    private lateinit var btnPickDate: ImageButton
    private lateinit var btnDateToday: MaterialButton
    private lateinit var btnDateTomorrow: MaterialButton
    private lateinit var btnDatePlus2: MaterialButton
    private lateinit var spinnerClass: Spinner
    private lateinit var spinnerBackupClass: Spinner
    private lateinit var spinnerQuota: Spinner
    private lateinit var cbFallbackToPt: CheckBox
    private lateinit var etTrainNumber: EditText
    private lateinit var etBackupTrainNumber: EditText
    private lateinit var btnSearchTrains: ImageButton
    private lateinit var etBoardingStation: AutoCompleteTextView
    private lateinit var btnPickRouteBoarding: MaterialButton

    private lateinit var rgAvailabilityMode: RadioGroup
    private lateinit var spinnerAutoRefresh: Spinner
    private lateinit var spinnerMaxRetries: Spinner
    private lateinit var switchWindowReminder: SwitchMaterial
    private lateinit var tvTimingHint: TextView

    private lateinit var passengersContainer: LinearLayout
    private lateinit var btnAddPassenger: MaterialButton
    private lateinit var childrenContainer: LinearLayout
    private lateinit var btnAddChild: MaterialButton

    private lateinit var cbAutoUpgrade: CheckBox
    private lateinit var cbBookOnlyConfirm: CheckBox
    private lateinit var spinnerUpiApp: Spinner
    private lateinit var etUpiVpa: EditText
    private lateinit var etWalletPin: EditText
    private lateinit var etGstin: EditText
    private lateinit var etTargetUrl: EditText
    private lateinit var switchAutoFill: SwitchMaterial
    private lateinit var bookNowContainer: LinearLayout
    private lateinit var btnBookNow: MaterialButton

    private lateinit var spinnerLanguage: Spinner

    private lateinit var tvTatkalCountdown: TextView
    private lateinit var btnOpenIrctcWeb: MaterialButton
    private lateinit var btnCheckPnr: MaterialButton
    private lateinit var btnSeatAvailability: MaterialButton
    private lateinit var btnSavedBookings: MaterialButton

    private lateinit var trainPickerOverlay: LinearLayout
    private lateinit var btnCloseTrainPicker: ImageButton
    private lateinit var tvTrainRouteHeader: TextView
    private lateinit var tvTrainDateHeader: TextView
    private lateinit var llDateStripContainer: LinearLayout
    private lateinit var etQuickTrainNo: EditText
    private lateinit var btnApplyQuickTrain: MaterialButton
    private lateinit var tvTrainFetchNote: TextView
    private lateinit var btnRetryTrainSearch: MaterialButton
    private lateinit var progressTrainSearch: LinearProgressIndicator
    private lateinit var llTrainCardsContainer: LinearLayout

    private lateinit var webBookingOverlay: LinearLayout
    private lateinit var btnCloseWebBooking: ImageButton
    private lateinit var tvLiveWebClock: TextView
    private lateinit var tvLiveWebRoute: TextView
    private lateinit var tvLiveWebStep: TextView
    private lateinit var btnToggleAutoFill: MaterialButton
    private lateinit var btnWebMoreMenu: ImageButton
    private lateinit var webProgressBar: LinearProgressIndicator
    private lateinit var llWebRetryBanner: LinearLayout
    private lateinit var tvWebRetryMessage: TextView
    private lateinit var btnWebRetryNow: MaterialButton
    private lateinit var webView: WebView

    private lateinit var selectorManager: SelectorManager
    private lateinit var formProfileManager: FormProfileManager
    private lateinit var appPrefs: SharedPreferences

    private var cachedScannerJs: String? = null
    private var cachedAutoFillJs: String? = null
    private var cachedCaptureJs: String? = null
    private var isFormsUnlockedThisSession = false
    private var suppressProfileSelectionEvent = false
    private var suppressStationAutocomplete = false
    private var webGeneration = 0L
    private var isWebAutoFillPaused = false
    private var akamaiRecoveryAttempted = false
    private var serverLoadRetryCount = 0
    private var lastServerRetryAtMs = 0L
    private var serverClockOffsetMs = 0L
    private var serverClockSynced = false
    private var irctcPingMs: Long? = null
    private var lastClockSyncAttemptAtMs = 0L
    private var lastCaptchaAlertAtMs = 0L
    private var lastTrainOverlayClosedAtMs = 0L
    private var scheduledTriggerKeyFired: String = ""
    private var preLoginReminderKeyFired: String = ""
    private var preWindowSyncKeyFired: String = ""
    private var lastRetryTargetUrl: String = ""
    private var autofillInjectedGen = -1L
    private var pendingPnrStatusClick = false
    private var pnrClickAttempts = 0
    private var keyboardLayoutListener: android.view.ViewTreeObserver.OnGlobalLayoutListener? = null

    private val profileIds = mutableListOf<String>()
    private val clockHandler = Handler(Looper.getMainLooper())

    companion object {
        private const val APP_PREFS_NAME = "tatkal_auto_app_prefs"
        private const val KEY_TARGET_URL = "target_url"
        private const val KEY_AUTOFILL_ENABLED = "autofill_enabled"
        private const val KEY_SAVED_PNRS = "saved_pnrs_json"
        private const val LEGACY_NGET_URL = "https://www.irctc.co.in/nget/train-search"
        private const val DEFAULT_URL = "https://www.irctc.co.in/eticket/train-search"
        private const val STATION_SEARCH_API = "https://lokox.devh.in/api/v1/search/station?q="

        private val TOP_STATION_SUGGESTIONS = listOf(
            "NEW DELHI - NDLS",
            "MATHURA JN - MTJ",
            "GWALIOR JN - GWL",
            "MORENA - MRA",
            "AGRA CANTT - AGC",
            "HAZRAT NIZAMUDDIN - NZM",
            "ANAND VIHAR TRM - ANVT",
            "DELHI - DLI",
            "VGL JHANSI JN - VGLJ",
            "BHOPAL JN - BPL",
            "RANI KAMALAPATI - RKMP",
            "MUMBAI CSMT - CSMT",
            "MUMBAI CENTRAL - MMCT",
            "PUNE JN - PUNE",
            "LUCKNOW NR - LKO",
            "KANPUR CENTRAL - CNB",
            "VARANASI JN - BSB",
            "PATNA JN - PNBE",
            "HOWRAH JN - HWH",
            "CHENNAI CENTRAL - MAS",
            "KSR BENGALURU - SBC",
            "SECUNDERABAD JN - SC",
            "JAIPUR - JP",
            "AHMEDABAD JN - ADI",
            "SURAT - ST"
        )

        private val CLASS_CODES = listOf("2S", "SL", "3E", "3A", "2A", "1A", "CC", "EC", "EA")
        private val BACKUP_CLASS_PAIRS = listOf(
            "None (No Fallback)" to "",
            "2S - Second Sitting" to "2S",
            "SL - Sleeper" to "SL",
            "3E - AC 3 Economy" to "3E",
            "3A - AC 3 Tier" to "3A",
            "2A - AC 2 Tier" to "2A",
            "1A - First AC" to "1A",
            "CC - Chair Car" to "CC",
            "EC - Exec. Chair Car" to "EC",
            "EA - Anubhuti" to "EA"
        )
        private val QUOTA_PAIRS = listOf(
            "General" to "GN",
            "Tatkal" to "TQ",
            "Premium Tatkal" to "PT",
            "Physically Handicapped" to "HP",
            "Duty Pass" to "DP",
            "Ladies" to "LD",
            "Lower Berth / Sr. Citizen" to "SS"
        )
        private val GENDER_PAIRS = listOf("Male" to "M", "Female" to "F", "Transgender" to "T")
        private val BERTH_PAIRS = listOf(
            "Berth Preference" to "",
            "LOWER" to "LB",
            "MIDDLE" to "MB",
            "UPPER" to "UB",
            "SIDE LOWER" to "SL",
            "SIDE UPPER" to "SU"
        )
        private val SEAT_PAIRS = listOf("No Preference" to "", "Window Seat" to "WS")
        private val MEAL_PAIRS = listOf("Select Meal" to "V", "Veg" to "V", "Non-Veg" to "N", "No Food" to "D")
        private val CONCESSION_PAIRS = listOf("Avail Concession" to "NO", "Yes" to "YES")
        private val NATIONALITIES = listOf("India", "Other")
        private val UPI_PAIRS = listOf(
            "BHIM / Direct UPI" to "BHIM_UPI",
            "Google Pay (GPay)" to "GPAY",
            "PhonePe" to "PHONEPE",
            "Paytm" to "PAYTM",
            "IRCTC eWallet / R-Wallet" to "IRCTC_EWALLET"
        )
        private val REFRESH_OPTIONS = listOf(
            "59:55" to "59:55",
            "59:56" to "59:56",
            "59:57 (Recommended)" to "59:57",
            "59:58" to "59:58",
            "59:59" to "59:59",
            "Off" to "OFF"
        )
        private val MAX_RETRY_OPTIONS = listOf(
            "5 (Default)" to 5,
            "8 (Heavy Load)" to 8,
            "10 (Max)" to 10
        )
        private val LANGUAGE_OPTIONS = listOf(
            "English" to "en",
            "हिन्दी (Hindi)" to "hi",
            "ગુજરાતી (Gujarati)" to "gu",
            "मराठी (Marathi)" to "mr",
            "বাংলা (Bengali)" to "bn"
        )
    }

    private data class TrainClassFare(
        val code: String,
        val fare: String,
        val status: String,
        val subStatus: String = "",
        val statusColorHex: String = "#22C55E"
    )

    private data class TrainOption(
        val number: String,
        val name: String,
        val days: String,
        val depTime: String,
        val duration: String,
        val arrTime: String,
        val classes: List<TrainClassFare>
    )

    private data class RouteStopOption(
        val code: String,
        val name: String,
        val arr: String,
        val dep: String,
        val day: String
    )

    private val clockRunnable = object : Runnable {
        override fun run() {
            updateIstClocksAndSchedule()
            clockHandler.postDelayed(this, 350L)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.parseColor("#0B0B14")
        window.navigationBarColor = Color.parseColor("#0B0B14")
        setContentView(R.layout.activity_main)

        selectorManager = SelectorManager(this)
        formProfileManager = FormProfileManager(this)
        appPrefs = getSharedPreferences(APP_PREFS_NAME, MODE_PRIVATE)
        migrateLegacyUrlIfNeeded()
        isFormsUnlockedThisSession = !formProfileManager.isFormLockEnabled()
        isWebAutoFillPaused = !appPrefs.getBoolean(KEY_AUTOFILL_ENABLED, true)

        bindViews()
        setupSpinners()
        setupTabs()
        setupToolbarActions()
        setupWebsiteForm()
        setupLanguageSpinner()
        setupBetaWebTab()
        setupTrainPicker()
        setupWebView()
        setupBackNavigation()
        setupKeyboardAwareBookBar()

        reloadProfilesAndFormUi()
        syncServerClockOffset(force = true)
    }

    override fun onResume() {
        super.onResume()
        clockHandler.post(clockRunnable)
        val webVisible = webBookingOverlay.visibility == View.VISIBLE
        updateKeepScreenOn(webVisible)
        if (webVisible && !isWebAutoFillPaused) {
            scheduleAutoFill(600L)
        }
    }

    private fun updateKeepScreenOn(keepAwake: Boolean) {
        if (keepAwake) {
            window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        } else {
            window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
    }

    override fun onPause() {
        super.onPause()
        clockHandler.removeCallbacks(clockRunnable)
    }

    override fun onDestroy() {
        clockHandler.removeCallbacksAndMessages(null)
        keyboardLayoutListener?.let {
            if (::mainShellContainer.isInitialized) {
                mainShellContainer.viewTreeObserver.removeOnGlobalLayoutListener(it)
            }
        }
        keyboardLayoutListener = null
        if (::webView.isInitialized) {
            runCatching {
                webView.stopLoading()
                webView.destroy()
            }
        }
        super.onDestroy()
    }

    private fun migrateLegacyUrlIfNeeded() {
        val current = appPrefs.getString(KEY_TARGET_URL, null)
        if (current.isNullOrBlank() || current == LEGACY_NGET_URL || !current.contains("/eticket", ignoreCase = true)) {
            appPrefs.edit().putString(KEY_TARGET_URL, DEFAULT_URL).apply()
        }
    }

    private fun bindViews() {
        mainShellContainer = findViewById(R.id.mainShellContainer)
        tabLayout = findViewById(R.id.tabLayout)
        btnEyePreview = findViewById(R.id.btnEyePreview)
        btnToolbarSave = findViewById(R.id.btnToolbarSave)
        btnManageFormLock = findViewById(R.id.btnManageFormLock)

        websiteTabContainer = findViewById(R.id.websiteTabContainer)
        betaWebContainer = findViewById(R.id.betaWebContainer)

        lockGateContainer = findViewById(R.id.lockGateContainer)
        unlockedFormsContent = findViewById(R.id.unlockedFormsContent)
        etUnlockPin = findViewById(R.id.etUnlockPin)
        btnUnlockForms = findViewById(R.id.btnUnlockForms)

        spinnerProfiles = findViewById(R.id.spinnerProfiles)
        btnNewProfile = findViewById(R.id.btnNewProfile)
        btnDeleteProfile = findViewById(R.id.btnDeleteProfile)

        tvReadySummary = findViewById(R.id.tvReadySummary)
        tvReadyPing = findViewById(R.id.tvReadyPing)
        tvReadyDetails = findViewById(R.id.tvReadyDetails)
        btnRunReadyCheck = findViewById(R.id.btnRunReadyCheck)
        btnBatteryOptimize = findViewById(R.id.btnBatteryOptimize)

        etUsername = findViewById(R.id.etUsername)
        etPassword = findViewById(R.id.etPassword)
        etSecurityAnswer = findViewById(R.id.etSecurityAnswer)
        cbLoginManually = findViewById(R.id.cbLoginManually)

        etFormName = findViewById(R.id.etFormName)
        etSrcStation = findViewById(R.id.etSrcStation)
        btnSwapStations = findViewById(R.id.btnSwapStations)
        etDstStation = findViewById(R.id.etDstStation)
        etJourneyDate = findViewById(R.id.etJourneyDate)
        btnPickDate = findViewById(R.id.btnPickDate)
        btnDateToday = findViewById(R.id.btnDateToday)
        btnDateTomorrow = findViewById(R.id.btnDateTomorrow)
        btnDatePlus2 = findViewById(R.id.btnDatePlus2)
        spinnerClass = findViewById(R.id.spinnerClass)
        spinnerBackupClass = findViewById(R.id.spinnerBackupClass)
        spinnerQuota = findViewById(R.id.spinnerQuota)
        cbFallbackToPt = findViewById(R.id.cbFallbackToPt)
        etTrainNumber = findViewById(R.id.etTrainNumber)
        etBackupTrainNumber = findViewById(R.id.etBackupTrainNumber)
        btnSearchTrains = findViewById(R.id.btnSearchTrains)
        etBoardingStation = findViewById(R.id.etBoardingStation)
        btnPickRouteBoarding = findViewById(R.id.btnPickRouteBoarding)

        rgAvailabilityMode = findViewById(R.id.rgAvailabilityMode)
        spinnerAutoRefresh = findViewById(R.id.spinnerAutoRefresh)
        spinnerMaxRetries = findViewById(R.id.spinnerMaxRetries)
        switchWindowReminder = findViewById(R.id.switchWindowReminder)
        tvTimingHint = findViewById(R.id.tvTimingHint)

        passengersContainer = findViewById(R.id.passengersContainer)
        btnAddPassenger = findViewById(R.id.btnAddPassenger)
        childrenContainer = findViewById(R.id.childrenContainer)
        btnAddChild = findViewById(R.id.btnAddChild)

        cbAutoUpgrade = findViewById(R.id.cbAutoUpgrade)
        cbBookOnlyConfirm = findViewById(R.id.cbBookOnlyConfirm)
        spinnerUpiApp = findViewById(R.id.spinnerUpiApp)
        etUpiVpa = findViewById(R.id.etUpiVpa)
        etWalletPin = findViewById(R.id.etWalletPin)
        etGstin = findViewById(R.id.etGstin)
        etTargetUrl = findViewById(R.id.etTargetUrl)
        switchAutoFill = findViewById(R.id.switchAutoFill)
        bookNowContainer = findViewById(R.id.bookNowContainer)
        btnBookNow = findViewById(R.id.btnBookNow)

        spinnerLanguage = findViewById(R.id.spinnerLanguage)

        tvTatkalCountdown = findViewById(R.id.tvTatkalCountdown)
        btnOpenIrctcWeb = findViewById(R.id.btnOpenIrctcWeb)
        btnCheckPnr = findViewById(R.id.btnCheckPnr)
        btnSeatAvailability = findViewById(R.id.btnSeatAvailability)
        btnSavedBookings = findViewById(R.id.btnSavedBookings)

        trainPickerOverlay = findViewById(R.id.trainPickerOverlay)
        btnCloseTrainPicker = findViewById(R.id.btnCloseTrainPicker)
        tvTrainRouteHeader = findViewById(R.id.tvTrainRouteHeader)
        tvTrainDateHeader = findViewById(R.id.tvTrainDateHeader)
        llDateStripContainer = findViewById(R.id.llDateStripContainer)
        etQuickTrainNo = findViewById(R.id.etQuickTrainNo)
        btnApplyQuickTrain = findViewById(R.id.btnApplyQuickTrain)
        tvTrainFetchNote = findViewById(R.id.tvTrainFetchNote)
        btnRetryTrainSearch = findViewById(R.id.btnRetryTrainSearch)
        progressTrainSearch = findViewById(R.id.progressTrainSearch)
        llTrainCardsContainer = findViewById(R.id.llTrainCardsContainer)

        webBookingOverlay = findViewById(R.id.webBookingOverlay)
        btnCloseWebBooking = findViewById(R.id.btnCloseWebBooking)
        tvLiveWebClock = findViewById(R.id.tvLiveWebClock)
        tvLiveWebRoute = findViewById(R.id.tvLiveWebRoute)
        tvLiveWebStep = findViewById(R.id.tvLiveWebStep)
        btnToggleAutoFill = findViewById(R.id.btnToggleAutoFill)
        btnWebMoreMenu = findViewById(R.id.btnWebMoreMenu)
        webProgressBar = findViewById(R.id.webProgressBar)
        llWebRetryBanner = findViewById(R.id.llWebRetryBanner)
        tvWebRetryMessage = findViewById(R.id.tvWebRetryMessage)
        btnWebRetryNow = findViewById(R.id.btnWebRetryNow)
        webView = findViewById(R.id.webView)
    }

    private fun makeDarkSpinnerAdapter(items: List<String>): ArrayAdapter<String> {
        return ArrayAdapter(this, R.layout.spinner_item_dark_theme, items).apply {
            setDropDownViewResource(R.layout.spinner_dropdown_dark)
        }
    }

    private fun setupSpinners() {
        spinnerClass.adapter = makeDarkSpinnerAdapter(CLASS_CODES)
        spinnerClass.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, pos: Int, id: Long) {
                for (i in 0 until passengersContainer.childCount) {
                    val spinner = passengersContainer.getChildAt(i).findViewById<Spinner>(R.id.spinnerPsgnBerth)
                    bindPreference(spinner, selectedPreference(spinner))
                }
            }
        }
        spinnerBackupClass.adapter = makeDarkSpinnerAdapter(BACKUP_CLASS_PAIRS.map { it.first })
        spinnerQuota.adapter = makeDarkSpinnerAdapter(QUOTA_PAIRS.map { it.first })
        spinnerAutoRefresh.adapter = makeDarkSpinnerAdapter(REFRESH_OPTIONS.map { it.first })
        spinnerMaxRetries.adapter = makeDarkSpinnerAdapter(MAX_RETRY_OPTIONS.map { it.first })
        spinnerUpiApp.adapter = makeDarkSpinnerAdapter(UPI_PAIRS.map { it.first })
        spinnerUpiApp.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, pos: Int, id: Long) {
                updatePaymentFieldsVisibility()
                evaluateReadyCheck()
            }
        }
    }

    private fun updatePaymentFieldsVisibility() {
        val selectedCode = UPI_PAIRS.getOrNull(spinnerUpiApp.selectedItemPosition)?.second ?: "BHIM_UPI"
        val isWallet = selectedCode == "IRCTC_EWALLET"
        etUpiVpa.visibility = if (isWallet) View.GONE else View.VISIBLE
        etWalletPin.visibility = if (isWallet) View.VISIBLE else View.GONE
    }

    private fun setupTabs() {
        tabLayout.addOnTabSelectedListener(object : TabLayout.OnTabSelectedListener {
            override fun onTabSelected(tab: TabLayout.Tab) {
                websiteTabContainer.visibility = if (tab.position == 0) View.VISIBLE else View.GONE
                betaWebContainer.visibility = if (tab.position == 1) View.VISIBLE else View.GONE
                if (tab.position == 0) {
                    refreshFormLockVisibility()
                }
            }

            override fun onTabUnselected(tab: TabLayout.Tab) = Unit
            override fun onTabReselected(tab: TabLayout.Tab) = Unit
        })
    }

    private fun setupToolbarActions() {
        btnEyePreview.setOnClickListener { view ->
            val menu = PopupMenu(this, view)
            menu.menu.add(0, 1, 0, "View / Edit Selectors")
            menu.menu.add(0, 2, 1, "View / Edit Raw Profile JSON")
            menu.menu.add(0, 3, 2, "Save Form from Website")
            menu.setOnMenuItemClickListener { item ->
                when (item.itemId) {
                    1 -> showViewSelectorsDialog()
                    2 -> showRawJsonDialog()
                    3 -> {
                        openLiveBookingWebView(autoRunCaptureHint = true)
                    }
                }
                true
            }
            menu.show()
        }

        btnToolbarSave.setOnClickListener {
            if (saveFormFromUi()) {
                Toast.makeText(this, "Encrypted booking form saved.", Toast.LENGTH_SHORT).show()
            }
        }

        btnManageFormLock.setOnClickListener {
            showFormLockDialog()
        }
    }

    private fun refreshFormLockVisibility() {
        val locked = formProfileManager.isFormLockEnabled() && !isFormsUnlockedThisSession
        lockGateContainer.visibility = if (locked) View.VISIBLE else View.GONE
        unlockedFormsContent.visibility = if (locked) View.GONE else View.VISIBLE
    }

    private fun setupWebsiteForm() {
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

        spinnerProfiles.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, pos: Int, id: Long) {
                if (suppressProfileSelectionEvent) return
                val selectedId = profileIds.getOrNull(pos) ?: return
                if (selectedId != formProfileManager.getActiveProfileId()) {
                    formProfileManager.setActiveProfileId(selectedId)
                    populateUiFromActiveProfile()
                }
            }

            override fun onNothingSelected(parent: AdapterView<*>?) = Unit
        }

        btnNewProfile.setOnClickListener {
            saveFormFromUi()
            val base = formProfileManager.getActiveProfile()
            val copy = JSONObject(base.toString()).apply {
                put("id", "profile_${System.currentTimeMillis()}")
                put("formName", "New Tatkal Form")
            }
            formProfileManager.upsertProfile(copy)
            reloadProfilesAndFormUi()
            Toast.makeText(this, "Created new encrypted booking form.", Toast.LENGTH_SHORT).show()
        }

        btnDeleteProfile.setOnClickListener {
            val activeId = formProfileManager.getActiveProfileId()
            formProfileManager.deleteProfile(activeId)
            reloadProfilesAndFormUi()
        }

        btnSwapStations.setOnClickListener {
            suppressStationAutocomplete = true
            val src = etSrcStation.text.toString()
            val dst = etDstStation.text.toString()
            etSrcStation.setText(dst, false)
            etDstStation.setText(src, false)
            suppressStationAutocomplete = false
        }

        attachOnlineStationAutocomplete(etSrcStation)
        attachOnlineStationAutocomplete(etDstStation)
        attachOnlineStationAutocomplete(etBoardingStation)

        btnPickDate.setOnClickListener { showDatePicker() }
        etJourneyDate.setOnClickListener { showDatePicker() }
        btnDateToday.setOnClickListener { applyQuickJourneyDate(0L) }
        btnDateTomorrow.setOnClickListener { applyQuickJourneyDate(1L) }
        btnDatePlus2.setOnClickListener { applyQuickJourneyDate(2L) }

        rgAvailabilityMode.setOnCheckedChangeListener { _, checkedId ->
            updateTimingHintForSelection(checkedId)
            scheduleBookingWindowReminder()
        }
        switchWindowReminder.setOnCheckedChangeListener { _, isChecked ->
            if (isChecked) requestNotificationPermissionIfNeeded()
            scheduleBookingWindowReminder()
        }

        btnRunReadyCheck.setOnClickListener {
            tvReadySummary.text = "READY CHECK · Pinging IRCTC..."
            tvReadyPing.text = "IRCTC Ping: Testing..."
            syncServerClockOffset(force = true)
            evaluateReadyCheck()
        }

        btnBatteryOptimize.setOnClickListener {
            runCatching {
                startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.fromParts("package", packageName, null)
                })
            }.onFailure {
                runCatching { startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)) }
            }
        }

        btnSearchTrains.setOnClickListener {
            saveFormFromUi()
            openTrainPicker()
        }

        btnPickRouteBoarding.setOnClickListener {
            openRouteBoardingPicker()
        }

        btnAddPassenger.setOnClickListener {
            if (passengersContainer.childCount >= 6) {
                Toast.makeText(this, "IRCTC allows up to 6 passengers.", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            addPassengerRowView(
                JSONObject().apply {
                    put("name", "")
                    put("age", "")
                    put("optBerth", true)
                    put("gender", "M")
                    put("berth", "LB")
                    put("meal", "V")
                    put("concession", "NO")
                    put("bedRoll", false)
                    put("nationality", "India")
                }
            )
        }

        btnAddChild.setOnClickListener {
            if (childrenContainer.childCount >= 2) {
                Toast.makeText(this, "Up to 2 infants/children allowed.", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            addChildRowView(
                JSONObject().apply {
                    put("name", "")
                    put("age", 2)
                    put("gender", "M")
                }
            )
        }

        cbLoginManually.setOnCheckedChangeListener { _, _ -> evaluateReadyCheck() }

        btnBookNow.setOnClickListener {
            if (System.currentTimeMillis() - lastTrainOverlayClosedAtMs < 650L) {
                return@setOnClickListener
            }
            if (trainPickerOverlay.visibility == View.VISIBLE) {
                return@setOnClickListener
            }
            if (saveFormFromUi() && validateBookingFormReady()) {
                hideKeyboard()
                scheduledTriggerKeyFired = ""
                pendingPnrStatusClick = false
                pnrClickAttempts = 0
                openLiveBookingWebView(autoRunCaptureHint = false, freshBooking = true)
            }
        }
    }

    private fun setupKeyboardAwareBookBar() {
        val listener = android.view.ViewTreeObserver.OnGlobalLayoutListener {
            if (!::mainShellContainer.isInitialized || !::bookNowContainer.isInitialized) return@OnGlobalLayoutListener
            val rect = android.graphics.Rect()
            mainShellContainer.getWindowVisibleDisplayFrame(rect)
            val screenHeight = mainShellContainer.rootView.height
            if (screenHeight <= 0) return@OnGlobalLayoutListener
            val keypadHeight = screenHeight - rect.bottom
            val keyboardOpen = keypadHeight > screenHeight * 0.15
            val trainPickerOpen = ::trainPickerOverlay.isInitialized && trainPickerOverlay.visibility == View.VISIBLE
            val targetVisibility = if (keyboardOpen || trainPickerOpen) View.GONE else View.VISIBLE
            if (bookNowContainer.visibility != targetVisibility) {
                bookNowContainer.visibility = targetVisibility
            }
        }
        keyboardLayoutListener = listener
        mainShellContainer.viewTreeObserver.addOnGlobalLayoutListener(listener)
    }

    private fun hideKeyboard() {
        val imm = getSystemService(android.view.inputmethod.InputMethodManager::class.java)
        val token = currentFocus?.windowToken ?: mainShellContainer.windowToken
        imm?.hideSoftInputFromWindow(token, 0)
        currentFocus?.clearFocus()
    }

    private fun validateBookingFormReady(): Boolean {
        val srcCode = formProfileManager.extractStationCode(etSrcStation.text.toString())
        val dstCode = formProfileManager.extractStationCode(etDstStation.text.toString())
        if (!srcCode.matches(Regex("^[A-Z0-9]{2,5}$")) || !dstCode.matches(Regex("^[A-Z0-9]{2,5}$"))) {
            Toast.makeText(this, "Valid From & To stations select karein.", Toast.LENGTH_LONG).show()
            return false
        }
        if (srcCode.equals(dstCode, ignoreCase = true)) {
            Toast.makeText(this, "From aur To station same nahi ho sakte.", Toast.LENGTH_LONG).show()
            return false
        }
        val dateStr = etJourneyDate.text.toString().trim()
        if (!dateStr.matches(Regex("^\\d{4}-\\d{2}-\\d{2}$"))) {
            Toast.makeText(this, "Valid Journey Date select karein.", Toast.LENGTH_LONG).show()
            return false
        }
        val trainNo = etTrainNumber.text.toString().trim()
        if (trainNo.isNotEmpty() && !trainNo.matches(Regex("^\\d{4,5}$"))) {
            Toast.makeText(this, "Train No 4 ya 5 digit ka hona chahiye.", Toast.LENGTH_LONG).show()
            return false
        }
        val backupTrainNo = etBackupTrainNumber.text.toString().trim()
        if (backupTrainNo.isNotEmpty()) {
            if (!backupTrainNo.matches(Regex("^\\d{4,5}$"))) {
                Toast.makeText(this, "Backup Train No 4 ya 5 digit ka hona chahiye.", Toast.LENGTH_LONG).show()
                return false
            }
            if (backupTrainNo == trainNo) {
                Toast.makeText(this, "Backup Train No primary Train No se alag hona chahiye.", Toast.LENGTH_LONG).show()
                return false
            }
        }
        if (!cbLoginManually.isChecked && (etUsername.text.toString().isBlank() || etPassword.text.toString().isEmpty())) {
            Toast.makeText(this, "IRCTC Username/Password bharein ya 'Login manually' check karein.", Toast.LENGTH_LONG).show()
            return false
        }
        val nameRegex = Regex("^[A-Za-z .]{1,60}$")
        val seenPax = mutableSetOf<String>()
        var validPax = 0
        for (i in 0 until passengersContainer.childCount) {
            val row = passengersContainer.getChildAt(i)
            val pName = row.findViewById<EditText>(R.id.etPsgnName).text.toString().trim()
            val pAge = row.findViewById<EditText>(R.id.etPsgnAge).text.toString().trim().toIntOrNull() ?: 0
            if (pName.isNotEmpty()) {
                if (!nameRegex.matches(pName)) {
                    Toast.makeText(this, "Passenger ${i + 1} (${pName}) ke naam me sirf letters/space/dot rakhein.", Toast.LENGTH_LONG).show()
                    return false
                }
                if (pAge !in 1..125) {
                    Toast.makeText(this, "Passenger ${i + 1} (${pName}) ki valid Age (1-125) bharein.", Toast.LENGTH_LONG).show()
                    return false
                }
                val dupKey = "${pName.lowercase(Locale.US)}|$pAge"
                if (!seenPax.add(dupKey)) {
                    Toast.makeText(this, "Duplicate passenger detected: $pName (Age $pAge).", Toast.LENGTH_LONG).show()
                    return false
                }
                validPax++
            }
        }
        if (validPax == 0) {
            Toast.makeText(this, "Kam se kam 1 valid Passenger Name & Age add karein.", Toast.LENGTH_LONG).show()
            return false
        }
        val payCode = UPI_PAIRS.getOrNull(spinnerUpiApp.selectedItemPosition)?.second ?: "BHIM_UPI"
        val vpa = etUpiVpa.text.toString().trim()
        if (payCode != "IRCTC_EWALLET" && vpa.isNotEmpty() && !vpa.matches(Regex("^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$"))) {
            Toast.makeText(this, "Valid UPI ID / VPA enter karein (e.g. name@okaxis).", Toast.LENGTH_LONG).show()
            return false
        }
        return true
    }

    private fun updateTimingHintForSelection(checkedId: Int) {
        tvTimingHint.text = when (checkedId) {
            R.id.rbMode8Am -> "* Start booking (Click \"Book Now\") between 07:58:30 - 07:59:00 AM"
            R.id.rbMode10Am -> "* Start booking (Click \"Book Now\") between 09:58:30 - 09:59:00 AM"
            R.id.rbMode11Am -> "* Start booking (Click \"Book Now\") between 10:58:30 - 10:59:00 AM"
            R.id.rbModeOnLoad -> "* Availability clicks automatically as soon as IRCTC train-search loads"
            else -> "* Manual mode: Tap Availability / Search Trains yourself inside WebView"
        }
    }

    private fun applyQuickJourneyDate(daysOffset: Long) {
        val istToday = Instant.now().plusMillis(serverClockOffsetMs).atZone(ZoneId.of("Asia/Kolkata")).toLocalDate()
        val target = istToday.plusDays(daysOffset)
        etJourneyDate.setText(target.toString())
        val label = when (daysOffset) {
            0L -> "Today"
            1L -> "Tomorrow (Tatkal)"
            else -> "+$daysOffset Days"
        }
        Toast.makeText(this, "Journey date set to $label ($target)", Toast.LENGTH_SHORT).show()
    }

    private fun requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val perm = android.Manifest.permission.POST_NOTIFICATIONS
            if (ContextCompat.checkSelfPermission(this, perm) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(this, arrayOf(perm), 4001)
            }
        }
    }

    private fun syncServerClockOffset(force: Boolean = false) {
        val nowMs = System.currentTimeMillis()
        if (!force && nowMs - lastClockSyncAttemptAtMs < 5 * 60_000L) return
        lastClockSyncAttemptAtMs = nowMs

        thread {
            var measuredIrctcMs: Long? = null
            runCatching {
                val t0 = System.currentTimeMillis()
                val conn = (URL(DEFAULT_URL).openConnection() as HttpURLConnection).apply {
                    requestMethod = "HEAD"
                    connectTimeout = 4500
                    readTimeout = 4500
                    instanceFollowRedirects = true
                    setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36")
                }
                conn.connect()
                val dateHdr = conn.getHeaderField("Date")
                val t1 = System.currentTimeMillis()
                measuredIrctcMs = (t1 - t0).coerceAtLeast(1L)
                conn.disconnect()
                if (!dateHdr.isNullOrBlank()) {
                    val serverMs = ZonedDateTime.parse(dateHdr.trim(), DateTimeFormatter.RFC_1123_DATE_TIME)
                        .toInstant()
                        .toEpochMilli()
                    val midpoint = (t0 + t1) / 2L
                    val offset = serverMs - midpoint
                    if (kotlin.math.abs(offset) <= 6L * 3600L * 1000L) {
                        serverClockOffsetMs = offset
                        serverClockSynced = true
                    }
                }
            }
            if (!serverClockSynced) {
                runCatching {
                    val t0 = System.currentTimeMillis()
                    val conn = (URL("https://cttrainsapi.confirmtkt.com/api/v1/trains/search").openConnection() as HttpURLConnection).apply {
                        requestMethod = "HEAD"
                        connectTimeout = 4500
                        readTimeout = 4500
                    }
                    conn.connect()
                    val dateHdr = conn.getHeaderField("Date")
                    val t1 = System.currentTimeMillis()
                    if (measuredIrctcMs == null) measuredIrctcMs = (t1 - t0).coerceAtLeast(1L)
                    conn.disconnect()
                    if (!dateHdr.isNullOrBlank()) {
                        val serverMs = ZonedDateTime.parse(dateHdr.trim(), DateTimeFormatter.RFC_1123_DATE_TIME)
                            .toInstant()
                            .toEpochMilli()
                        val offset = serverMs - (t0 + t1) / 2L
                        if (kotlin.math.abs(offset) <= 6L * 3600L * 1000L) {
                            serverClockOffsetMs = offset
                            serverClockSynced = true
                        }
                    }
                }
            }
            irctcPingMs = measuredIrctcMs
            runOnUiThread {
                evaluateReadyCheck()
            }
        }
    }

    private fun evaluateReadyCheck() {
        if (!::tvReadySummary.isInitialized || isFinishing || isDestroyed) return
        val issues = mutableListOf<String>()
        val passed = mutableListOf<String>()

        if (serverClockSynced) passed.add("Clock Sync") else issues.add("Clock Local")
        val manualLogin = cbLoginManually.isChecked
        val hasCreds = manualLogin || (etUsername.text.toString().isNotBlank() && etPassword.text.toString().isNotEmpty())
        if (hasCreds) passed.add("Login") else issues.add("IRCTC User/Pass")

        val srcOk = formProfileManager.extractStationCode(etSrcStation.text.toString()).matches(Regex("^[A-Z0-9]{2,5}$"))
        val dstOk = formProfileManager.extractStationCode(etDstStation.text.toString()).matches(Regex("^[A-Z0-9]{2,5}$"))
        val trainOk = etTrainNumber.text.toString().trim().matches(Regex("^\\d{4,5}$"))
        val dateOk = etJourneyDate.text.toString().trim().matches(Regex("^\\d{4}-\\d{2}-\\d{2}$"))
        if (srcOk && dstOk && trainOk && dateOk) passed.add("Route/Train") else issues.add("Route/Train/Date")

        val nameRegex = Regex("^[A-Za-z .]{1,60}$")
        val seenPax = mutableSetOf<String>()
        var validPax = 0
        var invalidPaxName = false
        var duplicatePax = false
        for (i in 0 until passengersContainer.childCount) {
            val row = passengersContainer.getChildAt(i)
            val pName = row.findViewById<EditText>(R.id.etPsgnName).text.toString().trim()
            val pAge = row.findViewById<EditText>(R.id.etPsgnAge).text.toString().trim().toIntOrNull() ?: 0
            if (pName.isNotEmpty()) {
                if (!nameRegex.matches(pName)) invalidPaxName = true
                if (!seenPax.add("${pName.lowercase(Locale.US)}|$pAge")) duplicatePax = true
                if (pAge in 1..125 && nameRegex.matches(pName)) validPax++
            }
        }
        when {
            invalidPaxName -> issues.add("Pax Name Symbols")
            duplicatePax -> issues.add("Duplicate Pax")
            validPax > 0 -> passed.add("${validPax} Pax")
            else -> issues.add("Add Passenger")
        }

        val payCode = UPI_PAIRS.getOrNull(spinnerUpiApp.selectedItemPosition)?.second ?: "BHIM_UPI"
        val isWallet = payCode == "IRCTC_EWALLET"
        val vpa = etUpiVpa.text.toString().trim()
        val vpaFormatOk = vpa.matches(Regex("^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$"))
        if (isWallet || (vpa.isEmpty() && payCode != "BHIM_UPI") || vpaFormatOk) {
            passed.add(if (isWallet) "eWallet" else "UPI")
        } else {
            issues.add("UPI VPA")
        }

        val pingVal = irctcPingMs
        val pingStr = when {
            pingVal == null -> "Checking..."
            pingVal < 400L -> "${pingVal}ms (Fast)"
            pingVal < 1100L -> "${pingVal}ms (Moderate)"
            else -> "${pingVal}ms (Slow Network)"
        }
        val syncLabel = if (serverClockSynced) "Synced" else "Local"
        tvReadyPing.text = "IRCTC Ping: $pingStr · Clock: $syncLabel"

        if (issues.isEmpty()) {
            tvReadySummary.text = "READY CHECK · All ${passed.size} Checks Passed ✓"
            tvReadySummary.setTextColor(Color.parseColor("#22C55E"))
        } else {
            tvReadySummary.text = "READY CHECK · ${issues.size} Pending (${issues.joinToString(", ")})"
            tvReadySummary.setTextColor(Color.parseColor("#FACC15"))
        }
        tvReadyDetails.text = buildString {
            passed.forEach { append("✓ $it   ") }
            if (issues.isNotEmpty()) {
                append("\nFix: ${issues.joinToString(" · ")}")
            }
        }.trim()

        val pm = getSystemService(POWER_SERVICE) as? PowerManager
        val unrestricted = pm?.isIgnoringBatteryOptimizations(packageName) ?: true
        btnBatteryOptimize.visibility = if (unrestricted) View.GONE else View.VISIBLE
    }

    private fun scheduleBookingWindowReminder() {
        val alarmManager = getSystemService(ALARM_SERVICE) as? AlarmManager ?: return
        val active = formProfileManager.getActiveProfile()
        val availMode = active.optString("availabilityMode", "AT_10AM")
        val enabled = if (::switchWindowReminder.isInitialized) {
            switchWindowReminder.isChecked
        } else {
            active.optBoolean("windowReminder", true)
        }

        val reminderIntent = Intent(this, TatkalReminderReceiver::class.java)
        val existingPending = PendingIntent.getBroadcast(
            this,
            TatkalReminderReceiver.NOTIFICATION_ID,
            reminderIntent,
            PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
        )

        val windowSpec = when (availMode) {
            "AT_8AM" -> Triple(LocalTime.of(7, 57), "General (8:00 AM)", "General window opens in 3 min! Open TatkalAuto & log in now.")
            "AT_10AM" -> Triple(LocalTime.of(9, 57), "AC Tatkal (10:00 AM)", "AC Tatkal opens in 3 min! Open TatkalAuto & solve login captcha early.")
            "AT_11AM" -> Triple(LocalTime.of(10, 57), "SL Tatkal (11:00 AM)", "Sleeper Tatkal opens in 3 min! Open TatkalAuto & solve login captcha early.")
            else -> null
        }

        if (!enabled || windowSpec == null) {
            if (existingPending != null) alarmManager.cancel(existingPending)
            return
        }

        val istZone = ZoneId.of("Asia/Kolkata")
        val syncedNow = Instant.now().plusMillis(serverClockOffsetMs).atZone(istZone)
        val todayTrigger = ZonedDateTime.of(syncedNow.toLocalDate(), windowSpec.first, istZone)
        val nextTrigger = if (syncedNow.isBefore(todayTrigger)) todayTrigger else todayTrigger.plusDays(1)
        val triggerEpochMs = nextTrigger.toInstant().toEpochMilli() - serverClockOffsetMs

        reminderIntent.putExtra(TatkalReminderReceiver.EXTRA_TITLE, "${windowSpec.second} in 3 min")
        reminderIntent.putExtra(TatkalReminderReceiver.EXTRA_BODY, windowSpec.third)

        val pending = PendingIntent.getBroadcast(
            this,
            TatkalReminderReceiver.NOTIFICATION_ID,
            reminderIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val showIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val showPending = PendingIntent.getActivity(
            this,
            TatkalReminderReceiver.NOTIFICATION_ID + 1,
            showIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        runCatching {
            val canExact = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarmManager.canScheduleExactAlarms()
            if (canExact) {
                alarmManager.setAlarmClock(AlarmManager.AlarmClockInfo(triggerEpochMs, showPending), pending)
            } else {
                alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerEpochMs, pending)
            }
        }
    }

    private fun triggerCaptchaAlert(stage: String, customToast: String? = null) {
        val nowMs = System.currentTimeMillis()
        if (nowMs - lastCaptchaAlertAtMs < 3500L) return
        lastCaptchaAlertAtMs = nowMs

        val pattern = longArrayOf(0L, 180L, 90L, 220L)
        runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vm = getSystemService(VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                vm?.defaultVibrator?.vibrate(VibrationEffect.createWaveform(pattern, -1))
            } else {
                @Suppress("DEPRECATION")
                val vib = getSystemService(VIBRATOR_SERVICE) as? Vibrator
                vib?.vibrate(VibrationEffect.createWaveform(pattern, -1))
            }
        }
        runCatching {
            val tone = ToneGenerator(AudioManager.STREAM_NOTIFICATION, 85)
            tone.startTone(ToneGenerator.TONE_PROP_BEEP2, 320)
            clockHandler.postDelayed({ runCatching { tone.release() } }, 450L)
        }
        Toast.makeText(
            this,
            customToast ?: "Captcha ready ($stage) — enter & submit!",
            Toast.LENGTH_SHORT
        ).show()
    }

    private fun showDatePicker() {
        val current = parseDateOrToday(etJourneyDate.text.toString().trim())
        DatePickerDialog(
            this,
            { _, year, month, dayOfMonth ->
                val formatted = String.format(Locale.US, "%04d-%02d-%02d", year, month + 1, dayOfMonth)
                etJourneyDate.setText(formatted)
            },
            current.year,
            current.monthValue - 1,
            current.dayOfMonth
        ).show()
    }

    private fun parseDateOrToday(raw: String): LocalDate {
        return try {
            when {
                Regex("^\\d{4}-\\d{2}-\\d{2}$").matches(raw) -> LocalDate.parse(raw)
                Regex("^\\d{2}[/-]\\d{2}[/-]\\d{4}$").matches(raw) -> {
                    val parts = raw.split("-", "/")
                    LocalDate.of(parts[2].toInt(), parts[1].toInt(), parts[0].toInt())
                }
                else -> LocalDate.now().plusDays(1)
            }
        } catch (_: Exception) {
            LocalDate.now().plusDays(1)
        }
    }

    private fun reloadProfilesAndFormUi() {
        val all = formProfileManager.getAllProfiles()
        val labels = mutableListOf<String>()
        profileIds.clear()
        for (i in 0 until all.length()) {
            val obj = all.optJSONObject(i) ?: continue
            profileIds.add(obj.optString("id"))
            labels.add(obj.optString("formName").ifBlank { "Form ${i + 1}" })
        }

        suppressProfileSelectionEvent = true
        spinnerProfiles.adapter = makeDarkSpinnerAdapter(labels)
        val activeIndex = profileIds.indexOf(formProfileManager.getActiveProfileId()).coerceAtLeast(0)
        spinnerProfiles.setSelection(activeIndex, false)
        suppressProfileSelectionEvent = false

        populateUiFromActiveProfile()
    }

    private fun populateUiFromActiveProfile() {
        val p = formProfileManager.getActiveProfile()
        etFormName.setText(p.optString("formName"))
        etUsername.setText(p.optString("username"))
        etPassword.setText(p.optString("password"))
        etSecurityAnswer.setText(p.optString("securityAnswer"))
        cbLoginManually.isChecked = p.optBoolean("loginManually", false)

        suppressStationAutocomplete = true
        etSrcStation.setText(p.optString("srcStation"), false)
        etDstStation.setText(p.optString("dstStation"), false)
        etJourneyDate.setText(p.optString("journeyDate"))
        etTrainNumber.setText(p.optString("trainNumber"))
        etBackupTrainNumber.setText(p.optString("backupTrainNumber"))
        etBoardingStation.setText(p.optString("boardingStation"), false)
        suppressStationAutocomplete = false

        val clsIdx = CLASS_CODES.indexOf(p.optString("travelClass", "3A")).coerceAtLeast(0)
        spinnerClass.setSelection(clsIdx, false)

        val backupCls = p.optString("backupClass", "")
        val backupIdx = BACKUP_CLASS_PAIRS.indexOfFirst { it.second == backupCls }.coerceAtLeast(0)
        spinnerBackupClass.setSelection(backupIdx, false)

        val quotaCode = p.optString("quota", "TQ")
        val quotaIdx = QUOTA_PAIRS.indexOfFirst { it.second == quotaCode }.coerceAtLeast(1)
        spinnerQuota.setSelection(quotaIdx, false)
        cbFallbackToPt.isChecked = p.optBoolean("fallbackToPt", false)

        val mode = p.optString("availabilityMode", "AT_10AM")
        val radioId = when (mode) {
            "AT_8AM" -> R.id.rbMode8Am
            "AT_11AM" -> R.id.rbMode11Am
            "ON_LOAD" -> R.id.rbModeOnLoad
            "MANUAL" -> R.id.rbModeManual
            else -> R.id.rbMode10Am
        }
        rgAvailabilityMode.check(radioId)
        updateTimingHintForSelection(radioId)

        val refreshVal = p.optString("autoRefreshSecond", "59:57")
        val refreshIdx = REFRESH_OPTIONS.indexOfFirst { it.second == refreshVal }.coerceAtLeast(2)
        spinnerAutoRefresh.setSelection(refreshIdx, false)
        val savedMaxRetries = p.optInt("maxRetries", 5)
        val retryIdx = MAX_RETRY_OPTIONS.indexOfFirst { it.second == savedMaxRetries }.coerceAtLeast(0)
        spinnerMaxRetries.setSelection(retryIdx, false)
        switchWindowReminder.isChecked = p.optBoolean("windowReminder", true)
        scheduleBookingWindowReminder()

        cbAutoUpgrade.isChecked = p.optBoolean("autoUpgrade", true)
        cbBookOnlyConfirm.isChecked = p.optBoolean("bookOnlyConfirm", true)

        val payMode = p.optString("paymentMode", "UPI")
        val upiCode = if (payMode == "IRCTC_EWALLET") "IRCTC_EWALLET" else p.optString("upiApp", "BHIM_UPI")
        val upiIdx = UPI_PAIRS.indexOfFirst { it.second == upiCode }.coerceAtLeast(0)
        spinnerUpiApp.setSelection(upiIdx, false)

        etUpiVpa.setText(p.optString("upiVpa"))
        etWalletPin.setText(p.optString("walletPin"))
        updatePaymentFieldsVisibility()
        etGstin.setText(p.optString("gstin"))
        etTargetUrl.setText(appPrefs.getString(KEY_TARGET_URL, DEFAULT_URL))
        switchAutoFill.isChecked = appPrefs.getBoolean(KEY_AUTOFILL_ENABLED, true)

        passengersContainer.removeAllViews()
        val pax = p.optJSONArray("passengers")
        if (pax != null && pax.length() > 0) {
            for (i in 0 until pax.length()) {
                addPassengerRowView(pax.optJSONObject(i) ?: JSONObject())
            }
        } else {
            addPassengerRowView(JSONObject())
        }

        childrenContainer.removeAllViews()
        val children = p.optJSONArray("children")
        if (children != null) {
            for (i in 0 until children.length()) {
                addChildRowView(children.optJSONObject(i) ?: JSONObject())
            }
        }

        refreshFormLockVisibility()
        evaluateReadyCheck()
    }

    private fun selectedPreference(spinner: Spinner): String {
        val choices = if (spinner.tag == "seat") SEAT_PAIRS else BERTH_PAIRS
        return choices.getOrNull(spinner.selectedItemPosition)?.second.orEmpty()
    }

    private fun bindPreference(spinner: Spinner, savedCode: String) {
        val seating = spinnerClass.selectedItem?.toString().orEmpty() in setOf("2S", "CC", "EC", "EA")
        val mode = if (seating) "seat" else "berth"
        if (spinner.tag == mode) return
        val choices = if (seating) SEAT_PAIRS else BERTH_PAIRS
        spinner.tag = mode
        spinner.adapter = makeDarkSpinnerAdapter(choices.map { it.first })
        spinner.setSelection(choices.indexOfFirst { it.second == savedCode }.coerceAtLeast(0), false)
    }

    private fun addPassengerRowView(data: JSONObject) {
        val row = LayoutInflater.from(this).inflate(R.layout.item_passenger_row, passengersContainer, false)
        val tvTitle = row.findViewById<TextView>(R.id.tvPassengerTitle)
        val btnRemove = row.findViewById<MaterialButton>(R.id.btnRemovePassenger)
        val etName = row.findViewById<EditText>(R.id.etPsgnName)
        val etAge = row.findViewById<EditText>(R.id.etPsgnAge)
        val cbOptBerth = row.findViewById<CheckBox>(R.id.cbOptBerth)
        val spGender = row.findViewById<Spinner>(R.id.spinnerPsgnGender)
        val spBerth = row.findViewById<Spinner>(R.id.spinnerPsgnBerth)
        val spMeal = row.findViewById<Spinner>(R.id.spinnerPsgnMeal)
        val spConc = row.findViewById<Spinner>(R.id.spinnerPsgnConcession)
        val cbBedRoll = row.findViewById<CheckBox>(R.id.cbBedRoll)
        val spNat = row.findViewById<Spinner>(R.id.spinnerPsgnNationality)

        spGender.adapter = makeDarkSpinnerAdapter(GENDER_PAIRS.map { it.first })
        bindPreference(spBerth, data.optString("berth", "LB"))
        spMeal.adapter = makeDarkSpinnerAdapter(MEAL_PAIRS.map { it.first })
        spConc.adapter = makeDarkSpinnerAdapter(CONCESSION_PAIRS.map { it.first })
        // Keep imported country names intact instead of silently falling back to India.
        val savedCountry = data.optString("nationality", "India").trim()
        val country = when (savedCountry.uppercase()) {
            "INDIA", "INDIAN", "IN", "IND" -> "India"
            "", "OTHER" -> "Other"
            else -> savedCountry
        }
        val nationalities = (NATIONALITIES + country).distinct()
        spNat.adapter = makeDarkSpinnerAdapter(nationalities)

        etName.setText(data.optString("name", ""))
        val ageVal = data.optInt("age", 0)
        etAge.setText(if (ageVal > 0) ageVal.toString() else "")
        cbOptBerth.isChecked = data.optBoolean("optBerth", true)
        cbBedRoll.isChecked = data.optBoolean("bedRoll", false)

        val gIdx = GENDER_PAIRS.indexOfFirst { it.second == data.optString("gender", "M") }.coerceAtLeast(0)
        spGender.setSelection(gIdx, false)

        val mIdx = MEAL_PAIRS.indexOfFirst { it.second == data.optString("meal", "V") }.coerceAtLeast(0)
        spMeal.setSelection(mIdx, false)

        val cIdx = CONCESSION_PAIRS.indexOfFirst { it.second == data.optString("concession", "NO") }.coerceAtLeast(0)
        spConc.setSelection(cIdx, false)

        spNat.setSelection(nationalities.indexOf(country), false)

        btnRemove.setOnClickListener {
            if (passengersContainer.childCount <= 1) {
                Toast.makeText(this, "At least 1 passenger is required.", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            passengersContainer.removeView(row)
            renumberPassengerCards()
        }

        passengersContainer.addView(row)
        renumberPassengerCards()
        tvTitle.requestLayout()
    }

    private fun renumberPassengerCards() {
        for (i in 0 until passengersContainer.childCount) {
            val card = passengersContainer.getChildAt(i)
            card.findViewById<TextView>(R.id.tvPassengerTitle)?.text = "Passenger ${i + 1}"
        }
    }

    private fun addChildRowView(data: JSONObject) {
        val row = LayoutInflater.from(this).inflate(R.layout.item_child_row, childrenContainer, false)
        val btnRemove = row.findViewById<MaterialButton>(R.id.btnRemoveChild)
        val etName = row.findViewById<EditText>(R.id.etChildName)
        val etAge = row.findViewById<EditText>(R.id.etChildAge)
        val spGender = row.findViewById<Spinner>(R.id.spinnerChildGender)

        spGender.adapter = makeDarkSpinnerAdapter(GENDER_PAIRS.map { it.first })
        etName.setText(data.optString("name", ""))
        val ageVal = data.optInt("age", 2)
        etAge.setText(if (ageVal >= 0) ageVal.toString() else "2")
        val gIdx = GENDER_PAIRS.indexOfFirst { it.second == data.optString("gender", "M") }.coerceAtLeast(0)
        spGender.setSelection(gIdx, false)

        btnRemove.setOnClickListener {
            childrenContainer.removeView(row)
            for (i in 0 until childrenContainer.childCount) {
                childrenContainer.getChildAt(i)
                    .findViewById<TextView>(R.id.tvChildTitle)?.text = "Child ${i + 1} (Without Berth)"
            }
        }

        childrenContainer.addView(row)
        for (i in 0 until childrenContainer.childCount) {
            childrenContainer.getChildAt(i)
                .findViewById<TextView>(R.id.tvChildTitle)?.text = "Child ${i + 1} (Without Berth)"
        }
    }

    private fun saveFormFromUi(): Boolean {
        val active = JSONObject(formProfileManager.getActiveProfile().toString())
        val src = etSrcStation.text.toString().trim()
        val dst = etDstStation.text.toString().trim()
        val quotaCode = QUOTA_PAIRS.getOrNull(spinnerQuota.selectedItemPosition)?.second ?: "TQ"
        val classCode = CLASS_CODES.getOrNull(spinnerClass.selectedItemPosition) ?: "3A"
        val backupClassCode = BACKUP_CLASS_PAIRS.getOrNull(spinnerBackupClass.selectedItemPosition)?.second ?: ""

        var formName = etFormName.text.toString().trim()
        if (formName.isEmpty() && src.isNotEmpty() && dst.isNotEmpty()) {
            formName = "${formProfileManager.extractStationCode(src)} -> ${formProfileManager.extractStationCode(dst)} ($quotaCode $classCode)"
        } else if (formName.isEmpty()) {
            formName = "Saved Tatkal Form"
        }

        val availabilityMode = when (rgAvailabilityMode.checkedRadioButtonId) {
            R.id.rbMode8Am -> "AT_8AM"
            R.id.rbMode11Am -> "AT_11AM"
            R.id.rbModeOnLoad -> "ON_LOAD"
            R.id.rbModeManual -> "MANUAL"
            else -> "AT_10AM"
        }
        val refreshSecond = REFRESH_OPTIONS.getOrNull(spinnerAutoRefresh.selectedItemPosition)?.second ?: "59:57"
        val maxRetriesVal = MAX_RETRY_OPTIONS.getOrNull(spinnerMaxRetries.selectedItemPosition)?.second ?: 5

        val paxArray = JSONArray()
        for (i in 0 until passengersContainer.childCount) {
            val card = passengersContainer.getChildAt(i)
            val name = card.findViewById<EditText>(R.id.etPsgnName).text.toString().trim()
            val ageStr = card.findViewById<EditText>(R.id.etPsgnAge).text.toString().trim()
            if (name.isEmpty() && ageStr.isEmpty()) continue
            val spG = card.findViewById<Spinner>(R.id.spinnerPsgnGender).selectedItemPosition
            val spB = card.findViewById<Spinner>(R.id.spinnerPsgnBerth)
            bindPreference(spB, selectedPreference(spB))
            val spM = card.findViewById<Spinner>(R.id.spinnerPsgnMeal).selectedItemPosition
            val spC = card.findViewById<Spinner>(R.id.spinnerPsgnConcession).selectedItemPosition
            val spN = card.findViewById<Spinner>(R.id.spinnerPsgnNationality).selectedItem?.toString()

            paxArray.put(JSONObject().apply {
                put("name", name)
                put("age", ageStr.toIntOrNull() ?: 0)
                put("optBerth", card.findViewById<CheckBox>(R.id.cbOptBerth).isChecked)
                put("gender", GENDER_PAIRS.getOrNull(spG)?.second ?: "M")
                put("berth", selectedPreference(spB))
                put("meal", MEAL_PAIRS.getOrNull(spM)?.second ?: "V")
                put("concession", CONCESSION_PAIRS.getOrNull(spC)?.second ?: "NO")
                put("bedRoll", card.findViewById<CheckBox>(R.id.cbBedRoll).isChecked)
                put("nationality", spN ?: "Other")
            })
        }

        val childArray = JSONArray()
        for (i in 0 until childrenContainer.childCount) {
            val card = childrenContainer.getChildAt(i)
            val name = card.findViewById<EditText>(R.id.etChildName).text.toString().trim()
            val ageStr = card.findViewById<EditText>(R.id.etChildAge).text.toString().trim()
            if (name.isEmpty()) continue
            val spG = card.findViewById<Spinner>(R.id.spinnerChildGender).selectedItemPosition
            childArray.put(JSONObject().apply {
                put("name", name)
                put("age", ageStr.toIntOrNull() ?: 2)
                put("gender", GENDER_PAIRS.getOrNull(spG)?.second ?: "M")
            })
        }

        val upiApp = UPI_PAIRS.getOrNull(spinnerUpiApp.selectedItemPosition)?.second ?: "BHIM_UPI"
        val paymentMode = if (upiApp == "IRCTC_EWALLET") "IRCTC_EWALLET" else "UPI"

        active.apply {
            put("formName", formName)
            put("username", etUsername.text.toString().trim())
            put("password", etPassword.text.toString())
            put("securityAnswer", etSecurityAnswer.text.toString().trim())
            put("loginManually", cbLoginManually.isChecked)
            put("srcStation", src)
            put("dstStation", dst)
            put("journeyDate", etJourneyDate.text.toString().trim())
            put("trainNumber", etTrainNumber.text.toString().trim())
            put("backupTrainNumber", etBackupTrainNumber.text.toString().trim())
            put("boardingStation", etBoardingStation.text.toString().trim())
            put("travelClass", classCode)
            put("backupClass", backupClassCode)
            put("quota", quotaCode)
            put("fallbackToPt", cbFallbackToPt.isChecked)
            put("availabilityMode", availabilityMode)
            put("autoRefreshSecond", refreshSecond)
            put("maxRetries", maxRetriesVal)
            put("windowReminder", switchWindowReminder.isChecked)
            put("autoUpgrade", cbAutoUpgrade.isChecked)
            put("bookOnlyConfirm", cbBookOnlyConfirm.isChecked)
            put("paymentMode", paymentMode)
            put("upiApp", upiApp)
            put("upiVpa", etUpiVpa.text.toString().trim())
            put("walletPin", etWalletPin.text.toString())
            put("gstin", etGstin.text.toString().trim())
            put("passengers", paxArray)
            put("children", childArray)
        }
        scheduleBookingWindowReminder()

        var targetUrl = etTargetUrl.text.toString().trim().ifEmpty { DEFAULT_URL }
        if (!targetUrl.contains("/eticket", ignoreCase = true)) {
            targetUrl = DEFAULT_URL
            etTargetUrl.setText(targetUrl)
        }
        isWebAutoFillPaused = !switchAutoFill.isChecked
        updateWebAutoFillToggleUi()
        appPrefs.edit()
            .putString(KEY_TARGET_URL, targetUrl)
            .putBoolean(KEY_AUTOFILL_ENABLED, switchAutoFill.isChecked)
            .apply()

        formProfileManager.upsertProfile(active)
        updateProfileSpinnerLabelOnly(active.optString("id"), formName)
        evaluateReadyCheck()
        return true
    }

    private fun updateProfileSpinnerLabelOnly(activeId: String, formName: String) {
        val all = formProfileManager.getAllProfiles()
        val labels = mutableListOf<String>()
        profileIds.clear()
        for (i in 0 until all.length()) {
            val obj = all.optJSONObject(i) ?: continue
            profileIds.add(obj.optString("id"))
            labels.add(obj.optString("formName").ifBlank { "Form ${i + 1}" })
        }
        suppressProfileSelectionEvent = true
        spinnerProfiles.adapter = makeDarkSpinnerAdapter(labels)
        val idx = profileIds.indexOf(activeId).coerceAtLeast(0)
        spinnerProfiles.setSelection(idx, false)
        suppressProfileSelectionEvent = false
        etFormName.setText(formName)
    }

    private fun setupLanguageSpinner() {
        val langLabels = LANGUAGE_OPTIONS.map { it.first }
        spinnerLanguage.adapter = makeDarkSpinnerAdapter(langLabels)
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
    }

    private fun setupBetaWebTab() {
        btnOpenIrctcWeb.setOnClickListener {
            pendingPnrStatusClick = false
            pnrClickAttempts = 0
            openLiveBookingWebView(autoRunCaptureHint = false, overrideUrl = DEFAULT_URL)
        }
        btnCheckPnr.setOnClickListener {
            pendingPnrStatusClick = true
            pnrClickAttempts = 0
            openLiveBookingWebView(autoRunCaptureHint = false, overrideUrl = DEFAULT_URL)
        }
        btnSeatAvailability.setOnClickListener { openTrainPicker() }
        btnSavedBookings.setOnClickListener { showSavedBookingsDialog() }
    }

    private fun tryClickCheckPnrStatus(capturedGen: Long) {
        if (!pendingPnrStatusClick || capturedGen != webGeneration || !webBookingOverlay.isShown || isFinishing || isDestroyed) return
        pnrClickAttempts++
        webView.evaluateJavascript(
            "(function(){var b=document.querySelectorAll('a,button,[role=\"button\"],div');for(var i=0;i<b.length;i++){var el=b[i];var t=(el.innerText||el.textContent||'').replace(/\\s+/g,' ').trim();if(/^check\\s*pnr\\s*status$/i.test(t)||(/check\\s*pnr\\s*status/i.test(t)&&t.length<40)){el.scrollIntoView({block:'center'});el.click();return 'clicked';}}return 'missing';})();"
        ) { result ->
            if (!pendingPnrStatusClick || capturedGen != webGeneration || !webBookingOverlay.isShown || isFinishing || isDestroyed) return@evaluateJavascript
            if (result == "\"clicked\"") {
                pendingPnrStatusClick = false
                pnrClickAttempts = 0
            } else if (pnrClickAttempts < 16) {
                clockHandler.postDelayed({ tryClickCheckPnrStatus(capturedGen) }, 450L)
            } else {
                pendingPnrStatusClick = false
            }
        }
    }

    private fun attachOnlineStationAutocomplete(field: AutoCompleteTextView) {
        // Only this popup owns the results. AutoCompleteTextView's asynchronous
        // adapter filter would otherwise race local and network suggestions.
        field.setSelectAllOnFocus(true)
        val popup = android.widget.ListPopupWindow(this).apply {
            anchorView = field
            setBackgroundDrawable(android.graphics.drawable.ColorDrawable(0xff141422.toInt()))
            inputMethodMode = android.widget.ListPopupWindow.INPUT_METHOD_NEEDED
        }
        var revision = 0
        var pending: Runnable? = null
        popup.setOnDismissListener { revision++ }
        fun cancel() {
            revision++
            pending?.let { clockHandler.removeCallbacks(it) }
            pending = null
            popup.dismiss()
            field.dismissDropDown()
        }
        fun code(station: String) = station.substringAfterLast(" - ").trim().uppercase()
        fun saved(key: String): List<String> {
            val entries = JSONArray(appPrefs.getString(key, "[]") ?: "[]")
            return List(entries.length()) { entries.getString(it) }
        }
        fun store(key: String, stations: List<String>) {
            appPrefs.edit().putString(key, JSONArray(stations.distinctBy { code(it) }).toString()).apply()
        }
        val recent = "station_history"
        val favourites = "station_favourites"
        fun choose(station: String) {
            cancel()
            field.setText(station, false)
            field.setSelection(station.length)
            store(recent, (listOf(station) + saved(recent)).distinctBy { code(it) }.take(10))
            val ime = getSystemService(android.view.inputmethod.InputMethodManager::class.java)
            ime?.hideSoftInputFromWindow(field.windowToken, 0)
            field.clearFocus()
        }
        popup.setOnItemClickListener { parent, _, position, _ ->
            choose(parent.getItemAtPosition(position) as String)
        }
        field.onFocusChangeListener = View.OnFocusChangeListener { _, focused ->
            if (!focused) cancel()
        }
        field.addOnAttachStateChangeListener(object : View.OnAttachStateChangeListener {
            override fun onViewAttachedToWindow(v: View) = Unit
            override fun onViewDetachedFromWindow(v: View) = cancel()
        })

        val shortcuts = TextView(this).apply {
            text = "★ Favourites  ·  Recent stations"
            gravity = Gravity.CENTER_VERTICAL or Gravity.END
            setTextColor(0xffc4b5fd.toInt())
            minHeight = (48 * resources.displayMetrics.density).toInt()
            isClickable = true
            isFocusable = true
        }
        val rawParent = field.parent as LinearLayout
        val (container, insertAt) = if (rawParent.orientation == LinearLayout.HORIZONTAL) {
            val outer = rawParent.parent as? LinearLayout
            if (outer != null) outer to (outer.indexOfChild(rawParent) + 1)
            else rawParent to (rawParent.indexOfChild(field) + 1)
        } else {
            rawParent to (rawParent.indexOfChild(field) + 1)
        }
        container.addView(shortcuts, insertAt,
            LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT))
        shortcuts.setOnClickListener {
            cancel()
            val current = field.text.toString().trim().uppercase()
            val stars = saved(favourites)
            val items = (stars + saved(recent)).distinctBy { code(it) }
            val labels = items.map { if (it in stars) "★  $it" else "Recent  ·  $it" }
            val dialog = AlertDialog.Builder(this)
                .setTitle("Favourite and recent stations")
                .setNegativeButton("Close", null)
                .setNeutralButton("Clear recent") { _, _ -> store(recent, emptyList()) }
            if (items.isEmpty()) dialog.setMessage("Select a station from suggestions, then tap ★ to save it.")
            else dialog.setItems(labels.toTypedArray()) { _, index -> choose(items[index]) }
            if (current.matches(Regex(".+ - [A-Z0-9]{2,5}"))) {
                val exists = stars.any { code(it) == code(current) }
                dialog.setPositiveButton(if (exists) "Unstar " + code(current) else "Star " + code(current)) { _, _ ->
                    store(favourites, if (exists) stars.filterNot { code(it) == code(current) } else listOf(current) + stars)
                }
            }
            dialog.show()
        }

        field.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) = Unit
            override fun afterTextChanged(s: Editable?) {
                cancel()
                if (suppressStationAutocomplete || field.isPerformingCompletion || !field.hasFocus()) return
                val q = s?.toString()?.trim()?.uppercase().orEmpty()
                if (q.length < 2 || q.contains(" - ")) return
                val request = revision
                val local = (saved(favourites) + saved(recent) + TOP_STATION_SUGGESTIONS)
                    .filter { it.contains(q, ignoreCase = true) }
                fun display(matches: List<String>) {
                    if (request != revision || isFinishing || isDestroyed || !field.isShown ||
                        !field.hasFocus() || !field.hasWindowFocus() || field.text.toString().trim().uppercase() != q) return
                    val rows = matches.distinctBy { code(it) }.sortedBy {
                        when {
                            code(it) == q -> 0
                            code(it).startsWith(q) -> 1
                            it.startsWith(q) -> 2
                            else -> 3
                        }
                    }.take(12)
                    if (rows.isEmpty()) return
                    popup.width = field.width
                    popup.height = minOf(field.dropDownHeight, (rows.size * 54 * resources.displayMetrics.density).toInt())
                        .takeIf { it > 0 } ?: android.widget.ListPopupWindow.WRAP_CONTENT
                    popup.setAdapter(ArrayAdapter(this@MainActivity, R.layout.spinner_dropdown_dark, rows))
                    popup.show()
                }
                display(local)
                val task = Runnable {
                    thread {
                        val online = fetchStationSuggestionsOnline(q)
                        runOnUiThread { if (online.isNotEmpty()) display(local + online) }
                    }
                }
                pending = task
                clockHandler.postDelayed(task, 220L)
            }
        })
    }

    private fun fetchStationSuggestionsOnline(query: String): List<String> {
        return try {
            val encoded = URLEncoder.encode(query.trim(), "UTF-8")
            val conn = (URL("$STATION_SEARCH_API$encoded").openConnection() as HttpURLConnection).apply {
                connectTimeout = 4500
                readTimeout = 4500
                requestMethod = "GET"
                setRequestProperty("Accept", "application/json")
                setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36")
            }
            if (conn.responseCode !in 200..299) {
                conn.disconnect()
                return emptyList()
            }
            val raw = conn.inputStream.bufferedReader().use { it.readText() }
            conn.disconnect()

            val arr = JSONArray(raw)
            val list = mutableListOf<String>()
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                val code = obj.optString("code").trim().uppercase()
                val name = obj.optString("name").trim().uppercase()
                if (code.matches(Regex("^[A-Z0-9]{2,5}$")) && name.isNotBlank()) {
                    list.add("$name - $code")
                }
            }
            list
        } catch (_: Exception) {
            emptyList()
        }
    }

    private fun resolveStationOnlineOrLocal(rawInput: String): Pair<String, String> {
        val localCode = formProfileManager.extractStationCode(rawInput)
        if (localCode.matches(Regex("^[A-Z0-9]{2,5}$"))) {
            return localCode to rawInput
        }
        val query = rawInput.trim()
        if (query.length < 2) return localCode to rawInput
        val online = fetchStationSuggestionsOnline(query)
        val firstMatch = online.firstOrNull()
        if (firstMatch != null) {
            val resolvedCode = formProfileManager.extractStationCode(firstMatch)
            return resolvedCode to firstMatch
        }
        return localCode to rawInput
    }

    private fun closeTrainPickerOverlay() {
        hideKeyboard()
        lastTrainOverlayClosedAtMs = System.currentTimeMillis()
        trainPickerOverlay.visibility = View.GONE
    }

    private fun setupTrainPicker() {
        btnCloseTrainPicker.setOnClickListener {
            closeTrainPickerOverlay()
        }

        btnRetryTrainSearch.setOnClickListener {
            val baseDate = parseDateOrToday(etJourneyDate.text.toString().trim())
            openTrainPickerForDate(baseDate)
        }

        btnApplyQuickTrain.setOnClickListener {
            val entered = etQuickTrainNo.text.toString().trim()
            if (entered.isNotEmpty()) {
                etTrainNumber.setText(entered)
                saveFormFromUi()
                closeTrainPickerOverlay()
                Toast.makeText(this, "Train $entered selected.", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun openRouteBoardingPicker() {
        val trainNo = etTrainNumber.text.toString().trim()
        if (!trainNo.matches(Regex("^\\d{4,5}$"))) {
            Toast.makeText(this, "Enter 4 or 5 digit Train No first (or search via 🔍).", Toast.LENGTH_SHORT).show()
            return
        }
        val srcCode = formProfileManager.extractStationCode(etSrcStation.text.toString())
        val dstCode = formProfileManager.extractStationCode(etDstStation.text.toString())
        Toast.makeText(this, "Fetching stops for Train $trainNo...", Toast.LENGTH_SHORT).show()

        thread {
            val allStops = fetchConfirmTktSchedule(trainNo).ifEmpty { fetchErailTrainRoute(trainNo) }
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                if (allStops.isEmpty()) {
                    Toast.makeText(this, "Route stops unavailable online for $trainNo — type station manually.", Toast.LENGTH_LONG).show()
                    return@runOnUiThread
                }
                val fromIdx = if (srcCode.isNotBlank()) allStops.indexOfFirst { it.code.equals(srcCode, true) } else -1
                val toIdx = if (dstCode.isNotBlank()) allStops.indexOfFirst { it.code.equals(dstCode, true) } else -1
                val validStops = when {
                    fromIdx >= 0 && toIdx > fromIdx -> allStops.subList(fromIdx, toIdx)
                    fromIdx >= 0 -> allStops.subList(fromIdx, allStops.size)
                    else -> allStops
                }
                val labels = mutableListOf("Same as From ($srcCode — Default)")
                validStops.forEach { st ->
                    val timeTxt = listOfNotNull(
                        st.arr.takeIf { it.isNotBlank() && it != "--" }?.let { "Arr $it" },
                        st.dep.takeIf { it.isNotBlank() && it != "--" }?.let { "Dep $it" }
                    ).joinToString(" · ")
                    val meta = listOfNotNull(timeTxt.ifBlank { null }, st.day.takeIf { it.isNotBlank() }?.let { "Day $it" }).joinToString(" · ")
                    labels.add("${st.name} - ${st.code}${if (meta.isNotBlank()) "\n$meta" else ""}")
                }
                AlertDialog.Builder(this)
                    .setTitle("Boarding Stop · Train $trainNo")
                    .setItems(labels.toTypedArray()) { _, which ->
                        suppressStationAutocomplete = true
                        if (which == 0) {
                            etBoardingStation.setText("", false)
                            Toast.makeText(this, "Boarding reset to From Station ($srcCode)", Toast.LENGTH_SHORT).show()
                        } else {
                            val chosen = validStops[which - 1]
                            etBoardingStation.setText("${chosen.name} - ${chosen.code}", false)
                            Toast.makeText(this, "Boarding set: ${chosen.name} (${chosen.code})", Toast.LENGTH_SHORT).show()
                        }
                        suppressStationAutocomplete = false
                        saveFormFromUi()
                    }
                    .setNegativeButton("Close", null)
                    .show()
            }
        }
    }

    private fun fetchConfirmTktSchedule(trainNo: String): List<RouteStopOption> {
        return runCatching {
            val encodedTrain = URLEncoder.encode(trainNo.trim(), "UTF-8")
            val conn = (URL("https://cttrainsapi.confirmtkt.com/api/v1/trains/schedule?trainNumber=$encodedTrain").openConnection() as HttpURLConnection).apply {
                connectTimeout = 6000
                readTimeout = 6000
                requestMethod = "GET"
                setRequestProperty("Accept", "application/json")
                setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36")
            }
            if (conn.responseCode !in 200..299) {
                conn.disconnect()
                return emptyList()
            }
            val body = conn.inputStream.bufferedReader().use { it.readText() }
            conn.disconnect()
            val root = JSONObject(body)
            val data = root.optJSONObject("data")
            val arr = data?.optJSONArray("schedule")
                ?: data?.optJSONArray("route")
                ?: root.optJSONArray("schedule")
                ?: root.optJSONArray("route")
                ?: return emptyList()
            val result = mutableListOf<RouteStopOption>()
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                val code = obj.optString("stationCode").ifBlank { obj.optString("stnCode") }.trim().uppercase()
                val name = obj.optString("stationName").ifBlank { obj.optString("stnName") }.trim().uppercase()
                if (!code.matches(Regex("^[A-Z0-9]{2,5}$")) || name.isBlank()) continue
                val arrTime = obj.optString("arrivalTime").ifBlank { obj.optString("arrTime") }.trim()
                val depTime = obj.optString("departureTime").ifBlank { obj.optString("depTime") }.trim()
                val day = obj.optString("dayCount").ifBlank { obj.optString("dayCnt") }.ifBlank { obj.optString("day") }.trim()
                result.add(RouteStopOption(code, name, arrTime, depTime, day))
            }
            result
        }.getOrDefault(emptyList())
    }

    private fun fetchErailTrainRoute(trainNo: String): List<RouteStopOption> {
        return runCatching {
            val encodedTrain = URLEncoder.encode(trainNo.trim(), "UTF-8")
            val conn = (URL("https://erail.in/data.aspx?Action=TRAINROUTE&Data1=$encodedTrain&Data2=0").openConnection() as HttpURLConnection).apply {
                connectTimeout = 6000
                readTimeout = 6000
                requestMethod = "GET"
                setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36")
            }
            if (conn.responseCode !in 200..299) {
                conn.disconnect()
                return emptyList()
            }
            val body = conn.inputStream.bufferedReader().use { it.readText() }
            conn.disconnect()
            val result = mutableListOf<RouteStopOption>()
            for (rec in body.split("^")) {
                val parts = rec.split("~")
                if (parts.size < 6) continue
                val codeIdx = (0 until minOf(4, parts.size)).firstOrNull { idx ->
                    parts[idx].trim().uppercase().matches(Regex("^[A-Z]{2,5}$"))
                } ?: continue
                val code = parts[codeIdx].trim().uppercase()
                val name = parts.getOrNull(codeIdx + 1)?.trim()?.uppercase().orEmpty()
                if (name.isBlank() || name.matches(Regex("^\\d+$"))) continue
                val arr = parts.firstOrNull { it.trim().matches(Regex("^\\d{1,2}[:.]\\d{2}$")) }?.trim()?.replace(".", ":") ?: "--"
                val times = parts.map { it.trim() }.filter { it.matches(Regex("^\\d{1,2}[:.]\\d{2}$")) || it.equals("First", true) || it.equals("Last", true) }
                val dep = times.getOrNull(1)?.replace(".", ":") ?: arr
                val day = parts.getOrNull(codeIdx + 5)?.trim()?.takeIf { it.matches(Regex("^[1-9]$")) }.orEmpty()
                result.add(RouteStopOption(code, name, arr, dep, day))
            }
            result.distinctBy { it.code }
        }.getOrDefault(emptyList())
    }

    private fun openTrainPicker() {
        hideKeyboard()
        val baseDate = parseDateOrToday(etJourneyDate.text.toString().trim())
        etQuickTrainNo.setText(etTrainNumber.text.toString().trim())
        trainPickerOverlay.visibility = View.VISIBLE
        openTrainPickerForDate(baseDate)
    }

    private fun openTrainPickerForDate(baseDate: LocalDate) {
        val rawSrc = etSrcStation.text.toString().trim()
        val rawDst = etDstStation.text.toString().trim()
        val activeQuota = QUOTA_PAIRS.getOrNull(spinnerQuota.selectedItemPosition)?.second ?: "GN"
        val quickSrc = formProfileManager.extractStationCode(rawSrc)
        val quickDst = formProfileManager.extractStationCode(rawDst)

        tvTrainRouteHeader.text = "$quickSrc -> $quickDst"
        progressTrainSearch.visibility = View.VISIBLE
        btnRetryTrainSearch.visibility = View.GONE
        tvTrainFetchNote.text = "Resolving station codes & loading live trains..."

        thread {
            val (resolvedSrc, fullSrc) = resolveStationOnlineOrLocal(rawSrc)
            val (resolvedDst, fullDst) = resolveStationOnlineOrLocal(rawDst)

            runOnUiThread {
                suppressStationAutocomplete = true
                if (fullSrc != rawSrc && fullSrc.contains(" - ")) {
                    etSrcStation.setText(fullSrc, false)
                }
                if (fullDst != rawDst && fullDst.contains(" - ")) {
                    etDstStation.setText(fullDst, false)
                }
                suppressStationAutocomplete = false
                if (fullSrc != rawSrc || fullDst != rawDst) {
                    saveFormFromUi()
                }
                tvTrainRouteHeader.text = "$resolvedSrc -> $resolvedDst"
                renderDateStrip(baseDate, resolvedSrc, resolvedDst)
            }

            loadTrainsForRoute(resolvedSrc, resolvedDst, baseDate, activeQuota)
        }
    }

    private fun renderDateStrip(selectedDate: LocalDate, srcCode: String, dstCode: String) {
        llDateStripContainer.removeAllViews()
        val formatter = DateTimeFormatter.ofPattern("EEE, dd", Locale.US)
        val today = LocalDate.now()
        val startDate = if (selectedDate.minusDays(1).isBefore(today)) today else selectedDate.minusDays(1)

        for (offset in 0 until 5) {
            val d = startDate.plusDays(offset.toLong())
            val isSelected = d == selectedDate
            val btn = MaterialButton(this).apply {
                text = d.format(formatter)
                isAllCaps = false
                textSize = 12f
                insetTop = 0
                insetBottom = 0
                minHeight = (38 * resources.displayMetrics.density).toInt()
                setTextColor(if (isSelected) Color.parseColor("#FFFFFF") else Color.parseColor("#94A3B8"))
                setBackgroundColor(if (isSelected) Color.parseColor("#6D28D9") else Color.TRANSPARENT)
                setOnClickListener {
                    val activeQuota = QUOTA_PAIRS.getOrNull(spinnerQuota.selectedItemPosition)?.second ?: "GN"
                    etJourneyDate.setText(d.toString())
                    renderDateStrip(d, srcCode, dstCode)
                    progressTrainSearch.visibility = View.VISIBLE
                    btnRetryTrainSearch.visibility = View.GONE
                    llTrainCardsContainer.removeAllViews()
                    thread {
                        loadTrainsForRoute(srcCode, dstCode, d, activeQuota)
                    }
                }
            }
            llDateStripContainer.addView(btn)
        }
    }

    private fun loadTrainsForRoute(srcCode: String, dstCode: String, date: LocalDate, quota: String = "GN") {
        runOnUiThread {
            tvTrainDateHeader.text = date.format(DateTimeFormatter.ofPattern("EEE, dd MMM yyyy", Locale.US))
            llTrainCardsContainer.removeAllViews()
            progressTrainSearch.visibility = View.VISIBLE
            btnRetryTrainSearch.visibility = View.GONE
            tvTrainFetchNote.text = "Fetching all online trains & seat availability ($srcCode -> $dstCode)..."
        }

        val requestedQuota = quota.trim().uppercase(Locale.US).ifBlank { "GN" }
        var liveTrains = fetchConfirmTktTrains(srcCode, dstCode, date, requestedQuota)
        var usedQuota = requestedQuota
        if (liveTrains.isEmpty() && requestedQuota != "GN") {
            liveTrains = fetchConfirmTktTrains(srcCode, dstCode, date, "GN")
            if (liveTrains.isNotEmpty()) usedQuota = "GN"
        }
        val usedLive = liveTrains.isNotEmpty()
        val fetched = if (usedLive) liveTrains else fetchErailTrains(srcCode, dstCode, date)
        runOnUiThread {
            progressTrainSearch.visibility = View.GONE
            if (fetched.isNotEmpty()) {
                btnRetryTrainSearch.visibility = View.GONE
                tvTrainFetchNote.text = if (usedLive) {
                    "Live · ${fetched.size} trains ($srcCode -> $dstCode · $usedQuota) · Tap class"
                } else {
                    "Online · ${fetched.size} trains ($srcCode -> $dstCode) · Tap class"
                }
                renderTrainCards(fetched)
            } else {
                btnRetryTrainSearch.visibility = View.VISIBLE
                tvTrainFetchNote.text = "No live trains loaded for $srcCode -> $dstCode. Check station names or tap Retry Online."
            }
        }
    }

    private fun fetchConfirmTktTrains(
        srcCode: String,
        dstCode: String,
        date: LocalDate,
        quota: String
    ): List<TrainOption> {
        if (srcCode.isBlank() || dstCode.isBlank()) return emptyList()
        return try {
            val doj = date.format(DateTimeFormatter.ofPattern("dd-MM-yyyy", Locale.US))
            val encSrc = URLEncoder.encode(srcCode.trim(), "UTF-8")
            val encDst = URLEncoder.encode(dstCode.trim(), "UTF-8")
            val encQuota = URLEncoder.encode(quota.trim().uppercase(Locale.US).ifBlank { "GN" }, "UTF-8")
            val urlStr = "https://cttrainsapi.confirmtkt.com/api/v1/trains/search?sourceStationCode=$encSrc&destinationStationCode=$encDst&addAvailability=true&dateOfJourney=$doj&quota=$encQuota"
            val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
                connectTimeout = 7000
                readTimeout = 7000
                requestMethod = "GET"
                setRequestProperty("Accept", "application/json")
                setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36")
            }
            if (conn.responseCode !in 200..299) {
                conn.disconnect()
                return emptyList()
            }
            val body = conn.inputStream.bufferedReader().use { it.readText() }
            conn.disconnect()

            val root = JSONObject(body)
            val data = root.optJSONObject("data") ?: return emptyList()
            val trainList = data.optJSONArray("trainList") ?: return emptyList()
            val dayChars = listOf("M", "T", "W", "T", "F", "S", "S")
            val dayIndex = date.dayOfWeek.value - 1
            val preferTatkal = quota == "TQ" || quota == "PT"
            val runningOnDate = mutableListOf<TrainOption>()
            val allRouteTrains = mutableListOf<TrainOption>()

            fun optCleanStr(obj: JSONObject?, key: String): String {
                if (obj == null || obj.isNull(key)) return ""
                return obj.optString(key, "").trim().let { if (it.equals("null", ignoreCase = true)) "" else it }
            }

            for (i in 0 until trainList.length()) {
                val obj = trainList.optJSONObject(i) ?: continue
                val trainNo = optCleanStr(obj, "trainNumber")
                val trainName = optCleanStr(obj, "trainName")
                if (trainNo.isBlank() || trainName.isBlank()) continue

                val depTime = optCleanStr(obj, "departureTime").ifBlank { "--:--" }
                val arrTime = optCleanStr(obj, "arrivalTime").ifBlank { "--:--" }
                val fromStn = optCleanStr(obj, "fromStnCode").ifBlank { srcCode }
                val toStn = optCleanStr(obj, "toStnCode").ifBlank { dstCode }
                val durRaw = optCleanStr(obj, "duration")
                val durMins = durRaw.toIntOrNull() ?: obj.optInt("duration", -1)
                val durationFormatted = when {
                    durMins >= 0 -> "${durMins / 60}h %02dm".format(durMins % 60)
                    durRaw.contains(":") -> {
                        val parts = durRaw.split(":")
                        "${parts.getOrNull(0)?.toIntOrNull() ?: 0}h ${parts.getOrNull(1) ?: "00"}m"
                    }
                    else -> "--"
                }

                val runMask = optCleanStr(obj, "runningDays")
                val daysLabel = buildString {
                    for (d in 0 until 7) {
                        if (d > 0) append(" ")
                        val runs = d < runMask.length && runMask[d] == '1'
                        append(if (runs) dayChars[d] else "·")
                    }
                }

                val avlClassesArr = obj.optJSONArray("avlClasses")
                val gnCache = obj.optJSONObject("availabilityCache")
                val tqCache = obj.optJSONObject("availabilityCacheTatkal")
                val classes = mutableListOf<TrainClassFare>()

                if (avlClassesArr != null) {
                    for (cIdx in 0 until avlClassesArr.length()) {
                        val clsCode = avlClassesArr.optString(cIdx).trim().uppercase()
                        if (clsCode.isBlank() || clsCode == "GN") continue

                        val tqInfo = tqCache?.optJSONObject(clsCode)
                        val gnInfo = gnCache?.optJSONObject(clsCode)
                        val chosenInfo = if (preferTatkal) (tqInfo ?: gnInfo) else (gnInfo ?: tqInfo)
                        val usedQuotaTag = if (chosenInfo === tqInfo && tqInfo != null && preferTatkal) "TQ" else ""

                        val fareRaw = optCleanStr(chosenInfo, "fare")
                        val fareInt = fareRaw.toDoubleOrNull()?.toInt()
                        val fareLabel = if (fareInt != null && fareInt > 0) "₹$fareInt" else "—"

                        val disp = optCleanStr(chosenInfo, "availabilityDisplayName")
                            .ifBlank { optCleanStr(chosenInfo, "regretDisplayName") }
                            .ifBlank { optCleanStr(chosenInfo, "availability") }
                            .ifBlank { "Tap" }

                        val pred = optCleanStr(chosenInfo, "predictionDisplayName")
                        val upperDisp = disp.uppercase(Locale.US)
                        val colorHex = when {
                            upperDisp.contains("AVL") || upperDisp.contains("AVAILABLE") -> "#22C55E"
                            upperDisp.contains("RAC") -> "#2DD4BF"
                            upperDisp.contains("REGRET") || upperDisp.contains("NOT") || upperDisp.contains("CANCEL") -> "#EF4444"
                            upperDisp.contains("WL") -> "#F59E0B"
                            else -> "#94A3B8"
                        }
                        val sub = when {
                            usedQuotaTag.isNotBlank() && pred.contains("%") -> "TQ · $pred"
                            usedQuotaTag.isNotBlank() -> "TQ"
                            pred.contains("%") -> pred
                            else -> ""
                        }

                        classes.add(
                            TrainClassFare(
                                code = clsCode,
                                fare = fareLabel,
                                status = disp,
                                subStatus = sub,
                                statusColorHex = colorHex
                            )
                        )
                    }
                }

                if (classes.isEmpty()) continue

                val option = TrainOption(
                    number = trainNo,
                    name = trainName,
                    days = daysLabel,
                    depTime = "$depTime $fromStn",
                    duration = durationFormatted,
                    arrTime = "$arrTime $toStn",
                    classes = classes
                )
                allRouteTrains.add(option)
                val runsSelectedDay = dayIndex in runMask.indices && runMask[dayIndex] == '1'
                if (runsSelectedDay || runMask.length < 7) {
                    runningOnDate.add(option)
                }
            }

            (if (runningOnDate.isNotEmpty()) runningOnDate else allRouteTrains)
                .sortedBy { it.depTime }
        } catch (_: Exception) {
            emptyList()
        }
    }

    private fun fetchErailTrains(srcCode: String, dstCode: String, date: LocalDate): List<TrainOption> {
        if (srcCode.isBlank() || dstCode.isBlank()) return emptyList()
        return try {
            val encSrc = URLEncoder.encode(srcCode.trim(), "UTF-8")
            val encDst = URLEncoder.encode(dstCode.trim(), "UTF-8")
            val urlStr = "https://erail.in/rail/getTrains.aspx?Station_From=$encSrc&Station_To=$encDst&DataSource=0&Language=0&Cache=true"
            val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
                connectTimeout = 6000
                readTimeout = 6000
                requestMethod = "GET"
                setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36")
            }
            if (conn.responseCode !in 200..299) {
                conn.disconnect()
                return emptyList()
            }
            val body = conn.inputStream.bufferedReader().use { it.readText() }
            conn.disconnect()

            val records = body.split("^")
            val dayIndex = date.dayOfWeek.value - 1 // 0 = Monday .. 6 = Sunday
            val runningOnDate = mutableListOf<TrainOption>()
            val allRouteTrains = mutableListOf<TrainOption>()
            val classBitmapMap = mapOf(
                0 to "1A", 1 to "2A", 2 to "3A", 3 to "CC", 4 to "FC",
                5 to "SL", 6 to "2S", 7 to "3E", 10 to "EC"
            )
            val codeToBitmapIdx = classBitmapMap.entries.associate { (k, v) -> v to k }
            val dayChars = listOf("M", "T", "W", "T", "F", "S", "S")

            for (rawRecord in records) {
                val fields = rawRecord.split("~")
                if (fields.size < 22) continue
                val trainNo = fields[0].trim()
                val trainName = fields[1].trim()
                if (!trainNo.matches(Regex("^\\d{4,5}$")) || trainName.isBlank()) continue

                val depRaw = fields[10].trim().replace(".", ":")
                val arrRaw = fields[11].trim().replace(".", ":")
                val durParts = fields[12].trim().split(".", ":")
                val durationFormatted = if (durParts.size >= 2) {
                    "${durParts[0].toIntOrNull() ?: 0}h ${durParts[1]}m"
                } else {
                    fields[12].trim()
                }

                val runMask = fields[13].trim()
                val daysLabel = buildString {
                    for (d in 0 until 7) {
                        if (d > 0) append(" ")
                        val runs = d < runMask.length && runMask[d] == '1'
                        append(if (runs) dayChars[d] else "·")
                    }
                }

                val classBitmap = fields.getOrNull(21)?.trim() ?: ""
                val fareBlocks = fields.getOrNull(41)?.split(":") ?: emptyList()
                val pipeClasses = fields.getOrNull(62)?.split("|") ?: emptyList()
                val classes = mutableListOf<TrainClassFare>()

                for (entry in pipeClasses) {
                    val code = entry.substringBefore(":").trim().uppercase()
                    if (code.isBlank() || code == "GN") continue
                    val idx = codeToBitmapIdx[code]
                    val fareToken = if (idx != null) {
                        fareBlocks.getOrNull(2 + idx)?.split(",")?.firstOrNull()?.trim().orEmpty()
                    } else ""
                    val fareVal = fareToken.toIntOrNull()
                    val fareLabel = if (fareVal != null && fareVal > 0) "₹$fareVal" else "—"
                    classes.add(TrainClassFare(code, fareLabel, "Tap", "", "#22C55E"))
                }

                if (classes.isEmpty()) {
                    for ((idx, code) in classBitmapMap) {
                        if (idx < classBitmap.length && classBitmap[idx] == '1') {
                            val fareToken = fareBlocks.getOrNull(2 + idx)?.split(",")?.firstOrNull()?.trim().orEmpty()
                            val fareVal = fareToken.toIntOrNull()
                            val fareLabel = if (fareVal != null && fareVal > 0) "₹$fareVal" else "—"
                            classes.add(TrainClassFare(code, fareLabel, "Tap", "", "#22C55E"))
                        }
                    }
                }

                val option = TrainOption(
                    number = trainNo,
                    name = trainName,
                    days = daysLabel,
                    depTime = "$depRaw $srcCode",
                    duration = durationFormatted,
                    arrTime = "$arrRaw $dstCode",
                    classes = classes.ifEmpty {
                        listOf(
                            TrainClassFare("SL", "—", "Tap", "", "#22C55E"),
                            TrainClassFare("3A", "—", "Tap", "", "#22C55E")
                        )
                    }
                )
                allRouteTrains.add(option)
                val runsSelectedDay = dayIndex in runMask.indices && runMask[dayIndex] == '1'
                if (runsSelectedDay || runMask.length < 7) {
                    runningOnDate.add(option)
                }
            }

            (if (runningOnDate.isNotEmpty()) runningOnDate else allRouteTrains)
                .sortedBy { it.depTime }
        } catch (_: Exception) {
            emptyList()
        }
    }

    private fun renderTrainCards(trains: List<TrainOption>) {
        llTrainCardsContainer.removeAllViews()
        val inflater = LayoutInflater.from(this)
        val dp = resources.displayMetrics.density

        for (train in trains) {
            val card = inflater.inflate(R.layout.item_train_card, llTrainCardsContainer, false)
            card.findViewById<TextView>(R.id.tvTrainNo).text = train.number
            card.findViewById<TextView>(R.id.tvTrainName).text = train.name
            card.findViewById<TextView>(R.id.tvRunningDays).text = train.days
            card.findViewById<TextView>(R.id.tvDepTime).text = train.depTime
            card.findViewById<TextView>(R.id.tvDuration).text = "— ${train.duration} —"
            card.findViewById<TextView>(R.id.tvArrTime).text = train.arrTime

            val container = card.findViewById<LinearLayout>(R.id.llClassBoxesContainer)
            for (cls in train.classes) {
                val box = LinearLayout(this).apply {
                    orientation = LinearLayout.VERTICAL
                    setBackgroundResource(R.drawable.bg_train_class_box)
                    setPadding((12 * dp).toInt(), (8 * dp).toInt(), (12 * dp).toInt(), (8 * dp).toInt())
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.WRAP_CONTENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply {
                        marginEnd = (8 * dp).toInt()
                        minimumWidth = (96 * dp).toInt()
                    }
                }

                val topRow = TextView(this).apply {
                    text = "${cls.code}   ${cls.fare}"
                    setTextColor(Color.parseColor("#FFFFFF"))
                    textSize = 13f
                    setTypeface(null, Typeface.BOLD)
                }
                val statusRow = TextView(this).apply {
                    text = cls.status
                    setTextColor(Color.parseColor(cls.statusColorHex))
                    textSize = 12f
                    setTypeface(null, Typeface.BOLD)
                }
                box.addView(topRow)
                box.addView(statusRow)
                if (cls.subStatus.isNotBlank()) {
                    val subRow = TextView(this).apply {
                        text = cls.subStatus
                        setTextColor(Color.parseColor("#94A3B8"))
                        textSize = 10f
                    }
                    box.addView(subRow)
                }

                box.setOnClickListener {
                    etTrainNumber.setText(train.number)
                    val clsIdx = CLASS_CODES.indexOf(cls.code)
                    if (clsIdx >= 0) {
                        spinnerClass.setSelection(clsIdx, false)
                    }
                    saveFormFromUi()
                    closeTrainPickerOverlay()
                    Toast.makeText(this, "Selected ${train.number} (${cls.code})", Toast.LENGTH_SHORT).show()
                }
                container.addView(box)
            }

            llTrainCardsContainer.addView(card)
        }
    }

    private fun updateWebAutoFillToggleUi() {
        if (!::btnToggleAutoFill.isInitialized) return
        if (isWebAutoFillPaused) {
            btnToggleAutoFill.text = "MANUAL"
            btnToggleAutoFill.setBackgroundColor(Color.parseColor("#334155"))
        } else {
            btnToggleAutoFill.text = "AUTO"
            btnToggleAutoFill.setBackgroundColor(Color.parseColor("#7C3AED"))
        }
    }

    private fun openLiveBookingWebView(autoRunCaptureHint: Boolean, overrideUrl: String? = null, freshBooking: Boolean = false) {
        val syncStale = System.currentTimeMillis() - lastClockSyncAttemptAtMs > 60_000L
        syncServerClockOffset(force = syncStale)
        val profile = formProfileManager.getActiveProfile()
        val srcCode = formProfileManager.extractStationCode(profile.optString("srcStation"))
        val dstCode = formProfileManager.extractStationCode(profile.optString("dstStation"))
        tvLiveWebRoute.text = if (srcCode.isNotBlank() && dstCode.isNotBlank()) "$srcCode -> $dstCode" else "IRCTC BETA"

        isWebAutoFillPaused = !appPrefs.getBoolean(KEY_AUTOFILL_ENABLED, true)
        tvLiveWebStep.text = if (isWebAutoFillPaused) "Step: Manual Mode" else "Step: Loading IRCTC..."
        llWebRetryBanner.visibility = View.GONE
        updateWebAutoFillToggleUi()
        webBookingOverlay.visibility = View.VISIBLE
        updateKeepScreenOn(true)

        val storedUrl = appPrefs.getString(KEY_TARGET_URL, DEFAULT_URL) ?: DEFAULT_URL
        val safeUrl = (overrideUrl ?: storedUrl).let {
            if (it.contains("/eticket", ignoreCase = true)) it else DEFAULT_URL
        }
        if (freshBooking || webView.url.isNullOrBlank() || overrideUrl != null) {
            akamaiRecoveryAttempted = false
            serverLoadRetryCount = 0
            lastRetryTargetUrl = safeUrl
            webGeneration++
            loadWebViewUrl(safeUrl)
        } else if (!isWebAutoFillPaused) {
            injectAndRunAutoFill()
        }
        if (autoRunCaptureHint) {
            executeFormCapture()
        }
    }

    private fun loadWebViewUrl(targetUrl: String) {
        webView.loadUrl(
            targetUrl,
            mapOf("Accept-Language" to "en-IN,en-US;q=0.9,en;q=0.8")
        )
    }

    private fun getActiveMaxRetries(): Int {
        val fromProfile = formProfileManager.getActiveProfile().optInt("maxRetries", 5)
        return fromProfile.coerceIn(5, 10)
    }

    private fun scheduleServerLoadRetry(targetUrl: String, reason: String) {
        if (!webBookingOverlay.isShown || isFinishing || isDestroyed) return
        val uri = android.net.Uri.parse(targetUrl)
        val host = uri.host?.lowercase().orEmpty()
        val path = uri.path?.lowercase().orEmpty()
        if (!host.endsWith("irctc.co.in") || path.contains("payment")) return

        lastRetryTargetUrl = targetUrl
        val maxRetries = getActiveMaxRetries()
        val now = System.currentTimeMillis()
        if (now - lastServerRetryAtMs < 1800L) return
        if (serverLoadRetryCount >= maxRetries) {
            tvWebRetryMessage.text = "$reason ($serverLoadRetryCount/$maxRetries) — Tap Retry"
            llWebRetryBanner.visibility = View.VISIBLE
            Toast.makeText(
                this,
                "IRCTC server busy — tap RETRY button.",
                Toast.LENGTH_SHORT
            ).show()
            return
        }

        serverLoadRetryCount++
        lastServerRetryAtMs = now
        val delayMs = 1800L + (serverLoadRetryCount - 1) * 450L
        tvLiveWebStep.text = "Step: Server Retry ($serverLoadRetryCount/$maxRetries)..."
        llWebRetryBanner.visibility = View.GONE
        Toast.makeText(
            this,
            "$reason — retrying ($serverLoadRetryCount/$maxRetries)...",
            Toast.LENGTH_SHORT
        ).show()

        val capturedGen = webGeneration
        clockHandler.postDelayed({
            if (capturedGen == webGeneration && webBookingOverlay.isShown && !isFinishing && !isDestroyed) {
                loadWebViewUrl(targetUrl)
            }
        }, delayMs)
    }

    private fun checkIrctcLoginSession(notifyWhenLoggedOut: Boolean) {
        if (!webBookingOverlay.isShown || isFinishing || isDestroyed) return
        webView.evaluateJavascript(
            "(function(){var btns=Array.from(document.querySelectorAll('a,button,[role=\"button\"]')).filter(function(el){var r=el.getBoundingClientRect();return r.width>0&&r.height>0;});var hasLogout=btns.some(function(el){return /\\b(logout|sign\\s*out|my\\s*account)\\b/i.test((el.innerText||el.textContent||'').trim());});if(hasLogout)return 'in';var hasLogin=btns.some(function(el){return /^(login|sign\\s*in)$/i.test((el.innerText||el.textContent||'').trim());});return hasLogin?'out':'unknown';})();"
        ) { res ->
            if (!webBookingOverlay.isShown || isFinishing || isDestroyed) return@evaluateJavascript
            if (res == "\"out\"") {
                tvLiveWebStep.text = "Step: Login Required!"
                if (notifyWhenLoggedOut) {
                    triggerCaptchaAlert("Session", "Not logged in! Log in before Tatkal window opens.")
                }
            }
        }
    }

    private fun resetWebSessionAndReload(targetUrl: String) {
        tvLiveWebStep.text = "Step: Resetting Session..."
        autofillInjectedGen = -1L
        val cookieManager = android.webkit.CookieManager.getInstance()
        android.webkit.WebStorage.getInstance().deleteAllData()
        cookieManager.removeAllCookies {
            cookieManager.flush()
            clockHandler.postDelayed({
                if (webBookingOverlay.isShown) {
                    autofillInjectedGen = -1L
                    webView.clearCache(true)
                    webView.clearHistory()
                    loadWebViewUrl(targetUrl)
                }
            }, 950L)
        }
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

            val rawUa = userAgentString ?: ""
            val chromeMatch = Regex("Chrome/(\\d+)(\\.[\\d.]+)?").find(rawUa)
            val majorVer = chromeMatch?.groupValues?.getOrNull(1)?.ifBlank { "131" } ?: "131"
            val fullVerSuffix = chromeMatch?.groupValues?.getOrNull(2).orEmpty()
            val fullVer = if (fullVerSuffix.isNotBlank()) "$majorVer$fullVerSuffix" else "$majorVer.0.0.0"
            val osMajor = (android.os.Build.VERSION.RELEASE ?: "14")
                .split(".")
                .firstOrNull()
                ?.filter { it.isDigit() }
                ?.ifBlank { "14" } ?: "14"

            userAgentString = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/$majorVer.0.0.0 Mobile Safari/537.36"

            if (WebViewFeature.isFeatureSupported(WebViewFeature.REQUESTED_WITH_HEADER_ALLOW_LIST)) {
                WebSettingsCompat.setRequestedWithHeaderOriginAllowList(this, emptySet())
            }
            if (WebViewFeature.isFeatureSupported(WebViewFeature.USER_AGENT_METADATA)) {
                val metadata = UserAgentMetadata.Builder()
                    .setBrandVersionList(
                        listOf(
                            UserAgentMetadata.BrandVersion.Builder()
                                .setBrand("Google Chrome")
                                .setMajorVersion(majorVer)
                                .setFullVersion(fullVer)
                                .build(),
                            UserAgentMetadata.BrandVersion.Builder()
                                .setBrand("Chromium")
                                .setMajorVersion(majorVer)
                                .setFullVersion(fullVer)
                                .build(),
                            UserAgentMetadata.BrandVersion.Builder()
                                .setBrand("Not_A Brand")
                                .setMajorVersion("24")
                                .setFullVersion("24.0.0.0")
                                .build()
                        )
                    )
                    .setFullVersion(fullVer)
                    .setPlatform("Android")
                    .setPlatformVersion("$osMajor.0.0")
                    .setModel(android.os.Build.MODEL ?: "")
                    .setMobile(true)
                    .build()
                WebSettingsCompat.setUserAgentMetadata(this, metadata)
            }
        }

        webView.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false)

        webView.addJavascriptInterface(
            WebAppBridge(
                context = this,
                selectorManager = selectorManager,
                formProfileManager = formProfileManager,
                onFormCapturedCallback = { _, _ ->
                    reloadProfilesAndFormUi()
                },
                onStepCallback = { stepText ->
                    tvLiveWebStep.text = "Step: $stepText"
                },
                onCaptchaCallback = { stage ->
                    tvLiveWebStep.text = "Step: Captcha ($stage)"
                    triggerCaptchaAlert(stage)
                },
                onBookingConfirmedCallback = { data ->
                    handleBookingConfirmed(data)
                }
            ),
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
                var parsedIntent: Intent? = null
                return try {
                    parsedIntent = if (scheme == "intent") {
                        Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME).apply {
                            addCategory(Intent.CATEGORY_BROWSABLE)
                            component = null
                            selector = null
                        }
                    } else {
                        Intent(Intent.ACTION_VIEW, uri)
                    }
                    tvLiveWebStep.text = "Step: Completing UPI Payment..."
                    startActivity(parsedIntent)
                    true
                } catch (_: Exception) {
                    val fallbackUrl = parsedIntent?.getStringExtra("browser_fallback_url")
                    if (!fallbackUrl.isNullOrBlank() &&
                        (fallbackUrl.startsWith("https://") || fallbackUrl.startsWith("http://"))
                    ) {
                        loadWebViewUrl(fallbackUrl)
                    } else {
                        Toast.makeText(
                            this@MainActivity,
                            "No app found to handle $scheme payment link.",
                            Toast.LENGTH_SHORT
                        ).show()
                    }
                    true
                }
            }

            override fun onReceivedHttpError(
                view: WebView?,
                request: android.webkit.WebResourceRequest?,
                errorResponse: android.webkit.WebResourceResponse?
            ) {
                super.onReceivedHttpError(view, request, errorResponse)
                if (request?.isForMainFrame != true) return
                val statusCode = errorResponse?.statusCode ?: return
                val failUrl = request.url?.toString() ?: DEFAULT_URL
                if (statusCode == 403) {
                    clockHandler.post {
                        if (!akamaiRecoveryAttempted) {
                            akamaiRecoveryAttempted = true
                            Toast.makeText(
                                this@MainActivity,
                                "Access Denied detected — resetting session...",
                                Toast.LENGTH_SHORT
                            ).show()
                            resetWebSessionAndReload(failUrl)
                        }
                    }
                } else if (statusCode in setOf(429, 500, 502, 503, 504)) {
                    clockHandler.post {
                        scheduleServerLoadRetry(failUrl, "IRCTC server load ($statusCode)")
                    }
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: android.webkit.WebResourceRequest?,
                error: android.webkit.WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame != true) return
                val code = error?.errorCode ?: return
                val retryable = code in setOf(
                    ERROR_TIMEOUT,
                    ERROR_CONNECT,
                    ERROR_IO,
                    ERROR_HOST_LOOKUP,
                    ERROR_FAILED_SSL_HANDSHAKE
                )
                if (!retryable) return
                val failUrl = request.url?.toString() ?: DEFAULT_URL
                clockHandler.post {
                    scheduleServerLoadRetry(failUrl, "Connection timeout")
                }
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                super.onPageStarted(view, url, favicon)
                webGeneration++
                autofillInjectedGen = -1L
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                cookieManager.flush()
                if (url != webView.url || !webBookingOverlay.isShown) return
                val capturedGen = webGeneration
                view?.evaluateJavascript(
                    "(document.title || '') + '|' + ((document.body && document.body.innerText) || '').slice(0, 260)"
                ) { rawSnippet ->
                    if (capturedGen != webGeneration || !webBookingOverlay.isShown) return@evaluateJavascript
                    val text = rawSnippet.orEmpty().lowercase()
                    if (text.contains("access denied") &&
                        (text.contains("edgesuite") || text.contains("permission to access"))
                    ) {
                        if (!akamaiRecoveryAttempted) {
                            akamaiRecoveryAttempted = true
                            resetWebSessionAndReload(url ?: DEFAULT_URL)
                        }
                        return@evaluateJavascript
                    }
                    if (text.contains("502 bad gateway") ||
                        text.contains("503 service") ||
                        text.contains("504 gateway") ||
                        text.contains("service temporarily unavailable") ||
                        text.contains("err_timed_out") ||
                        text.contains("err_connection_timed_out")
                    ) {
                        scheduleServerLoadRetry(url ?: DEFAULT_URL, "IRCTC server load")
                        return@evaluateJavascript
                    }
                    serverLoadRetryCount = 0
                    llWebRetryBanner.visibility = View.GONE
                    lastRetryTargetUrl = url ?: lastRetryTargetUrl
                    if (pendingPnrStatusClick) {
                        tryClickCheckPnrStatus(capturedGen)
                    }
                    val nowIst = Instant.now().plusMillis(serverClockOffsetMs).atZone(ZoneId.of("Asia/Kolkata"))
                    val activeAvail = formProfileManager.getActiveProfile().optString("availabilityMode", "AT_10AM")
                    val winHour = when (activeAvail) {
                        "AT_8AM" -> 7
                        "AT_10AM" -> 9
                        "AT_11AM" -> 10
                        else -> -1
                    }
                    if (winHour >= 0 && nowIst.hour == winHour && nowIst.minute in 55..59) {
                        checkIrctcLoginSession(notifyWhenLoggedOut = true)
                    }
                    if (!isWebAutoFillPaused && appPrefs.getBoolean(KEY_AUTOFILL_ENABLED, true)) {
                        scheduleAutoFill(750L)
                        scheduleAutoFill(1850L)
                        scheduleAutoFill(3600L)
                    }
                }
            }

            override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) {
                super.doUpdateVisitedHistory(view, url, isReload)
                if (!isWebAutoFillPaused && appPrefs.getBoolean(KEY_AUTOFILL_ENABLED, true)) {
                    scheduleAutoFill(650L)
                    scheduleAutoFill(1500L)
                }
            }
        }

        btnCloseWebBooking.setOnClickListener {
            closeBookingOverlay()
        }

        btnToggleAutoFill.setOnClickListener {
            isWebAutoFillPaused = !isWebAutoFillPaused
            val enabled = !isWebAutoFillPaused
            switchAutoFill.isChecked = enabled
            appPrefs.edit().putBoolean(KEY_AUTOFILL_ENABLED, enabled).apply()
            updateWebAutoFillToggleUi()
            webView.evaluateJavascript(
                "window.__tatkalManualPaused = ${isWebAutoFillPaused};",
                null
            )
            if (isWebAutoFillPaused) {
                tvLiveWebStep.text = "Step: Manual Mode"
                webView.evaluateJavascript("if (window.__tatkalStopJourney) window.__tatkalStopJourney();", null)
                Toast.makeText(this, "Manual Mode: Touch & fill any field freely", Toast.LENGTH_SHORT).show()
            } else {
                tvLiveWebStep.text = "Step: Resuming Auto-Fill..."
                Toast.makeText(this, "Auto-Fill Active", Toast.LENGTH_SHORT).show()
                injectAndRunAutoFill()
            }
        }

        btnWebRetryNow.setOnClickListener {
            llWebRetryBanner.visibility = View.GONE
            akamaiRecoveryAttempted = false
            serverLoadRetryCount = 0
            autofillInjectedGen = -1L
            val retryUrl = lastRetryTargetUrl.ifBlank { webView.url ?: DEFAULT_URL }
            tvLiveWebStep.text = "Step: Retrying Page..."
            loadWebViewUrl(retryUrl)
        }

        btnWebMoreMenu.setOnClickListener { anchor ->
            val popup = PopupMenu(this, anchor)
            popup.menu.add(0, 1, 0, getString(R.string.btn_save_from_web))
            popup.menu.add(0, 2, 1, getString(R.string.btn_fill_now))
            popup.menu.add(0, 3, 2, getString(R.string.btn_auto_scan))
            popup.menu.add(0, 4, 3, getString(R.string.btn_view_selectors))
            popup.menu.add(0, 5, 4, "Reload Current Page")
            popup.menu.add(0, 8, 5, "Go to Search Home")
            popup.menu.add(0, 6, 6, "Reset Cookies & Reload")
            popup.menu.add(0, 7, 7, "Save Receipt Screenshot")
            popup.setOnMenuItemClickListener { item ->
                when (item.itemId) {
                    1 -> executeFormCapture()
                    2 -> {
                        isWebAutoFillPaused = false
                        updateWebAutoFillToggleUi()
                        webView.evaluateJavascript("window.__tatkalManualPaused = false;", null)
                        injectAndRunAutoFill()
                    }
                    3 -> executeDomScanner()
                    4 -> showViewSelectorsDialog()
                    5 -> {
                        llWebRetryBanner.visibility = View.GONE
                        akamaiRecoveryAttempted = false
                        serverLoadRetryCount = 0
                        autofillInjectedGen = -1L
                        val current = webView.url?.takeIf { it.startsWith("https://www.irctc.co.in") } ?: lastRetryTargetUrl.ifBlank { DEFAULT_URL }
                        loadWebViewUrl(current)
                    }
                    8 -> {
                        llWebRetryBanner.visibility = View.GONE
                        akamaiRecoveryAttempted = false
                        serverLoadRetryCount = 0
                        autofillInjectedGen = -1L
                        loadWebViewUrl(DEFAULT_URL)
                    }
                    6 -> {
                        llWebRetryBanner.visibility = View.GONE
                        akamaiRecoveryAttempted = true
                        serverLoadRetryCount = 0
                        autofillInjectedGen = -1L
                        resetWebSessionAndReload(webView.url ?: DEFAULT_URL)
                    }
                    7 -> {
                        val bmp = captureWebViewReceiptBitmap()
                        if (bmp != null) {
                            thread {
                                val fileName = "Tatkal_Receipt_${System.currentTimeMillis()}.png"
                                val savedPath = try {
                                    saveReceiptBitmapToStorage(bmp, fileName)
                                } finally {
                                    bmp.recycle()
                                }
                                runOnUiThread {
                                    Toast.makeText(
                                        this,
                                        if (savedPath != null) "Receipt saved to Pictures/TatkalAuto!" else "Could not save receipt.",
                                        Toast.LENGTH_LONG
                                    ).show()
                                }
                            }
                        }
                    }
                }
                true
            }
            popup.show()
        }
    }

    private fun updateIstClocksAndSchedule() {
        val istZone = ZoneId.of("Asia/Kolkata")
        val now = Instant.now().plusMillis(serverClockOffsetMs).atZone(istZone)

        val acTarget = nextTargetTime(now, LocalTime.of(10, 0), istZone)
        val slTarget = nextTargetTime(now, LocalTime.of(11, 0), istZone)
        val genTarget = nextTargetTime(now, LocalTime.of(8, 0), istZone)

        val acRem = Duration.between(now, acTarget)
        val slRem = Duration.between(now, slTarget)
        val genRem = Duration.between(now, genTarget)

        val syncTag = if (serverClockSynced) "Synced" else "Local"
        tvTatkalCountdown.text = buildString {
            append("IST Clock ($syncTag): %02d:%02d:%02d\n".format(now.hour, now.minute, now.second))
            append("General (08:00):    %02dh %02dm %02ds\n".format(genRem.toHours(), genRem.toMinutesPart(), genRem.toSecondsPart()))
            append("AC Tatkal (10:00):  %02dh %02dm %02ds\n".format(acRem.toHours(), acRem.toMinutesPart(), acRem.toSecondsPart()))
            append("SL Tatkal (11:00):  %02dh %02dm %02ds".format(slRem.toHours(), slRem.toMinutesPart(), slRem.toSecondsPart()))
        }

        val active = formProfileManager.getActiveProfile()
        val availMode = active.optString("availabilityMode", "AT_10AM")
        val targetHourMinus1 = when (availMode) {
            "AT_8AM" -> 7
            "AT_10AM" -> 9
            "AT_11AM" -> 10
            else -> -1
        }
        val reminderEnabled = active.optBoolean("windowReminder", true)
        if (reminderEnabled && targetHourMinus1 >= 0 && now.hour == targetHourMinus1 && now.minute == 57 && now.second in 0..5) {
            val remKey = "${now.toLocalDate()}-$availMode-57"
            if (preLoginReminderKeyFired != remKey) {
                preLoginReminderKeyFired = remKey
                val label = when (availMode) {
                    "AT_8AM" -> "General 8:00 AM"
                    "AT_11AM" -> "SL Tatkal 11:00 AM"
                    else -> "AC Tatkal 10:00 AM"
                }
                Toast.makeText(this, "$label in 3 min! Log in & stay on search page.", Toast.LENGTH_LONG).show()
                triggerCaptchaAlert("Pre-Login", "$label in 3 min — log in now!")
                if (webBookingOverlay.visibility == View.VISIBLE) {
                    checkIrctcLoginSession(notifyWhenLoggedOut = true)
                }
            }
        }
        if (targetHourMinus1 >= 0 && now.hour == targetHourMinus1 && now.minute == 58 && now.second in 0..5) {
            val syncKey = "${now.toLocalDate()}-$availMode-58"
            if (preWindowSyncKeyFired != syncKey) {
                preWindowSyncKeyFired = syncKey
                syncServerClockOffset(force = true)
            }
        }

        if (webBookingOverlay.visibility == View.VISIBLE) {
            val quota = active.optString("quota", "TQ")
            val modeLabel = when (quota) {
                "GN" -> "General"
                "PT" -> "Premium Tatkal"
                else -> "Tatkal"
            }
            val timeStr = now.format(DateTimeFormatter.ofPattern("hh:mm:ss a", Locale.US))
            tvLiveWebClock.text = if (serverClockSynced) "$timeStr ($modeLabel · Sync)" else "$timeStr ($modeLabel)"

            val refreshSetting = active.optString("autoRefreshSecond", "59:57")
            if (refreshSetting != "OFF" && refreshSetting.contains(":")) {
                val parts = refreshSetting.split(":")
                val triggerMin = parts.getOrNull(0)?.toIntOrNull() ?: 59
                val triggerSec = parts.getOrNull(1)?.toIntOrNull() ?: 57
                val triggerKey = "${now.toLocalDate()}-$availMode-$triggerMin-$triggerSec"

                if (
                    targetHourMinus1 >= 0 &&
                    now.hour == targetHourMinus1 &&
                    now.minute == triggerMin &&
                    now.second >= triggerSec &&
                    scheduledTriggerKeyFired != triggerKey
                ) {
                    scheduledTriggerKeyFired = triggerKey
                    tvLiveWebStep.text = "Step: Auto Trigger ($refreshSetting)"
                    Toast.makeText(this, "Tatkal Window Triggered ($refreshSetting)!", Toast.LENGTH_SHORT).show()
                    triggerWebViewAvailabilityClick()
                }
            }
        }
    }

    private fun nextTargetTime(now: ZonedDateTime, time: LocalTime, zone: ZoneId): ZonedDateTime {
        val today = ZonedDateTime.of(now.toLocalDate(), time, zone)
        return if (now.isBefore(today)) today else today.plusDays(1)
    }

    private fun executeDomScanner() {
        val scannerScript = cachedScannerJs ?: readAssetFile("scanner.js").also {
            cachedScannerJs = it
        }
        webView.evaluateJavascript(scannerScript, null)
    }

    private fun executeFormCapture() {
        val scannerScript = cachedScannerJs ?: readAssetFile("scanner.js").also {
            cachedScannerJs = it
        }
        val captureScript = cachedCaptureJs ?: readAssetFile("capture.js").also {
            cachedCaptureJs = it
        }
        val savedSelectorsJson = selectorManager.getSelectorsJson()

        val jsCall = buildString {
            append("window.__TATKAL_SIMULATOR_MODE__ = true;\n")
            append(scannerScript)
            append("\nwindow.__TATKAL_SIMULATOR_MODE__ = false;\n")
            append("window.__tatkalCaptureSelectors = ")
            append(savedSelectorsJson)
            append(";\n")
            append(captureScript)
        }
        webView.evaluateJavascript(jsCall, null)
    }

    private fun triggerWebViewAvailabilityClick(forceReinject: Boolean = false) {
        val savedSelectorsJson = selectorManager.getSelectorsJson()
        val quotedSelectors = JSONObject.quote(savedSelectorsJson)
        val capturedGen = webGeneration
        if (!forceReinject && autofillInjectedGen == capturedGen) {
            val fastCall = "(function(){if(window.__railAutofillVer===2&&typeof window.triggerAvailabilityClick==='function'){window.triggerAvailabilityClick($quotedSelectors);return 'ok';}return 'missing';})();"
            webView.evaluateJavascript(fastCall) { res ->
                if (res == "\"missing\"" && capturedGen == webGeneration && webBookingOverlay.isShown) {
                    autofillInjectedGen = -1L
                    triggerWebViewAvailabilityClick(forceReinject = true)
                }
            }
            return
        }
        val autofillScript = cachedAutoFillJs ?: readAssetFile("autofill.js").also {
            cachedAutoFillJs = it
        }
        autofillInjectedGen = capturedGen
        val jsCall = buildString {
            append(autofillScript)
            append("\nif (typeof window.triggerAvailabilityClick === 'function') { ")
            append("window.triggerAvailabilityClick($quotedSelectors); }")
        }
        webView.evaluateJavascript(jsCall, null)
    }

    private fun scheduleAutoFill(delay: Long) {
        val generation = webGeneration
        clockHandler.postDelayed({
            if (generation == webGeneration) injectAndRunAutoFill()
        }, delay)
    }

    private fun closeBookingOverlay() {
        webGeneration++
        autofillInjectedGen = -1L
        pendingPnrStatusClick = false
        pnrClickAttempts = 0
        llWebRetryBanner.visibility = View.GONE
        webView.evaluateJavascript("window.__tatkalManualPaused = true; if (window.__tatkalStopJourney) window.__tatkalStopJourney();", null)
        webBookingOverlay.visibility = View.GONE
        updateKeepScreenOn(false)
    }

    private fun isWaitingForScheduledTrigger(profile: JSONObject): Boolean {
        val availMode = profile.optString("availabilityMode", "AT_10AM")
        val targetHourMinus1 = when (availMode) {
            "AT_8AM" -> 7
            "AT_10AM" -> 9
            "AT_11AM" -> 10
            else -> -1
        }
        val refreshSetting = profile.optString("autoRefreshSecond", "59:57")
        if (targetHourMinus1 < 0 || refreshSetting == "OFF" || !refreshSetting.contains(":")) return false

        val parts = refreshSetting.split(":")
        val triggerMin = (parts.getOrNull(0)?.toIntOrNull() ?: 59).coerceIn(0, 59)
        val triggerSec = (parts.getOrNull(1)?.toIntOrNull() ?: 57).coerceIn(0, 59)

        val istZone = ZoneId.of("Asia/Kolkata")
        val now = Instant.now().plusMillis(serverClockOffsetMs).atZone(istZone)
        val triggerKey = "${now.toLocalDate()}-$availMode-$triggerMin-$triggerSec"
        if (scheduledTriggerKeyFired == triggerKey) return false

        val triggerTime = ZonedDateTime.of(
            now.toLocalDate(),
            LocalTime.of(targetHourMinus1, triggerMin, triggerSec),
            istZone
        )
        val windowStart = triggerTime.minusMinutes(15)
        return !now.isBefore(windowStart) && now.isBefore(triggerTime)
    }

    private fun injectAndRunAutoFill(forceReinject: Boolean = false) {
        if (isWebAutoFillPaused || !webBookingOverlay.isShown || isFinishing || isDestroyed) return
        val origin = android.net.Uri.parse(webView.url ?: return)
        if (origin.scheme != "https" || origin.host != "www.irctc.co.in" || origin.port !in listOf(-1, 443)) return
        val profile = formProfileManager.getActiveProfile()
        val userConfigJson = JSONObject(profile.toString()).apply {
            put("waitForScheduledTrigger", isWaitingForScheduledTrigger(profile))
        }.toString()
        val savedSelectorsJson = selectorManager.getSelectorsJson()
        val capturedGen = webGeneration
        val quotedConfig = JSONObject.quote(userConfigJson)
        val quotedSelectors = JSONObject.quote(savedSelectorsJson)

        if (!forceReinject && autofillInjectedGen == capturedGen) {
            val fastCall = buildString {
                append("(function(){if(window.location.origin!=='https://www.irctc.co.in')return 'skip';")
                append("window.__tatkalManualPaused=").append(isWebAutoFillPaused).append(";")
                append("if(window.__railAutofillVer===2&&typeof window.runAutoFill==='function'){")
                append("window.runAutoFill(").append(quotedConfig).append(",").append(quotedSelectors).append(");return 'ok';}")
                append("return 'missing';})();")
            }
            webView.evaluateJavascript(fastCall) { res ->
                if (res == "\"missing\"" && capturedGen == webGeneration && !isWebAutoFillPaused && webBookingOverlay.isShown) {
                    autofillInjectedGen = -1L
                    injectAndRunAutoFill(forceReinject = true)
                }
            }
            return
        }

        val autofillScript = cachedAutoFillJs ?: readAssetFile("autofill.js").also {
            cachedAutoFillJs = it
        }
        autofillInjectedGen = capturedGen

        val jsCall = buildString {
            append("if (window.location.origin === 'https://www.irctc.co.in') {\n")
            append("window.__tatkalManualPaused = ")
            append(isWebAutoFillPaused)
            append(";\n")
            append(autofillScript)
            append("\n")
            append("if (typeof window.runAutoFill === 'function') { ")
            append("window.runAutoFill(")
            append(quotedConfig)
            append(", ")
            append(quotedSelectors)
            append("); } }\n//# sourceURL=rail-autofill.js")
        }

        webView.evaluateJavascript(jsCall, null)
    }

    private fun showFormLockDialog() {
        val input = EditText(this).apply {
            hint = "Enter 4-6 digit PIN (empty to disable)"
            inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
            setTextColor(Color.WHITE)
            setHintTextColor(Color.parseColor("#94A3B8"))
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

    private fun showRawJsonDialog() {
        val paddingPx = (16 * resources.displayMetrics.density).toInt()
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(paddingPx, paddingPx / 2, paddingPx, 0)
        }

        val editor = EditText(this).apply {
            setText(formProfileManager.getActiveProfile().toString(2))
            typeface = Typeface.MONOSPACE
            textSize = 12f
            setTextColor(Color.WHITE)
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
            .setTitle("Advanced Profile JSON")
            .setView(container)
            .setPositiveButton("Save", null)
            .setNegativeButton("Close", null)
            .create()

        dialog.setOnShowListener {
            dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                try {
                    val parsed = JSONObject(editor.text.toString())
                    formProfileManager.upsertProfile(parsed)
                    reloadProfilesAndFormUi()
                    Toast.makeText(this, "Profile JSON saved.", Toast.LENGTH_SHORT).show()
                    dialog.dismiss()
                } catch (e: JSONException) {
                    Toast.makeText(this, "Invalid JSON: ${e.message}", Toast.LENGTH_LONG).show()
                }
            }
        }

        dialog.show()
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
            setTextColor(Color.WHITE)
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

    private fun captureWebViewReceiptBitmap(): Bitmap? {
        if (!::webView.isInitialized || webView.width <= 0 || webView.height <= 0) return null
        return runCatching {
            val bitmap = Bitmap.createBitmap(webView.width, webView.height, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bitmap)
            canvas.translate(-webView.scrollX.toFloat(), -webView.scrollY.toFloat())
            webView.draw(canvas)
            bitmap
        }.getOrNull()
    }

    private fun saveReceiptBitmapToStorage(bitmap: Bitmap, fileName: String): String? {
        return runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val values = ContentValues().apply {
                    put(MediaStore.Images.Media.DISPLAY_NAME, fileName)
                    put(MediaStore.Images.Media.MIME_TYPE, "image/png")
                    put(MediaStore.Images.Media.RELATIVE_PATH, "${Environment.DIRECTORY_PICTURES}/TatkalAuto")
                }
                val uri = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values) ?: return null
                contentResolver.openOutputStream(uri)?.use { out ->
                    bitmap.compress(Bitmap.CompressFormat.PNG, 95, out)
                }
                "Pictures/TatkalAuto/$fileName"
            } else {
                val dir = File(getExternalFilesDir(Environment.DIRECTORY_PICTURES), "TatkalAuto")
                if (!dir.exists()) dir.mkdirs()
                val file = File(dir, fileName)
                FileOutputStream(file).use { out ->
                    bitmap.compress(Bitmap.CompressFormat.PNG, 95, out)
                }
                file.absolutePath
            }
        }.getOrNull()
    }

    private fun handleBookingConfirmed(data: JSONObject) {
        val pnr = data.optString("pnr").trim()
        if (!pnr.matches(Regex("^\\d{10}$"))) return
        tvLiveWebStep.text = "Step: Booked! PNR $pnr"
        val bmp = captureWebViewReceiptBitmap()
        thread {
            val receiptPath = if (bmp != null) {
                try {
                    saveReceiptBitmapToStorage(bmp, "Tatkal_PNR_${pnr}.png") ?: ""
                } finally {
                    bmp.recycle()
                }
            } else ""
            val existingRaw = appPrefs.getString(KEY_SAVED_PNRS, "[]") ?: "[]"
            val existingArr = runCatching { JSONArray(existingRaw) }.getOrDefault(JSONArray())
            val nextArr = JSONArray()
            val entry = JSONObject(data.toString()).apply {
                put("receiptPath", receiptPath)
                put("savedAt", Instant.now().atZone(ZoneId.of("Asia/Kolkata")).format(DateTimeFormatter.ofPattern("dd MMM, hh:mm a", Locale.US)))
            }
            nextArr.put(entry)
            for (i in 0 until existingArr.length()) {
                val item = existingArr.optJSONObject(i) ?: continue
                if (item.optString("pnr") != pnr && nextArr.length() < 20) {
                    nextArr.put(item)
                }
            }
            appPrefs.edit().putString(KEY_SAVED_PNRS, nextArr.toString()).apply()
            runOnUiThread {
                Toast.makeText(
                    this,
                    if (receiptPath.isNotBlank()) "PNR $pnr & receipt saved!" else "PNR $pnr saved!",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }

    private fun showSavedBookingsDialog() {
        val raw = appPrefs.getString(KEY_SAVED_PNRS, "[]") ?: "[]"
        val arr = runCatching { JSONArray(raw) }.getOrDefault(JSONArray())
        if (arr.length() == 0) {
            AlertDialog.Builder(this)
                .setTitle("Saved PNRs & Receipts")
                .setMessage("No confirmed tickets captured yet.\n\nWhen a ticket confirms inside live WebView, TatkalAuto saves its PNR and receipt screenshot here automatically.")
                .setPositiveButton("OK", null)
                .show()
            return
        }
        val items = mutableListOf<String>()
        val pnrs = mutableListOf<String>()
        for (i in 0 until arr.length()) {
            val obj = arr.optJSONObject(i) ?: continue
            val pnr = obj.optString("pnr")
            val train = obj.optString("trainNumber")
            val route = listOf(obj.optString("from"), obj.optString("to")).filter { it.isNotBlank() }.joinToString(" -> ")
            val cls = obj.optString("travelClass")
            val date = obj.optString("journeyDate")
            val savedAt = obj.optString("savedAt")
            val hasRcpt = obj.optString("receiptPath").isNotBlank()
            pnrs.add(pnr)
            items.add("PNR: $pnr  ${if (cls.isNotBlank()) "($cls)" else ""}\n${listOf(train, route, date).filter { it.isNotBlank() }.joinToString(" · ")}\nSaved: $savedAt${if (hasRcpt) " · Receipt PNG saved" else ""}")
        }
        AlertDialog.Builder(this)
            .setTitle("Saved PNRs (${pnrs.size})")
            .setItems(items.toTypedArray()) { _, idx ->
                val chosenPnr = pnrs[idx]
                val clip = getSystemService(CLIPBOARD_SERVICE) as? ClipboardManager
                clip?.setPrimaryClip(ClipData.newPlainText("PNR", chosenPnr))
                Toast.makeText(this, "Copied PNR $chosenPnr", Toast.LENGTH_SHORT).show()
            }
            .setNeutralButton("Clear All") { _, _ ->
                appPrefs.edit().putString(KEY_SAVED_PNRS, "[]").apply()
                Toast.makeText(this, "Cleared saved PNR list.", Toast.LENGTH_SHORT).show()
            }
            .setNegativeButton("Close", null)
            .show()
    }

    private fun readAssetFile(fileName: String): String {
        return assets.open(fileName).bufferedReader().use { it.readText() }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                when {
                    webBookingOverlay.visibility == View.VISIBLE && webView.canGoBack() -> webView.goBack()
                    webBookingOverlay.visibility == View.VISIBLE -> closeBookingOverlay()
                    trainPickerOverlay.visibility == View.VISIBLE -> closeTrainPickerOverlay()
                    tabLayout.selectedTabPosition != 0 -> tabLayout.getTabAt(0)?.select()
                    else -> {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                    }
                }
            }
        })
    }
}
