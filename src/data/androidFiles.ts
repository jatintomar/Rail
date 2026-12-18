import selectorManagerKt from '../../android-app/app/src/main/java/com/tatkal/auto/SelectorManager.kt?raw';
import webAppBridgeKt from '../../android-app/app/src/main/java/com/tatkal/auto/WebAppBridge.kt?raw';
import cryptoManagerKt from '../../android-app/app/src/main/java/com/tatkal/auto/CryptoManager.kt?raw';
import formProfileManagerKt from '../../android-app/app/src/main/java/com/tatkal/auto/FormProfileManager.kt?raw';
import tatkalAccessibilityServiceKt from '../../android-app/app/src/main/java/com/tatkal/auto/TatkalAccessibilityService.kt?raw';
import mainActivityKt from '../../android-app/app/src/main/java/com/tatkal/auto/MainActivity.kt?raw';
import activityMainXml from '../../android-app/app/src/main/res/layout/activity_main.xml?raw';
import itemPassengerRowXml from '../../android-app/app/src/main/res/layout/item_passenger_row.xml?raw';
import itemChildRowXml from '../../android-app/app/src/main/res/layout/item_child_row.xml?raw';
import itemTrainCardXml from '../../android-app/app/src/main/res/layout/item_train_card.xml?raw';
import spinnerItemDarkThemeXml from '../../android-app/app/src/main/res/layout/spinner_item_dark_theme.xml?raw';
import spinnerDropdownDarkXml from '../../android-app/app/src/main/res/layout/spinner_dropdown_dark.xml?raw';
import bgDarkCardXml from '../../android-app/app/src/main/res/drawable/bg_dark_card.xml?raw';
import bgDarkInputXml from '../../android-app/app/src/main/res/drawable/bg_dark_input.xml?raw';
import bgVioletButtonXml from '../../android-app/app/src/main/res/drawable/bg_violet_button.xml?raw';
import bgTrainClassBoxXml from '../../android-app/app/src/main/res/drawable/bg_train_class_box.xml?raw';
import icEyeXml from '../../android-app/app/src/main/res/drawable/ic_eye.xml?raw';
import icSaveXml from '../../android-app/app/src/main/res/drawable/ic_save.xml?raw';
import icLockXml from '../../android-app/app/src/main/res/drawable/ic_lock.xml?raw';
import icSwapVertXml from '../../android-app/app/src/main/res/drawable/ic_swap_vert.xml?raw';
import icSearchXml from '../../android-app/app/src/main/res/drawable/ic_search.xml?raw';
import icCalendarXml from '../../android-app/app/src/main/res/drawable/ic_calendar.xml?raw';
import icBackXml from '../../android-app/app/src/main/res/drawable/ic_back.xml?raw';
import icMoreVertXml from '../../android-app/app/src/main/res/drawable/ic_more_vert.xml?raw';
import accessibilityServiceXml from '../../android-app/app/src/main/res/xml/accessibility_service_config.xml?raw';
import androidManifestXml from '../../android-app/app/src/main/AndroidManifest.xml?raw';
import stringsEnXml from '../../android-app/app/src/main/res/values/strings.xml?raw';
import stringsHiXml from '../../android-app/app/src/main/res/values-hi/strings.xml?raw';
import stringsGuXml from '../../android-app/app/src/main/res/values-gu/strings.xml?raw';
import stringsMrXml from '../../android-app/app/src/main/res/values-mr/strings.xml?raw';
import stringsBnXml from '../../android-app/app/src/main/res/values-bn/strings.xml?raw';
import scannerJs from '../../android-app/app/src/main/assets/scanner.js?raw';
import autofillJs from '../../android-app/app/src/main/assets/autofill.js?raw';
import captureJs from '../../android-app/app/src/main/assets/capture.js?raw';
import settingsGradleKts from '../../android-app/settings.gradle.kts?raw';
import rootBuildGradleKts from '../../android-app/build.gradle.kts?raw';
import appBuildGradleKts from '../../android-app/app/build.gradle.kts?raw';
import gradleProperties from '../../android-app/gradle.properties?raw';
import icLauncherForegroundXml from '../../android-app/app/src/main/res/drawable/ic_launcher_foreground.xml?raw';
import icLauncherMipmapXml from '../../android-app/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml?raw';
import proguardRulesPro from '../../android-app/app/proguard-rules.pro?raw';
import termuxBuildSh from '../../android-app/termux-build.sh?raw';

