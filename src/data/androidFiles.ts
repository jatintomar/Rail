import selectorManagerKt from '../../android-app/app/src/main/java/com/tatkal/auto/SelectorManager.kt?raw';
import webAppBridgeKt from '../../android-app/app/src/main/java/com/tatkal/auto/WebAppBridge.kt?raw';
import cryptoManagerKt from '../../android-app/app/src/main/java/com/tatkal/auto/CryptoManager.kt?raw';
import formProfileManagerKt from '../../android-app/app/src/main/java/com/tatkal/auto/FormProfileManager.kt?raw';
import tatkalAccessibilityServiceKt from '../../android-app/app/src/main/java/com/tatkal/auto/TatkalAccessibilityService.kt?raw';
import mainActivityKt from '../../android-app/app/src/main/java/com/tatkal/auto/MainActivity.kt?raw';
import activityMainXml from '../../android-app/app/src/main/res/layout/activity_main.xml?raw';
import accessibilityServiceXml from '../../android-app/app/src/main/res/xml/accessibility_service_config.xml?raw';
import androidManifestXml from '../../android-app/app/src/main/AndroidManifest.xml?raw';
import stringsEnXml from '../../android-app/app/src/main/res/values/strings.xml?raw';
import stringsHiXml from '../../android-app/app/src/main/res/values-hi/strings.xml?raw';
import stringsGuXml from '../../android-app/app/src/main/res/values-gu/strings.xml?raw';
import stringsMrXml from '../../android-app/app/src/main/res/values-mr/strings.xml?raw';
import stringsBnXml from '../../android-app/app/src/main/res/values-bn/strings.xml?raw';
import scannerJs from '../../android-app/app/src/main/assets/scanner.js?raw';
import autofillJs from '../../android-app/app/src/main/assets/autofill.js?raw';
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
    id: 'selector-manager',
    fileName: 'SelectorManager.kt',
    relativePath: 'app/src/main/java/com/tatkal/auto/SelectorManager.kt',
    language: 'kotlin',
    summary: 'SharedPreferences persistence, default fallback selectors, and non-destructive multi-page JSON merge.',
    content: selectorManagerKt,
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
    id: 'form-profile-manager',
    fileName: 'FormProfileManager.kt',
    relativePath: 'app/src/main/java/com/tatkal/auto/FormProfileManager.kt',
    language: 'kotlin',
    summary: 'Encrypted multi-form booking profiles (Quota, Class, Train, GST, UPI, Meals) and PIN lock state.',
    content: formProfileManagerKt,
  },
  {
    id: 'webapp-bridge',
    fileName: 'WebAppBridge.kt',
    relativePath: 'app/src/main/java/com/tatkal/auto/WebAppBridge.kt',
    language: 'kotlin',
    summary: 'Exposes window.AndroidBridge.onSelectorsScanned() and dispatches UI-thread Toast confirmations.',
    content: webAppBridgeKt,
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
    summary: '5-tier heuristic Angular DOM scanner filtering auto-generated IDs and mapping 21 logical keys.',
    content: scannerJs,
  },
  {
    id: 'autofill-js',
    fileName: 'autofill.js',
    relativePath: 'app/src/main/assets/autofill.js',
    language: 'javascript',
    summary: 'Stateless auto-fill reading savedSelectorsJson dynamically with multi-passenger row expansion.',
    content: autofillJs,
  },
  {
    id: 'main-activity',
    fileName: 'MainActivity.kt',
    relativePath: 'app/src/main/java/com/tatkal/auto/MainActivity.kt',
    language: 'kotlin',
    summary: 'Hosts WebView, Encrypted Saved Forms, PIN Lock, IST Tatkal countdown, Rail Tools, and 5-language locales.',
    content: mainActivityKt,
  },
  {
    id: 'activity-main-xml',
    fileName: 'activity_main.xml',
    relativePath: 'app/src/main/res/layout/activity_main.xml',
    language: 'xml',
    summary: 'MaterialToolbar with Auto-Scan & View Selectors, 3-tab layout, Form Lock gate, and Rail Tools.',
    content: activityMainXml,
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
    summary: 'Declares MainActivity, TatkalAccessibilityService binding, and network permissions.',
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
  quota_select: '[formcontrolname="journeyQuota"]',
  class_select: '[formcontrolname="journeyClass"]',
  psgn_name: '[formcontrolname="passengerName"]',
  psgn_age: '[formcontrolname="passengerAge"]',
  psgn_gender: '[formcontrolname="passengerGender"]',
  psgn_berth: '[formcontrolname="passengerBerthChoice"]',
  psgn_meal: '[formcontrolname="passengerFoodChoice"]',
  add_psgn_btn: 'button[aria-label="Add Passenger"]',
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
  gender: string;
  berth: string;
  meal: string;
}

