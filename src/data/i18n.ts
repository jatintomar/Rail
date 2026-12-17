export type AppLocale = 'en' | 'hi' | 'gu' | 'mr' | 'bn';

export interface LocaleBundle {
  code: AppLocale;
  nativeName: string;
  appTitle: string;
  navSimulator: string;
  navForms: string;
  navTools: string;
  navCode: string;
  autoScan: string;
  viewSelectors: string;
  saveFromWeb: string;
  bookNow: string;
  tabWebsite: string;
  tabRailConnect: string;
  tabBetaWeb: string;
  tabWebView: string;
  tabForms: string;
  tabTools: string;
}

export const LOCALE_BUNDLES: Record<AppLocale, LocaleBundle> = {
  en: {
    code: 'en',
    nativeName: 'English',
    appTitle: 'TatkalAuto',
    navSimulator: 'Simulator',
    navForms: 'Saved Forms',
    navTools: 'Rail Tools',
    navCode: 'Code Studio',
    autoScan: 'Auto-Scan',
    viewSelectors: 'View Selectors',
    saveFromWeb: 'Save from Website',
    bookNow: 'Book Now',
    tabWebsite: 'IRCTC BETA',
    tabRailConnect: 'RAILCONNECT',
    tabBetaWeb: 'BETA TOOLS',
    tabWebView: 'WebView',
    tabForms: 'Saved Forms',
    tabTools: 'Rail Tools',
  },
  hi: {
    code: 'hi',
    nativeName: 'हिन्दी',
    appTitle: 'तत्कालऑटो',
    navSimulator: 'सिम्युलेटर',
    navForms: 'सहेजे फ़ॉर्म',
    navTools: 'रेल टूल्स',
    navCode: 'कोड स्टूडियो',
    autoScan: 'ऑटो-स्कैन',
    viewSelectors: 'सेलेक्टर्स देखें',
    saveFromWeb: 'वेबसाइट से सहेजें',
    bookNow: 'अभी बुक करें',
    tabWebsite: 'IRCTC बीटा',
    tabRailConnect: 'रेल कनेक्ट',
    tabBetaWeb: 'बीटा टूल्स',
    tabWebView: 'वेबव्यू',
    tabForms: 'सहेजे फ़ॉर्म',
    tabTools: 'रेल टूल्स',
  },
  gu: {
    code: 'gu',
    nativeName: 'ગુજરાતી',
    appTitle: 'તત્કાલઓટો',
    navSimulator: 'સિમ્યુલેટર',
    navForms: 'સાચવેલા ફોર્મ',
    navTools: 'રેલ ટૂલ્સ',
    navCode: 'કોડ સ્ટુડિયો',
    autoScan: 'ઓટો-સ્કેન',
    viewSelectors: 'સિલેક્ટર્સ જુઓ',
    saveFromWeb: 'વેબસાઇટથી સાચવો',
    bookNow: 'હમણાં બુક કરો',
    tabWebsite: 'IRCTC બીટા',
    tabRailConnect: 'રેલ કનેક્ટ',
    tabBetaWeb: 'બીટા ટૂલ્સ',
    tabWebView: 'વેબવ્યૂ',
    tabForms: 'સાચવેલા ફોર્મ',
    tabTools: 'રેલ ટૂલ્સ',
  },
  mr: {
    code: 'mr',
    nativeName: 'मराठी',
    appTitle: 'तत्काळऑटो',
    navSimulator: 'सिम्युलेटर',
    navForms: 'जतन फॉर्म',
    navTools: 'रेल्वे टूल्स',
    navCode: 'कोड स्टुडिओ',
    autoScan: 'ऑटो-स्कॅन',
    viewSelectors: 'सिलेक्टर्स पहा',
    saveFromWeb: 'वेबसाइटवरून जतन करा',
    bookNow: 'आत्ता बुक करा',
    tabWebsite: 'IRCTC बीटा',
    tabRailConnect: 'रेल कनेक्ट',
    tabBetaWeb: 'बीटा टूल्स',
    tabWebView: 'वेबव्ह्यू',
    tabForms: 'जतन फॉर्म',
    tabTools: 'रेल्वे टूल्स',
  },
  bn: {
    code: 'bn',
    nativeName: 'বাংলা',
    appTitle: 'তৎকালঅটো',
    navSimulator: 'সিমুলেটর',
    navForms: 'সংরক্ষিত ফর্ম',
    navTools: 'রেল টুলস',
    navCode: 'কোড স্টুডিও',
    autoScan: 'অটো-স্ক্যান',
    viewSelectors: 'সিলেক্টর দেখুন',
    saveFromWeb: 'ওয়েবসাইট থেকে সেভ',
    bookNow: 'বুক করুন',
    tabWebsite: 'IRCTC বিটা',
    tabRailConnect: 'রেলকানেক্ট',
    tabBetaWeb: 'বিটা টুলস',
    tabWebView: 'ওয়েবভিউ',
    tabForms: 'সংরক্ষিত ফর্ম',
    tabTools: 'রেল টুলস',
  },
};