export interface AndroidSourceFile {
  id: string;
  fileName: string;
  relativePath: string;
  language: 'kotlin' | 'xml' | 'javascript';
  summary: string;
  content: string;
}

export const ANDROID_FILES: AndroidSourceFile[] = [
  {
    id: 'main-activity',
    fileName: 'MainActivity.kt',
    relativePath: 'app/src/main/java/com/tatkal/auto/MainActivity.kt',
    language: 'kotlin',
    summary: 'Dark Obsidian UI, 8AM/10AM/11AM auto-refresh engine, native train picker, live IST WebView, and Save-from-Website capture.',
    content: mainActivityKt,
  },
  {
    id: 'form-profile-manager',
    fileName: 'FormProfileManager.kt',
    relativePath: 'app/src/main/java/com/tatkal/auto/FormProfileManager.kt',
    language: 'kotlin',
    summary: 'AES-256 encrypted multi-form booking profiles with Passenger+Child rows, timing triggers, and website field merge.',
    content: formProfileManagerKt,
  },
  {
    id: 'selector-manager',
    fileName: 'SelectorManager.kt',
    relativePath: 'app/src/main/java/com/tatkal/auto/SelectorManager.kt',
    language: 'kotlin',
    summary: 'SharedPreferences persistence, default fallback selectors, and non-destructive multi-page JSON merge.',
    content: selectorManagerKt,
  },
  {
    id: 'webapp-bridge',
    fileName: 'WebAppBridge.kt',
    relativePath: 'app/src/main/java/com/tatkal/auto/WebAppBridge.kt',
    language: 'kotlin',
    summary: 'Exposes window.AndroidBridge.onSelectorsScanned() & onFormCaptured() with UI-thread Toast notifications.',
    content: webAppBridgeKt,
  },
  {
    id: 'crypto-manager',
    fileName: 'CryptoManager.kt',
    relativePath: 'app/src/main/java/com/tatkal/auto/CryptoManager.kt',
    language: 'kotlin',
    summary: 'Android Keystore AES-256-GCM encryption and salted SHA-256 PIN verification for Form Lock.',
    content: cryptoManagerKt,
  },
  {
    id: 'accessibility-service',
    fileName: 'TatkalAccessibilityService.kt',
    relativePath: 'app/src/main/java/com/tatkal/auto/TatkalAccessibilityService.kt',
    language: 'kotlin',
    summary: 'Accessibility Service automating form filling inside official IRCTC Rail Connect (cris.org.in.prs.ima).',
    content: tatkalAccessibilityServiceKt,
  },
  {
    id: 'scanner-js',
    fileName: 'scanner.js',
    relativePath: 'app/src/main/assets/scanner.js',
    language: 'javascript',
    summary: '5-tier heuristic Angular/PrimeNG DOM scanner filtering auto-generated IDs across p-autocomplete/p-dropdown/p-calendar.',
    content: scannerJs,
  },
  {
    id: 'autofill-js',
    fileName: 'autofill.js',
    relativePath: 'app/src/main/assets/autofill.js',
    language: 'javascript',
    summary: 'Dynamic auto-fill with multi-passenger + child expansion, loginManually guard, DD/MM/YYYY date formatting, and timed availability trigger.',
    content: autofillJs,
  },
  {
    id: 'capture-js',
    fileName: 'capture.js',
    relativePath: 'app/src/main/assets/capture.js',
    language: 'javascript',
    summary: 'Reads live inputs typed on IRCTC website back into active encrypted form via AndroidBridge.onFormCaptured.',
    content: captureJs,
  },
  {
    id: 'activity-main-xml',
    fileName: 'activity_main.xml',
    relativePath: 'app/src/main/res/layout/activity_main.xml',
    language: 'xml',
    summary: 'Dark obsidian 3-tab cockpit (WEBSITE, RAILCONNECT, BETA WEB), sticky Book Now bar, Train Picker overlay, and live IST WebView overlay.',
    content: activityMainXml,
  },
  {
    id: 'item-passenger-row',
    fileName: 'item_passenger_row.xml',
    relativePath: 'app/src/main/res/layout/item_passenger_row.xml',
    language: 'xml',
    summary: 'Dark passenger card with Opt Berth, Gender, Berth Preference, Meal, Concession, Bed Roll, and Nationality.',
    content: itemPassengerRowXml,
  },
  {
    id: 'item-child-row',
    fileName: 'item_child_row.xml',
    relativePath: 'app/src/main/res/layout/item_child_row.xml',
    language: 'xml',
    summary: 'Dark child passenger card (Name, Age, Gender).',
    content: itemChildRowXml,
  },
  {
    id: 'item-train-card',
    fileName: 'item_train_card.xml',
    relativePath: 'app/src/main/res/layout/item_train_card.xml',
    language: 'xml',
    summary: 'Native train search result card with running days, timings, and tappable class fare badges.',
    content: itemTrainCardXml,
  },
  {
    id: 'spinner-item-dark',
    fileName: 'spinner_item_dark_theme.xml',
    relativePath: 'app/src/main/res/layout/spinner_item_dark_theme.xml',
    language: 'xml',
    summary: 'High-contrast spinner display item for dark theme inputs.',
    content: spinnerItemDarkThemeXml,
  },
  {
    id: 'spinner-dropdown-dark',
    fileName: 'spinner_dropdown_dark.xml',
    relativePath: 'app/src/main/res/layout/spinner_dropdown_dark.xml',
    language: 'xml',
    summary: 'Dark dropdown list row for class, quota, and form selectors.',
    content: spinnerDropdownDarkXml,
  },
  {
    id: 'bg-dark-card',
    fileName: 'drawable/bg_dark_card.xml',
    relativePath: 'app/src/main/res/drawable/bg_dark_card.xml',
    language: 'xml',
    summary: 'Dark obsidian card container with violet hairline border.',
    content: bgDarkCardXml,
  },
  {
    id: 'bg-dark-input',
    fileName: 'drawable/bg_dark_input.xml',
    relativePath: 'app/src/main/res/drawable/bg_dark_input.xml',
    language: 'xml',
    summary: 'Rounded dark input background.',
    content: bgDarkInputXml,
  },
  {
    id: 'bg-violet-button',
    fileName: 'drawable/bg_violet_button.xml',
    relativePath: 'app/src/main/res/drawable/bg_violet_button.xml',
    language: 'xml',
    summary: 'Primary violet gradient Book Now CTA background.',
    content: bgVioletButtonXml,
  },
  {
    id: 'bg-train-class-box',
    fileName: 'drawable/bg_train_class_box.xml',
    relativePath: 'app/src/main/res/drawable/bg_train_class_box.xml',
    language: 'xml',
    summary: 'Train class fare box border styling.',
    content: bgTrainClassBoxXml,
  },
  {
    id: 'ic-eye',
    fileName: 'drawable/ic_eye.xml',
    relativePath: 'app/src/main/res/drawable/ic_eye.xml',
    language: 'xml',
    summary: 'Toolbar inspector icon.',
    content: icEyeXml,
  },
  {
    id: 'ic-save',
    fileName: 'drawable/ic_save.xml',
    relativePath: 'app/src/main/res/drawable/ic_save.xml',
    language: 'xml',
    summary: 'Toolbar save form icon.',
    content: icSaveXml,
  },
  {
    id: 'ic-lock',
    fileName: 'drawable/ic_lock.xml',
    relativePath: 'app/src/main/res/drawable/ic_lock.xml',
    language: 'xml',
    summary: 'Toolbar PIN lock icon.',
    content: icLockXml,
  },
  {
    id: 'ic-swap-vert',
    fileName: 'drawable/ic_swap_vert.xml',
    relativePath: 'app/src/main/res/drawable/ic_swap_vert.xml',
    language: 'xml',
    summary: 'Station swap icon.',
    content: icSwapVertXml,
  },
  {
    id: 'ic-search',
    fileName: 'drawable/ic_search.xml',
    relativePath: 'app/src/main/res/drawable/ic_search.xml',
    language: 'xml',
    summary: 'Train search button icon.',
    content: icSearchXml,
  },
  {
    id: 'ic-calendar',
    fileName: 'drawable/ic_calendar.xml',
    relativePath: 'app/src/main/res/drawable/ic_calendar.xml',
    language: 'xml',
    summary: 'Journey date picker icon.',
    content: icCalendarXml,
  },
  {
    id: 'ic-back',
    fileName: 'drawable/ic_back.xml',
    relativePath: 'app/src/main/res/drawable/ic_back.xml',
    language: 'xml',
    summary: 'Overlay back arrow icon.',
    content: icBackXml,
  },
  {
    id: 'ic-more-vert',
    fileName: 'drawable/ic_more_vert.xml',
    relativePath: 'app/src/main/res/drawable/ic_more_vert.xml',
    language: 'xml',
    summary: 'WebView overflow menu icon.',
    content: icMoreVertXml,
  },
  {
    id: 'accessibility-config-xml',
    fileName: 'accessibility_service_config.xml',
    relativePath: 'app/src/main/res/xml/accessibility_service_config.xml',
    language: 'xml',
    summary: 'Accessibility service configuration targeting IRCTC Rail Connect package.',
    content: accessibilityServiceXml,
  },
  {
    id: 'android-manifest',
    fileName: 'AndroidManifest.xml',
    relativePath: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    summary: 'Declares MainActivity (Dark Theme), TatkalAccessibilityService binding, and network permissions.',
    content: androidManifestXml,
  },
  {
    id: 'strings-en',
    fileName: 'values/strings.xml',
    relativePath: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    summary: 'English localization strings.',
    content: stringsEnXml,
  },
  {
    id: 'strings-hi',
    fileName: 'values-hi/strings.xml',
    relativePath: 'app/src/main/res/values-hi/strings.xml',
    language: 'xml',
    summary: 'Hindi (हिन्दी) localization strings.',
    content: stringsHiXml,
  },
  {
    id: 'strings-gu',
    fileName: 'values-gu/strings.xml',
    relativePath: 'app/src/main/res/values-gu/strings.xml',
    language: 'xml',
    summary: 'Gujarati (ગુજરાતી) localization strings.',
    content: stringsGuXml,
  },
  {
    id: 'strings-mr',
    fileName: 'values-mr/strings.xml',
    relativePath: 'app/src/main/res/values-mr/strings.xml',
    language: 'xml',
    summary: 'Marathi (मराठी) localization strings.',
    content: stringsMrXml,
  },
  {
    id: 'strings-bn',
    fileName: 'values-bn/strings.xml',
    relativePath: 'app/src/main/res/values-bn/strings.xml',
    language: 'xml',
    summary: 'Bengali (বাংলা) localization strings.',
    content: stringsBnXml,
  },
  {
    id: 'app-build-gradle',
    fileName: 'app/build.gradle.kts',
    relativePath: 'app/build.gradle.kts',
    language: 'kotlin',
    summary: 'Module Gradle build script (Min SDK 26, Target SDK 34, Material 3, AppCompat).',
    content: appBuildGradleKts,
  },
  {
    id: 'root-build-gradle',
    fileName: 'build.gradle.kts',
    relativePath: 'build.gradle.kts',
    language: 'kotlin',
    summary: 'Top-level Gradle plugin configuration.',
    content: rootBuildGradleKts,
  },
  {
    id: 'settings-gradle',
    fileName: 'settings.gradle.kts',
    relativePath: 'settings.gradle.kts',
    language: 'kotlin',
    summary: 'Gradle project settings defining the :app module.',
    content: settingsGradleKts,
  },
  {
    id: 'gradle-properties',
    fileName: 'gradle.properties',
    relativePath: 'gradle.properties',
    language: 'xml',
    summary: 'AndroidX and Gradle JVM configuration.',
    content: gradleProperties,
  },
  {
    id: 'proguard-rules',
    fileName: 'app/proguard-rules.pro',
    relativePath: 'app/proguard-rules.pro',
    language: 'xml',
    summary: 'Keeps @JavascriptInterface methods on WebAppBridge during R8 minification.',
    content: proguardRulesPro,
  },
  {
    id: 'ic-launcher-mipmap',
    fileName: 'mipmap-anydpi-v26/ic_launcher.xml',
    relativePath: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    language: 'xml',
    summary: 'Adaptive launcher icon definition.',
    content: icLauncherMipmapXml,
  },
  {
    id: 'ic-launcher-fg',
    fileName: 'drawable/ic_launcher_foreground.xml',
    relativePath: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    language: 'xml',
    summary: 'Vector foreground icon drawable.',
    content: icLauncherForegroundXml,
  },
  {
    id: 'termux-build-sh',
    fileName: 'termux-build.sh',
    relativePath: 'termux-build.sh',
    language: 'javascript',
    summary: 'One-click Termux script installing OpenJDK 17, API 34 SDK, ARM64 aapt2 override, keystore, and signed release APK.',
    content: termuxBuildSh,
  },
];