export interface BookingFormProfile {
  id: string;
  formName: string;
  username: string;
  password: string;
  securityAnswer: string;
  trainNumber: string;
  srcStation: string;
  dstStation: string;
  journeyDate: string;
  quota: string;
  travelClass: string;
  autoUpgrade: boolean;
  bookOnlyConfirm: boolean;
  gstin: string;
  paymentMode: string;
  upiApp: string;
  upiVpa: string;
  passengers: PassengerConfig[];
}

export type UserConfig = BookingFormProfile;

export const DEFAULT_PROFILES: BookingFormProfile[] = [
  {
    id: 'profile_default',
    formName: 'Delhi -> Mumbai (Tatkal 3A)',
    username: 'traveler_demo',
    password: 'StrongPassword123',
    securityAnswer: 'Delhi',
    trainNumber: '12952',
    srcStation: 'NDLS - NEW DELHI',
    dstStation: 'MMCT - MUMBAI CENTRAL',
    journeyDate: '2026-12-20',
    quota: 'TQ',
    travelClass: '3A',
    autoUpgrade: true,
    bookOnlyConfirm: true,
    gstin: '',
    paymentMode: 'UPI',
    upiApp: 'BHIM_UPI',
    upiVpa: 'traveler@okaxis',
    passengers: [
      {
        name: 'Aarav Sharma',
        age: 29,
        gender: 'M',
        berth: 'LB',
        meal: 'V',
      },
      {
        name: 'Meera Sharma',
        age: 27,
        gender: 'F',
        berth: 'UB',
        meal: 'V',
      },
    ],
  },
  {
    id: 'profile_sleeper_home',
    formName: 'Pune -> Lucknow (Premium Tatkal SL)',
    username: 'pune_commuter',
    password: 'RailPass456',
    securityAnswer: 'Pune',
    trainNumber: '12103',
    srcStation: 'PUNE - PUNE JN',
    dstStation: 'LJN - LUCKNOW NE',
    journeyDate: '2026-12-22',
    quota: 'PT',
    travelClass: 'SL',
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
        gender: 'M',
        berth: 'SL',
        meal: 'D',
      },
    ],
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
  quota_select: { label: 'Tatkal / Quota', page: 'Journey' },
  class_select: { label: 'Travel Class', page: 'Journey' },
  psgn_name: { label: 'Passenger Name', page: 'Passenger' },
  psgn_age: { label: 'Passenger Age', page: 'Passenger' },
  psgn_gender: { label: 'Passenger Gender', page: 'Passenger' },
  psgn_berth: { label: 'Berth Preference', page: 'Passenger' },
  psgn_meal: { label: 'Meal Choice', page: 'Passenger' },
  add_psgn_btn: { label: 'Add Passenger Button', page: 'Passenger' },
  auto_upgrade_chk: { label: 'Auto Upgradation', page: 'Passenger' },
  confirm_berth_chk: { label: 'Confirm Berth Only', page: 'Passenger' },
  gst_number: { label: 'GSTIN Number', page: 'Passenger' },
  payment_method: { label: 'Payment App / Mode', page: 'Payment' },
  upi_vpa: { label: 'UPI / VPA Input', page: 'Payment' },
  pay_btn: { label: 'Pay Button', page: 'Payment' },
};