export const DEFAULT_SELECTORS: Record<string, string> = {
  login_user: '[formcontrolname="userid"]',
  login_pass: '[formcontrolname="password"]',
  login_captcha: '[formcontrolname="captcha"]',
  login_submit: 'button[type="submit"]',
  security_ans: '[formcontrolname="securityAnswer"]',
  src_station: '[formcontrolname="origin"]',
  dst_station: '[formcontrolname="destination"]',
  journey_date: '[formcontrolname="jDate"]',
  train_no: '[formcontrolname="trainNumber"]',
  boarding_station: '[formcontrolname="boardingStation"]',
  quota_select: '[formcontrolname="journeyQuota"]',
  class_select: '[formcontrolname="journeyClass"]',
  search_trains_btn: 'button[type="submit"]',
  psgn_name: '[formcontrolname="passengerName"]',
  psgn_age: '[formcontrolname="passengerAge"]',
  psgn_gender: '[formcontrolname="passengerGender"]',
  psgn_berth: '[formcontrolname="passengerBerthChoice"]',
  psgn_meal: '[formcontrolname="passengerFoodChoice"]',
  psgn_nationality: '[formcontrolname="passengerNationality"]',
  add_psgn_btn: 'button[aria-label="Add Passenger"]',
  child_name: '[formcontrolname="infantName"]',
  child_age: '[formcontrolname="infantAge"]',
  child_gender: '[formcontrolname="infantGender"]',
  add_child_btn: 'button[aria-label="Add Infant"]',
  auto_upgrade_chk: '[formcontrolname="autoUpgradation"]',
  confirm_berth_chk: '[formcontrolname="bookOnlyIfConfirm"]',
  gst_number: '[formcontrolname="gstNumber"]',
  payment_method: '[formcontrolname="paymentMethod"]',
  upi_vpa: '[formcontrolname="upiId"]',
  pay_btn: 'button[aria-label="Pay"]',
};

export interface PassengerConfig {
  name: string;
  age: number;
  optBerth?: boolean;
  gender: string;
  berth: string;
  meal: string;
  concession?: string;
  bedRoll?: boolean;
  nationality?: string;
}

export interface ChildConfig {
  name: string;
  age: number;
  gender: string;
}

export type AvailabilityMode = 'AT_8AM' | 'AT_10AM' | 'AT_11AM' | 'ON_LOAD' | 'MANUAL';

export interface BookingFormProfile {
  id: string;
  formName: string;
  username: string;
  password: string;
  loginManually?: boolean;
  securityAnswer: string;
  trainNumber: string;
  srcStation: string;
  dstStation: string;
  boardingStation?: string;
  journeyDate: string;
  quota: string;
  travelClass: string;
  availabilityMode?: AvailabilityMode;
  autoRefreshSecond?: string;
  autoUpgrade: boolean;
  bookOnlyConfirm: boolean;
  gstin: string;
  paymentMode: string;
  upiApp: string;
  upiVpa: string;
  walletPin?: string;
  passengers: PassengerConfig[];
  children?: ChildConfig[];
}

export type UserConfig = BookingFormProfile;

export const DEFAULT_PROFILES: BookingFormProfile[] = [
  {
    id: 'profile_default',
    formName: 'GWL -> MRA (Tatkal 3A)',
    username: 'traveler_demo',
    password: 'StrongPassword123',
    loginManually: false,
    securityAnswer: 'Gwalior',
    trainNumber: '12155',
    srcStation: 'GWALIOR JN. - GWL',
    dstStation: 'MORENA - MRA',
    boardingStation: '',
    journeyDate: '2026-12-20',
    quota: 'TQ',
    travelClass: '3A',
    availabilityMode: 'AT_10AM',
    autoRefreshSecond: '59:57',
    autoUpgrade: true,
    bookOnlyConfirm: true,
    gstin: '',
    paymentMode: 'UPI',
    upiApp: 'BHIM_UPI',
    upiVpa: 'traveler@okaxis',
    walletPin: '',
    passengers: [
      {
        name: 'Jitendra Tomar',
        age: 28,
        optBerth: true,
        gender: 'M',
        berth: 'LB',
        meal: 'V',
        concession: 'NO',
        bedRoll: false,
        nationality: 'India',
      },
    ],
    children: [],
  },
  {
    id: 'profile_sleeper_home',
    formName: 'NDLS -> LJN (General 8AM SL)',
    username: 'commuter_demo',
    password: 'RailPass456',
    loginManually: false,
    securityAnswer: 'Delhi',
    trainNumber: '12230',
    srcStation: 'NEW DELHI - NDLS',
    dstStation: 'LUCKNOW NR - LKO',
    boardingStation: '',
    journeyDate: '2026-12-22',
    quota: 'GN',
    travelClass: 'SL',
    availabilityMode: 'AT_8AM',
    autoRefreshSecond: '59:57',
    autoUpgrade: false,
    bookOnlyConfirm: false,
    gstin: '27AAACR5055K1Z7',
    paymentMode: 'UPI',
    upiApp: 'GPAY',
    upiVpa: 'commuter@okicici',
    passengers: [
      {
        name: 'Rohan Verma',
        age: 34,
        optBerth: true,
        gender: 'M',
        berth: 'SL',
        meal: 'D',
        concession: 'NO',
        bedRoll: false,
        nationality: 'India',
      },
    ],
    children: [],
  },
];

export const DEFAULT_USER_CONFIG: BookingFormProfile = DEFAULT_PROFILES[0];

export const LOGICAL_KEY_LABELS: Record<string, { label: string; page: string }> = {
  login_user: { label: 'Login Username', page: 'Login' },
  login_pass: { label: 'Login Password', page: 'Login' },
  login_captcha: { label: 'Captcha Input', page: 'Login' },
  login_submit: { label: 'Sign In Button', page: 'Login' },
  security_ans: { label: 'Security Answer', page: 'Login' },
  src_station: { label: 'Origin Station', page: 'Journey' },
  dst_station: { label: 'Destination Station', page: 'Journey' },
  journey_date: { label: 'Journey Date', page: 'Journey' },
  train_no: { label: 'Train Number', page: 'Journey' },
  boarding_station: { label: 'Boarding Station', page: 'Journey' },
  quota_select: { label: 'Tatkal / Quota', page: 'Journey' },
  class_select: { label: 'Travel Class', page: 'Journey' },
  search_trains_btn: { label: 'Availability / Search Button', page: 'Journey' },
  psgn_name: { label: 'Passenger Name', page: 'Passenger' },
  psgn_age: { label: 'Passenger Age', page: 'Passenger' },
  psgn_gender: { label: 'Passenger Gender', page: 'Passenger' },
  psgn_berth: { label: 'Berth Preference', page: 'Passenger' },
  psgn_meal: { label: 'Meal Choice', page: 'Passenger' },
  psgn_nationality: { label: 'Nationality', page: 'Passenger' },
  add_psgn_btn: { label: 'Add Passenger Button', page: 'Passenger' },
  child_name: { label: 'Child Name', page: 'Passenger' },
  child_age: { label: 'Child Age', page: 'Passenger' },
  child_gender: { label: 'Child Gender', page: 'Passenger' },
  add_child_btn: { label: 'Add Child Button', page: 'Passenger' },
  auto_upgrade_chk: { label: 'Auto Upgradation', page: 'Passenger' },
  confirm_berth_chk: { label: 'Confirm Berth Only', page: 'Passenger' },
  gst_number: { label: 'GSTIN Number', page: 'Passenger' },
  payment_method: { label: 'Payment App / Mode', page: 'Payment' },
  upi_vpa: { label: 'UPI / VPA Input', page: 'Payment' },
  pay_btn: { label: 'Pay Button', page: 'Payment' },
};
