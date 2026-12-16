import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const WORKER_BASE = "https://siyaj-api-proxy.ahmdalkylany669.workers.dev";
const firebaseConfig = {
  apiKey: "AIzaSyC1IqHim31u1HOiJU3iIz2Gezi9PhA9930",
  authDomain: "siyaj-87868.firebaseapp.com",
  projectId: "siyaj-87868",
  storageBucket: "siyaj-87868.firebasestorage.app",
  messagingSenderId: "128027917065",
  appId: "1:128027917065:web:800effce7cb3963236b1d8",
  measurementId: "G-7J2V6D5NK2"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

let lang = localStorage.getItem("siyaj_lang") || "en";
let currentUser = null;
let isOwner = false;
let ownerLabMode = false;
let isRegister = false;
let activeGalleryCat = "all";
let activeAiMode = "general";
let chatStarted = false;
let versionData = null;

const I18N = {
  ar: {
    brandName: "سياج | Siyaj", navPipeline: "آلية العمل و SOC", navAcademy: "الأكاديمية", navContact: "تواصل معنا", drNav: "التنقل السريع", contactKicker: "الدعم الرسمي ومكتب الأمن", contactTitle: "تواصل مع فريق سياج", contactSub: "للدعم الفني، الإبلاغ الأمني المسؤول، مقترحات الأكاديمية، أو الشراكات المؤسسية.", navFeatures: "المميزات", navGallery: "معرض الصور", navVideos: "فيديوهات الشرح", navDownload: "التحميل والتحقق",
    navLogin: "تسجيل الدخول", heroTitle1: "منظومة سياج للأمن السيبراني", heroTitle2: "والعمليات الأمنية الشاملة (SOC)",
    heroDesc: "درع ملفات لحظي، حارس شامل للمتصفحات، نفق WireGuard VPN ودرع DNS، غرفة عزل سحابية مدعومة بـ urlscan.io، كاشف هوية الأرقام، ومساعد ذكاء اصطناعي عبر أندرويد والويب ومع خطة توسّع لويندوز.",
    ctaDownload: "التحميل من Google Play", ctaPortal: "بوابة الويب (Web Portal)", ctaAi: "تحدث مع سياج AI",
    stat1: "دروع حماية نشطة", stat2: "إصدار خفيف وموقّع", stat3: "رصد فوري بالخلفية",
    radarTitle: "حالة دروع سياج الحية", radarStatus: "محمي 100%",
    sh1: "درع الملفات اللحظي + EICAR", sh1s: "فحص Magic-Bytes و ZIP وحذف فوري",
    sh2: "حارس المتصفحات الشامل", sh2s: "حظر روابط التصيد و WormGPT في كل المتصفحات",
    sh3: "نفق WireGuard VPN ودرع DNS", sh3s: "اتصال مشفّر + تصفية DNS عبر Cloudflare و Quad9",
    sh4: "غرفة العزل السحابية و urlscan.io", sh4s: "فحص الروابط دون فتحها وكشف التحويلات وشهادات TLS",
    sh5: "محرك سياج الذكي (AI)", sh5s: "تحليل تهديدات، برمجة، وأسئلة سريعة",
    pipeKicker: "INPUT -> ENGINE -> OUTPUT & CSI", pipeTitle: "كيف يحوّل سياج أي تهديد إلى قرار آمن؟",
    pipeSub: "دورة تحليل متكاملة تبدأ من لحظة وصول الملف أو الرابط أو المكالمة وحتى التوثيق والاحتواء الفوري.",
    p1t: "المدخلات الحقيقية (Input)", p1d: "ملف نزل في Download، رابط فُتح في أي متصفح، رسالة إشعار مشبوهة، رقم هاتف أو خط ساخن، أو بريد إلكتروني مشبوه.",
    p2t: "محرك التحليل والدرع (Engine)", p2d: "فحص البصمة الحقيقية للملفات (Magic-Bytes & EICAR)، تصفية DNS VPN، فحص النطاقات عبر VirusTotal و Siyaj-ML، واسترجاع بيانات الشبكة ISP/ASN.",
    p3t: "المخرجات والاحتواء (Output)", p3d: "حذف فوري للتهديد، شاشة حظر حمراء مع الرجوع الآمن، كشف هوية المتصل، أو خطوات استجابة وتقرير CSI مفصل.",
    csiTitle: "مسار التحقيق الرقمي والاستجابة للحوادث (CSI / Personal SOC)",
    csiDesc: "يجمع سياج الأدلة الرقمية تلقائياً من سجل حوادث الـ SOC وتقارير غرفة العزل السحابية (التحويلات المخفية، شهادات TLS، وبصمات الملفات) لتمريرها للتحليل وتصدير تقرير أمني واضح.",
    csiBtn: "اسأل البوت عن تحقيق CSI", featKicker: "COMPLETE SECURITY ARCHITECTURE", featTitle: "كل مميزات التطبيق وكيف تعمل بالتفصيل",
    featSub: "كل أداة داخل سياج مصممة بآلية عمل شفافة تجمع بين الفحص المحلي السريع والاستخبارات السحابية المؤمّنة.",
    galKicker: "APP INTERFACE GALLERY", galTitle: "معرض صور تطبيق سياج", galSub: "تصفح شاشات التطبيق الفعلية حسب كل قسم واضغط على أي لقطة للمعاينة بالحجم الكامل.",
    vidKicker: "AI EDUCATIONAL VIDEO HUB", vidTitle: "فيديوهات الشرح والريلز التعليمية", vidSub: "شروحات مرئية قصيرة لآلية عمل الدروع وسيناريوهات Input / Output، مرتبطة مباشرة بالتطبيق والموقع.",
    dlKicker: "OFFICIAL GOOGLE PLAY RELEASE", dlBtn: "التحميل من Google Play", dlGithub: "مجموعة المختبرين (Google Group)",
    shaTitle: "بصمة التحقق الرقمية (SHA-256)", copySha: "نسخ بصمة SHA-256", copiedSha: "تم نسخ البصمة بنجاح!",
    shaNote: "تحقق من تطابق البصمة بعد التحميل لضمان سلامة الملف وعدم تعديله.",
    footPortal: "بوابة الويب", footPrivacy: "سياسة الخصوصية", drawerTitle: "الحساب والإعدادات",
    drAccount: "الملف الشخصي والحساب", drOwner: "صلاحيات المالك (Owner)", drOwnerBadge: "حالة التحقق السحابي", drOwnerLab: "مختبر السكربتات (AI Lab)",
    drPrefs: "تفضيلات الواجهة والإضافات", drLang: "اللغة (عربي / English)", drPortal: "بوابة أدوات الويب المتقدمة", drAiQuick: "المساعد الذكي العائم",
    drLegal: "الخصوصية والإصدار", drVer: "أحدث إصدار", openBtn: "فتح", viewBtn: "عرض",
    authSignIn: "تسجيل الدخول إلى سياج", authSignUp: "إنشاء حساب جديد في سياج", authGoogle: "المتابعة باستخدام Google",
    authOr: "أو بالبريد الإلكتروني وكلمة المرور", authSubmitIn: "دخول", authSubmitUp: "إنشاء حساب",
    authToUp: "ليس لديك حساب؟ إنشاء حساب جديد", authToIn: "لديك حساب بالفعل؟ تسجيل الدخول",
    aiFabLabel: "سياج AI", aiHeadTitle: "مساعد سياج الذكي (AI)", sendBtn: "إرسال", aiPlaceholder: "اكتب سؤالك أو الصق رابطاً هنا..."
  },
  en: {
    brandName: "Siyaj Security", navPipeline: "How It Works & SOC", navAcademy: "Academy", navContact: "Contact", drNav: "Quick Navigation", contactKicker: "OFFICIAL SUPPORT & SECURITY DESK", contactTitle: "Contact the Siyaj Team", contactSub: "For technical support, responsible security disclosures, Academy feedback, or enterprise partnerships.", navFeatures: "Features", navGallery: "Gallery", navVideos: "Videos", navDownload: "Download",
    navLogin: "Sign In", heroTitle1: "Unified SOC & Cross-Platform", heroTitle2: "Cybersecurity Suite",
    heroDesc: "Real-Time File Defender, Universal Browser Guard, Hybrid WireGuard VPN & DNS Firewall, Cloud Safe View Sandbox with urlscan.io, Global Caller ID, and Siyaj AI across Android, Web, and upcoming Desktop platforms.",
    ctaDownload: "Get it on Google Play", ctaPortal: "Open Web Portal", ctaAi: "Chat with Siyaj AI",
    stat1: "Active Security Shields", stat2: "Signed Release Build", stat3: "Real-Time Background Guard",
    radarTitle: "Live Siyaj Shields Status", radarStatus: "100% Protected",
    sh1: "Real-Time File Defender + EICAR", sh1s: "Magic-Bytes, ZIP scan & instant removal",
    sh2: "Universal Browser Guard", sh2s: "Blocks phishing & WormGPT across all browsers",
    sh3: "Siyaj Security VPN", sh3s: "Local DNS Firewall via Cloudflare Security & Quad9",
    sh4: "Cloud Safe View & urlscan.io", sh4s: "Zero-click URL detonation, redirect & TLS analysis",
    sh5: "Siyaj Smart AI Engine", sh5s: "Threat triage, coding & instant guidance",
    pipeKicker: "INPUT -> ENGINE -> OUTPUT & CSI", pipeTitle: "How Siyaj Turns Any Threat Into Safe Action",
    pipeSub: "An end-to-end pipeline from raw file, link, or call input to instant containment and forensic evidence.",
    p1t: "Real-World Inputs", p1d: "Downloaded files, links opened in any browser, suspicious notification URLs, phone numbers/hotlines, or exposed emails.",
    p2t: "Multi-Layer Engine", p2d: "Magic-Bytes & EICAR inspection, DNS VPN filtering, VirusTotal & Siyaj-ML scoring, plus ISP/ASN enrichment.",
    p3t: "Actionable Outputs", p3d: "Instant threat deletion, red block screen with Safe Back, Caller ID identification, or structured CSI triage reports.",
    csiTitle: "Cyber Scene Investigation (CSI / Personal SOC)",
    csiDesc: "Siyaj correlates digital artifacts from SOC alerts, Cloud Safe View sandboxing (redirects, TLS issuers, screenshots), and File Defender logs to investigate incidents and export clean reports.",
    csiBtn: "Ask Bot About CSI", featKicker: "COMPLETE SECURITY ARCHITECTURE", featTitle: "Every Feature & How It Works",
    featSub: "Transparent security engineering combining fast on-device shields with Firebase-authenticated cloud intelligence.",
    galKicker: "APP INTERFACE GALLERY", galTitle: "Siyaj App Screenshots", galSub: "Explore real application screens by category and click any preview to zoom in.",
    vidKicker: "AI EDUCATIONAL VIDEO HUB", vidTitle: "Tutorials & Educational Reels", vidSub: "Short visual explainers showing shields and Input/Output scenarios, linked across web and app.",
    dlKicker: "OFFICIAL GOOGLE PLAY RELEASE", dlBtn: "Get it on Google Play", dlGithub: "Join Testers Group",
    shaTitle: "Digital Integrity Hash (SHA-256)", copySha: "Copy SHA-256 Hash", copiedSha: "Hash Copied!",
    shaNote: "Verify the SHA-256 checksum after download to confirm file authenticity.",
    footPortal: "Web Portal", footPrivacy: "Privacy Policy", drawerTitle: "Account & Settings",
    drAccount: "Profile & Account", drOwner: "Owner Access Controls", drOwnerBadge: "Cloud Verification", drOwnerLab: "Owner Scripting Lab (AI)",
    drPrefs: "Preferences & Add-ons", drLang: "Language (Arabic / English)", drPortal: "Advanced Web Tools Portal", drAiQuick: "Floating AI Assistant",
    drLegal: "Privacy & Version", drVer: "Latest Release", openBtn: "Open", viewBtn: "View",
    authSignIn: "Sign In to Siyaj", authSignUp: "Create Siyaj Account", authGoogle: "Continue with Google",
    authOr: "Or sign in with email & password", authSubmitIn: "Sign In", authSubmitUp: "Create Account",
    authToUp: "No account yet? Create one", authToIn: "Already have an account? Sign In",
    aiFabLabel: "Siyaj AI", aiHeadTitle: "Siyaj AI Assistant", sendBtn: "Send", aiPlaceholder: "Ask anything or paste a link..."
  }
};

const FEATURES = [
  { icon: "&#128737;", ar: ["درع الملفات اللحظي و EICAR", "يراقب مجلدات الجهاز والـ Downloads لحظياً ويكشف التوقيعات الاختبارية والامتدادات المزدوجة وأرشيفات ZIP.", "يفحص البايتات الحقيقية للملف (Magic-Bytes) وتوقيع EICAR فور اكتمال الحفظ ويسمح بالحذف الفوري أو التلقائي."], en: ["Real-Time File Defender", "Monitors storage and Downloads continuously to catch EICAR signatures, spoofed extensions, and risky ZIP archives.", "Inspects real file headers (Magic-Bytes) on write completion and supports instant or auto quarantine/delete."] },
  { icon: "&#127760;", ar: ["حارس المتصفحات الشامل", "يعمل عبر جميع المتصفحات (Chrome، Firefox، Edge، Samsung، Brave وغيرها) لحظر المواقع الخبيثة والتصيد.", "يقرأ شريط العنوان محلياً عبر خدمة إمكانية الوصول ويرفع شاشة حظر حمراء فورية مع زر الرجوع بأمان."], en: ["Universal Browser Guard", "Protects across all browsers (Chrome, Firefox, Edge, Samsung, Brave & more) against phishing and high-risk domains.", "Inspects the active URL bar locally and raises a full block overlay with one-tap Safe Back navigation."] },
  { icon: "&#128274;", ar: ["درع Siyaj Security VPN", "طبقة حماية شبكة محلية مجانية تحجب النطاقات الخبيثة على مستوى النظام بالكامل بدون إبطاء سرعة الإنترنت.", "ينشئ نفق DNS محلي يفلتر النطاقات الخطرة بـ NXDOMAIN ويوجه الاستعلامات عبر Cloudflare Security (1.1.1.2) و Quad9."], en: ["Siyaj Security VPN", "Free local DNS firewall blocking malicious domains system-wide without slowing down normal traffic.", "Routes DNS queries through a local VPN interface with instant NXDOMAIN blocking plus Cloudflare 1.1.1.2 & Quad9."] },
  { icon: "&#128269;", ar: ["غرفة العزل السحابية و urlscan.io", "افحص أي رابط مشبوه داخل بيئة معزولة بالكامل دون كشف عنوان IP الخاص بك أو فتح الصفحة على جهازك.", "يتتبع سلاسل التحويل المخفية، يكشف صفحات التصيد والتحميلات القسرية، ويستخرج لقطة شاشة وبيانات TLS عبر urlscan.io وVirusTotal."], en: ["Cloud Safe View & urlscan.io", "Inspect suspicious URLs inside an isolated cloud sandbox without exposing your IP or loading the target on your device.", "Traces hidden redirect chains, detects phishing/password forms, and fetches live urlscan.io & VirusTotal intelligence."] },
  { icon: "&#128222;", ar: ["كاشف المتصل والخطوط الساخنة", "ابحث بالأرقام العادية، الخطوط الساخنة (مثل 19623)، أو بالاسم مباشرة مع دعم الأرقام العربية.", "يتصل بقاعدة بيانات SQL على Cloudflare D1 مع إمكانية الإبلاغ المجتمعي عن أرقام النصب."], en: ["Caller ID & Directory", "Look up mobile numbers, short hotlines, or search directly by entity name with Arabic/English digit support.", "Powered by Cloudflare D1 SQL directory with community spam reporting and verification tags."] },
  { icon: "&#9993;", ar: ["البريد المؤقت وفحص التسريبات", "تحقق من تسريب بريدك الإلكتروني وأنشئ بريداً مؤقتاً فورياً للتسجيل الآمن في المواقع.", "يفحص قواعد تسريبات البيانات ويدير صناديق بريد مؤقتة مع تبديل تلقائي وحفظ مستمر لمزوّد الخدمة."], en: ["Temp Mail & Breach Check", "Check if your email appeared in known data breaches and generate disposable inboxes in one tap.", "Queries breach intelligence APIs and persists disposable provider tokens with automatic failover."] },
  { icon: "&#10024;", ar: ["\u0645\u0633\u0627\u0639\u062F \u0633\u064A\u0627\u062C \u0627\u0644\u0630\u0643\u064A (Siyaj AI)", "\u0645\u0633\u0627\u0639\u062F \u062A\u0642\u0646\u064A \u0648\u0628\u0631\u0645\u062C\u064A \u0648\u0623\u0645\u0646\u064A \u0645\u062A\u0643\u0627\u0645\u0644 \u064A\u062C\u0627\u0648\u0628 \u0639\u0644\u0649 \u0623\u0633\u0626\u0644\u062A\u0643 \u0648\u064A\u062D\u0644\u0644 \u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u0648\u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0645\u0634\u0628\u0648\u0647\u0629.", "\u064A\u0639\u0645\u0644 \u0639\u0628\u0631 \u0627\u0644\u062A\u062D\u0642\u0642 \u0627\u0644\u0633\u062D\u0627\u0628\u064A \u0628\u062A\u0648\u0643\u0646 Firebase \u0645\u0639 \u0623\u0648\u0636\u0627\u0639 \u062A\u062D\u0644\u064A\u0644 \u0645\u062A\u062E\u0635\u0635\u0629 \u0648\u0623\u0633\u0626\u0644\u0629 \u0633\u0631\u064A\u0639\u0629."], en: ["Siyaj AI Assistant", "Versatile cybersecurity, programming, and technical AI assistant for link/message analysis and instant guidance.", "Authenticates via Firebase ID tokens on Cloudflare Worker with specialized modes and quick prompts."] },
  { icon: "&#128373;", ar: ["كاشف تطبيقات التجسس الخفية (v2.4.0)", "يفحص التطبيقات المثبّتة من خارج المتجر والتطبيقات المخفية بدون أيقونة التي تستغل صلاحيات حساسة.", "يرصد صلاحيات Accessibility وDevice Admin وSMS والميكروفون والموقع ويوفر إزالة فورية للتطبيق المشبوه."], en: ["Anti-Stalkerware & Hidden App Auditor (v2.4.0)", "Scans sideloaded and hidden launcherless apps abusing sensitive background privileges.", "Flags Accessibility, Device Admin, SMS, mic, and location abuse with instant uninstall action."] },
  { icon: "&#128246;", ar: ["رادار Wi-Fi الوهمية وهجمات MITM (v2.4.0)", "ينبّهك عند الاتصال بشبكات عامة مشبوهة أو محاولات اعتراض بيانات الشبكة.", "يفحص تغيّر BSSID/Gateway (Evil Twin)، شهادات User Root CA، صحة شهادة TLS الحية، واختطاف DNS."], en: ["Wi-Fi Evil Twin & MITM Radar (v2.4.0)", "Alerts you on risky public networks and potential man-in-the-middle interception.", "Checks SSID BSSID/Gateway shifts (Evil Twin), user-installed Root CAs, live TLS certificates, and DNS hijacking."] },
  { icon: "&#128272;", ar: ["خزنة المستندات المشفّرة بالبصمة (v2.4.0)", "احفظ صور البطاقة وكلمات المرور وأكواد استرداد 2FA داخل خزنة مشفّرة محلياً بالبصمة.", "تستخدم تشفير AES-256-GCM بمفتاح داخل Android Hardware Keystore لا يغادر الهاتف مع منع تصوير الشاشة."], en: ["Zero-Knowledge Biometric Vault (v2.4.0)", "Store IDs, passwords, and 2FA recovery codes in a locally encrypted biometric vault.", "Uses local AES-256-GCM with Android Hardware Keystore keys that never leave the device plus FLAG_SECURE."] },
  { icon: "&#128736;", ar: ["ترقية مركز SIEM وCyber Kill Chain (v2.4.0)", "تحليل أذكى لتنبيهات الاختراق والاحتيال مع تقليل الإنذارات الكاذبة وتصنيف مراحل الهجوم.", "يستثني المرسلين الرسميين الموثوقين، يُخفي أرقام الكروت والـ OTP تلقائياً، ويحدد خطوة كسر السلسلة."], en: ["Upgraded Personal SIEM & Kill Chain (v2.4.0)", "Smarter account and scam triage with fewer false positives and Kill Chain stage mapping.", "Respects trusted sender IDs, auto-masks card numbers and OTPs, and highlights Break-the-Chain actions."] }
];

const GALLERY = [
  { id: 1, cat: "shields", file: "assets/screenshots/shot-1.png", ar: ["الرئيسية ولوحة الحماية", "نظرة شاملة على حالة الجهاز والدروع النشطة"], en: ["Home Dashboard", "Overview of device posture and active shields"] },
  { id: 2, cat: "shields", file: "assets/screenshots/shot-2.png", ar: ["درع الملفات وفحص EICAR", "رصد الملفات الخطرة وحذفها فورياً من التخزين"], en: ["File Defender & EICAR", "Real-time threat detection and instant file removal"] },
  { id: 3, cat: "shields", file: "assets/screenshots/shot-3.png", ar: ["حارس المتصفحات و Security VPN", "تفعيل درع المتصفحات وفلترة DNS VPN"], en: ["Browser Guard & VPN", "Universal browser protection and DNS VPN firewall"] },
  { id: 4, cat: "links", file: "assets/screenshots/shot-4.png", ar: ["شاشة حظر الروابط الخبيثة", "اعتراض المواقع الخطرة مع خيار الرجوع بأمان"], en: ["Malicious Link Block", "Instant red shield alert with Safe Back option"] },
  { id: 5, cat: "links", file: "assets/screenshots/shot-5.png", ar: ["تحقيق الحوادث ومركز العمليات (SOC)", "تحليل الأدلة الرقمية وتقارير الشبكة في لوحة موحدة"], en: ["SOC Incident Investigation", "Unified telemetry and forensic artifact review"] },
  { id: 6, cat: "ai", file: "assets/screenshots/shot-6.png", ar: ["كاشف المتصل والخطوط الساخنة", "البحث بالرقم أو الخط الساخن أو الاسم مباشرة"], en: ["Caller ID & Hotlines", "Search by phone number, hotline, or name"] },
  { id: 7, cat: "ai", file: "assets/screenshots/shot-7.png", ar: ["مساعد سياج الذكي (AI)", "تحليل التهديدات والأسئلة التقنية والبرمجية"], en: ["Siyaj AI Assistant", "Cybersecurity analysis, coding, and quick chat"] },
  { id: 8, cat: "account", file: "assets/screenshots/shot-8.png", ar: ["\u0627\u0644\u062D\u0633\u0627\u0628\u060C \u0627\u0644\u062E\u0635\u0648\u0635\u064A\u0629 \u0648\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u062F\u0631\u0648\u0639", "\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u062F\u0631\u0648\u0639 \u0627\u0644\u062D\u064A\u0629\u060C \u0627\u0644\u0644\u063A\u0629\u060C \u0648\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u062E\u0635\u0648\u0635\u064A\u0629 \u0648\u0627\u0644\u0623\u0645\u0627\u0646"], en: ["Account, Privacy & Shields", "Manage active shields, language, and privacy controls"] }
];

const VIDEOS = [
  { id: 1, tag: "0:40 | Reel", file: "assets/videos/reel-input-output.mp4", ar: ["ريلز Input -> Output في سياج", "كيف يتحول الملف أو الرابط الخطير إلى إجراء حماية فوري في ثوانٍ."], en: ["Siyaj Input -> Output Reel", "How risky files and links become instant safe actions in seconds."] },
  { id: 2, tag: "1:15 | Demo", file: "assets/videos/demo-file-eicar.mp4", ar: ["تجربة حية: درع الملفات ورصد EICAR", "اختبار فعلي لتنزيل ملف EICAR وحذفه تلقائياً بالدرع اللحظي."], en: ["Live Demo: File Defender & EICAR", "Real-time detection and removal of EICAR test signatures."] },
  { id: 3, tag: "1:05 | Guide", file: "assets/videos/guide-browser-vpn.mp4", ar: ["شرح حارس المتصفحات و Security VPN", "خطوات تفعيل حماية جميع المتصفحات وفلترة DNS VPN بنقرة واحدة."], en: ["Browser Guard & DNS VPN Guide", "Enable universal browser protection and local DNS firewall."] },
  { id: 4, tag: "1:20 | SOC", file: "assets/videos/guide-soc-investigation.mp4", ar: ["تحقيق الحوادث الرقمية وكاشف المتصل", "فحص الروابط المعزول وتوثيق الحوادث الأمنية في سياج."], en: ["SOC Investigation & Caller ID", "Isolated URL inspection and documenting security incidents in Siyaj."] }
];

const $ = (id) => document.getElementById(id);
const t = (k) => (I18N[lang] && I18N[lang][k]) || k;

function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  localStorage.setItem("siyaj_lang", lang);
  $("langBtn").textContent = lang === "ar" ? "EN" : "عربي";
  $("aiInput").placeholder = t("aiPlaceholder");
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (I18N[lang][key]) el.textContent = I18N[lang][key];
  });
  renderFeatures();
  renderGalleryFilters();
  renderGallery();
  renderVideos();
  renderAiControls();
  renderAccountUI();
  renderVersionUI();
}

function renderFeatures() {
  const howLabel = lang === "ar" ? "كيف تعمل: " : "How it works: ";
  $("featuresGrid").innerHTML = FEATURES.map((f) => {
    const d = f[lang];
    return `<article class="feat-card"><div class="feat-icon">${f.icon}</div><h3>${d[0]}</h3><p>${d[1]}</p><div class="how-box"><b>${howLabel}</b>${d[2]}</div></article>`;
  }).join("");
}

function renderGalleryFilters() {
  const cats = lang === "ar"
    ? [["all","الكل"],["shields","الدروع الحية"],["links","الروابط والعزل"],["ai","الأرقام والـ AI"],["account","الحساب والإعدادات"]]
    : [["all","All"],["shields","Live Shields"],["links","Links & Traps"],["ai","Caller ID & AI"],["account","Account"]];
  $("galleryFilters").innerHTML = cats.map(([k, lbl]) => `<button type="button" class="chip ${activeGalleryCat === k ? "active" : ""}" data-cat="${k}">${lbl}</button>`).join("");
  $("galleryFilters").querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => { activeGalleryCat = b.dataset.cat; renderGalleryFilters(); renderGallery(); }));
}

function renderGallery() {
  const items = activeGalleryCat === "all" ? GALLERY : GALLERY.filter((g) => g.cat === activeGalleryCat);
  $("galleryGrid").innerHTML = items.map((g) => {
    const d = g[lang];
    return `<article class="shot-card" data-shot="${g.id}"><div class="shot-media"><img src="${g.file}" alt="${d[0]}" loading="lazy" /><div class="shot-fallback" style="display:none"><span class="mock-badge">Siyaj v2.3.1</span><strong>${d[0]}</strong><span style="font-size:.76rem;color:var(--muted)">${d[1]}</span><code style="font-size:.7rem;color:var(--cyan)">${g.file}</code></div></div><div class="shot-info"><h4>${d[0]}</h4><p>${d[1]}</p></div></article>`;
  }).join("");
  $("galleryGrid").querySelectorAll(".shot-card").forEach((card) => {
    const img = card.querySelector("img");
    const fb = card.querySelector(".shot-fallback");
    img.addEventListener("error", () => { img.style.display = "none"; fb.style.display = "flex"; });
    card.addEventListener("click", () => openShotModal(Number(card.dataset.shot)));
  });
}

function openShotModal(id) {
  const g = GALLERY.find((x) => x.id === id);
  if (!g) return;
  const d = g[lang];
  $("mediaTitle").textContent = d[0];
  $("mediaBody").innerHTML = `<div style="text-align:center"><img id="zoomImg" src="${g.file}" alt="${d[0]}" style="max-height:70vh;max-width:100%;border-radius:16px;border:1px solid var(--border)" /><p style="color:var(--muted);margin-top:12px">${d[1]}</p></div>`;
  const zi = $("zoomImg");
  zi.addEventListener("error", () => { zi.outerHTML = `<div class="hash-box" style="padding:26px">${lang === "ar" ? "أضف لقطة الشاشة في المسار:" : "Drop screenshot at:"} ${g.file}</div>`; });
  openModal("mediaModal");
}

function renderVideos() {
  $("videoGrid").innerHTML = VIDEOS.map((v) => {
    const d = v[lang];
    return `<article class="video-card"><div class="video-thumb" data-vid="${v.id}"><span class="vid-tag">${v.tag}</span><div class="play-btn">&#9654;</div></div><div class="video-body"><h4>${d[0]}</h4><p>${d[1]}</p></div></article>`;
  }).join("");
  $("videoGrid").querySelectorAll(".video-thumb").forEach((el) => el.addEventListener("click", () => openVideoModal(Number(el.dataset.vid))));
}

function openVideoModal(id) {
  const v = VIDEOS.find((x) => x.id === id);
  if (!v) return;
  const d = v[lang];
  $("mediaTitle").textContent = d[0];
  $("mediaBody").innerHTML = `<video id="vidPlayer" controls autoplay style="width:100%;max-height:65vh;border-radius:14px;background:#000"><source src="${v.file}" type="video/mp4" /></video><div id="vidFallback" style="display:none;padding:18px;border-radius:14px;background:#050a16;border:1px solid var(--border)"><p style="color:var(--cyan);font-weight:800;margin-bottom:8px">${lang === "ar" ? "الفيديو جاهز للربط الفوري" : "Video Slot Ready"}</p><p style="color:var(--muted);font-size:.88rem">${d[1]}</p><div class="hash-box">${v.file}</div></div>`;
  const vp = $("vidPlayer");
  vp.addEventListener("error", () => { vp.style.display = "none"; $("vidFallback").style.display = "block"; }, true);
  openModal("mediaModal");
}

function renderVersionUI() {
  if (!versionData) return;
  const v = versionData;
  $("liveVerBadge").textContent = `v${v.versionName} — ${lang === "ar" ? "الإصدار الرسمي الأحدث" : "Latest Verified Build"}`;
  $("heroSizeVal").textContent = v.sizeMb || "83.53 MB";
  $("dlTitle").textContent = `Siyaj v${v.versionName} (Android)`;
  $("dlMeta").textContent = `${v.minAndroid || "Android 8.0+"} | ${v.sizeMb || "83.53 MB"} | Build ${v.versionCode || 6}`;
  $("drawerVerVal").textContent = `v${v.versionName}`;
  if (v.sha256) $("shaBox").textContent = v.sha256;
  const playTarget = v.playUrl || v.downloadUrl || "https://play.google.com/apps/testing/com.siyaj.security";
  const groupTarget = v.groupPlayUrl || "https://groups.google.com/g/siyaj-testers";
  if ($("dlApkBtn")) $("dlApkBtn").href = playTarget;
  if ($("heroDownloadBtn")) $("heroDownloadBtn").href = "#download";
  if ($("playGroupBtn")) $("playGroupBtn").href = groupTarget;
  if ($("heroGroupLink")) $("heroGroupLink").href = groupTarget;
  if (v.releaseUrl && $("dlRelBtn")) $("dlRelBtn").href = v.releaseUrl;
  const list = (lang === "ar" ? v.changelogAr : v.changelogEn) || [];
  $("dlChangelog").innerHTML = list.map((item) => `<li style="margin-bottom:6px">${item}</li>`).join("");
}

async function loadVersion() {
  try {
    const r = await fetch("/version.json?t=" + Date.now(), { cache: "no-store" });
    if (r.ok) { versionData = await r.json(); renderVersionUI(); }
  } catch (_) {}
}

function renderAccountUI() {
  const card = $("drawerAccountCard");
  if (!currentUser) {
    $("loginBtn").style.display = "inline-flex";
    $("accountPill").style.display = "none";
    $("drawerOwnerSec").style.display = "none";
    card.innerHTML = `<div class="drawer-row"><span>${lang === "ar" ? "غير مسجّل الدخول حالياً" : "Not signed in"}</span><button id="drSignInBtn" type="button" class="btn btn-primary" style="padding:6px 12px">${t("navLogin")}</button></div>`;
    $("drSignInBtn").addEventListener("click", () => { closeAllPanels(); openModal("authModal"); });
    return;
  }
  $("loginBtn").style.display = "none";
  $("accountPill").style.display = "inline-flex";
  const name = currentUser.displayName || currentUser.email.split("@")[0];
  $("navUserName").textContent = name;
  const roleEl = $("navUserRole");
  roleEl.textContent = isOwner ? "OWNER" : (lang === "ar" ? "حساب موثّق" : "Verified");
  roleEl.className = "account-role" + (isOwner ? " owner" : "");
  $("navAvatar").innerHTML = currentUser.photoURL ? `<img src="${currentUser.photoURL}" alt="" />` : name.slice(0,1).toUpperCase();
  $("drawerOwnerSec").style.display = isOwner ? "block" : "none";
  $("ownerLabToggle").checked = ownerLabMode;
  card.innerHTML = `<div class="drawer-row"><div><strong style="display:block">${name}</strong><span style="font-size:.76rem;color:var(--muted)">${currentUser.email}</span></div><span class="pill-ok">${isOwner ? "OWNER" : "ACTIVE"}</span></div><div class="drawer-row"><button id="drSignOutBtn" type="button" class="btn btn-ghost" style="width:100%;color:var(--red)">${lang === "ar" ? "تسجيل الخروج" : "Sign Out"}</button></div>`;
  $("drSignOutBtn").addEventListener("click", async () => { await signOut(auth); closeAllPanels(); });
}

async function verifyOwnerStatus() {
  isOwner = false; ownerLabMode = false;
  if (!currentUser) { renderAccountUI(); renderAiControls(); return; }
  try {
    const token = await currentUser.getIdToken();
    const res = await fetch(`${WORKER_BASE}/owner/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: "{}"
    });
    if (res.ok) { const d = await res.json(); isOwner = d.isOwner === true; }
  } catch (_) {}
  renderAccountUI();
  renderAiControls();
}

function renderAiControls() {
  const modes = lang === "ar"
    ? [["general","عام وتقني"],["link","فحص رابط/تصيد"],["csi","تحقيق CSI"]]
    : [["general","General & Code"],["link","Link Check"],["csi","CSI Triage"]];
  if (isOwner) modes.push(["lab", lang === "ar" ? "مختبر المالك" : "Owner Lab"]);
  $("aiAddons").innerHTML = modes.map(([k, l]) => `<button type="button" class="chip ${activeAiMode === k ? "active" : ""}" style="padding:4px 10px;font-size:.74rem" data-m="${k}">${l}</button>`).join("");
  $("aiAddons").querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => { activeAiMode = b.dataset.m; ownerLabMode = (activeAiMode === "lab"); $("ownerLabToggle").checked = ownerLabMode; renderAiControls(); }));
  const quicks = lang === "ar"
    ? ["\u0625\u0632\u0627\u064A \u0634\u063A\u0627\u0644 \u062F\u0631\u0639 \u0627\u0644\u0645\u0644\u0641\u0627\u062A \u0648 EICAR\u061F", "\u0634\u0631\u062D \u062A\u062D\u0642\u064A\u0642 CSI \u0648\u0631\u0648\u0627\u0628\u0637 \u0627\u0644\u0637\u064F\u0639\u0645", "\u0625\u0632\u0627\u064A \u0623\u0641\u0639\u0644 \u062D\u0627\u0631\u0633 \u0627\u0644\u0645\u062A\u0635\u0641\u062D\u0627\u062A \u0648 VPN\u061F"]
    : ["How does EICAR File Defender work?", "Explain SOC & Cloud Safe View", "How to enable Browser Guard & VPN?"];
  $("aiQuick").style.display = chatStarted ? "none" : "flex";
  $("aiQuick").innerHTML = quicks.map((q) => `<button type="button" class="q-chip">${q}</button>`).join("");
  $("aiQuick").querySelectorAll(".q-chip").forEach((b) => b.addEventListener("click", () => sendAiMessage(b.textContent)));
  $("aiModeStatus").textContent = currentUser ? (isOwner && ownerLabMode ? "Owner AI Lab Active" : (lang === "ar" ? "متصل بمحرك سياج السحابي" : "Connected to Siyaj Cloud AI")) : (lang === "ar" ? "وضع الدليل السريع (سجّل للذكاء الكامل)" : "Quick Guide Mode (Sign in for full AI)");
}

function appendMsg(role, text) {
  const div = document.createElement("div");
  div.className = "msg " + role;
  div.textContent = text;
  $("aiMsgs").appendChild(div);
  $("aiMsgs").scrollTop = $("aiMsgs").scrollHeight;
  return div;
}

function localGuideAnswer(q) {
  const s = q.toLowerCase();
  if (s.includes("eicar") || s.includes("ملف")) return lang === "ar" ? "درع الملفات اللحظي في سياج يراقب التخزين ويفحص Magic-Bytes وتوقيع EICAR وأرشيفات ZIP فور وصول الملف مع خيار الحذف الفوري. سجّل دخولك الآن لتجربة التحليل الذكي الكامل!" : "Siyaj File Defender monitors storage in real time, inspects Magic-Bytes, EICAR signatures, and ZIP files, and supports instant deletion. Sign in for live cloud AI!";
  if (s.includes("csi") || s.includes("soc") || s.includes("sandbox")) return lang === "ar" ? "مسار SOC في سياج يربط بين فحص غرفة العزل السحابية (urlscan.io وVirusTotal) وسجلات درع الملفات والشبكة لتوثيق الحادث الأمني وتصدير تقرير واضح." : "Siyaj SOC correlates Cloud Safe View sandboxing (urlscan.io & VirusTotal), File Defender logs, and network alerts into actionable incident reports.";
  if (s.includes("vpn") || s.includes("متصفح")) return lang === "ar" ? "من القائمة الجانبية في التطبيق فعّل حارس المتصفحات الشامل (إمكانية الوصول) وشغّل زر Siyaj Security VPN لفلترة DNS عبر 1.1.1.2 و 9.9.9.9 مجاناً." : "From the app side menu, enable Universal Browser Guard (Accessibility) and toggle Siyaj Security VPN for free DNS filtering via 1.1.1.2 and 9.9.9.9.";
  return lang === "ar" ? "للحصول على إجابة كاملة أو كتابة سكربتات وفحص روابط حي عبر محرك سياج AI، اضغط على زر تسجيل الدخول في الأعلى (مجاني بحساب Google أو الإيميل)." : "Sign in from the top bar (free via Google or Email) to unlock full live Siyaj Cloud AI responses, scripting, and link analysis.";
}

async function sendAiMessage(customText) {
  const input = $("aiInput");
  const text = (customText || input.value || "").trim();
  if (!text) return;
  chatStarted = true;
  $("aiQuick").style.display = "none";
  input.value = "";
  appendMsg("user", text);
  if (!currentUser) {
    appendMsg("ai", localGuideAnswer(text));
    return;
  }
  const waitEl = appendMsg("ai", lang === "ar" ? "جاري التحليل..." : "Analyzing...");
  try {
    const token = await currentUser.getIdToken();
    const prefix = activeAiMode === "csi" ? "[CSI Investigation Mode] " : (activeAiMode === "link" ? "[Link & Phishing Inspection] " : "");
    const res = await fetch(`${WORKER_BASE}/ai`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify({ prompt: prefix + text, ownerLabMode: isOwner && ownerLabMode })
    });
    const data = await res.json();
    waitEl.textContent = (data.text || data.reply || data.error || "No response").trim();
  } catch (_) {
    waitEl.textContent = lang === "ar" ? "تعذر الاتصال بمحرك سياج حالياً." : "Could not reach Siyaj AI server.";
  }
}

function openDrawer() { $("overlay").classList.add("open"); $("sideDrawer").classList.add("open"); }
function openModal(id) { $("overlay").classList.add("open"); $(id).classList.add("open"); }
function closeAllPanels() {
  $("overlay").classList.remove("open");
  $("sideDrawer").classList.remove("open");
  $("authModal").classList.remove("open");
  $("mediaModal").classList.remove("open");
  const vp = $("vidPlayer"); if (vp) vp.pause();
}

$("langBtn").addEventListener("click", () => { lang = lang === "ar" ? "en" : "ar"; applyLang(); });
$("drawerLangBtn").addEventListener("click", () => { lang = lang === "ar" ? "en" : "ar"; applyLang(); });
$("settingsBtn").addEventListener("click", openDrawer);
$("accountPill").addEventListener("click", openDrawer);
$("loginBtn").addEventListener("click", () => openModal("authModal"));
$("closeDrawerBtn").addEventListener("click", closeAllPanels);
$("closeAuthBtn").addEventListener("click", closeAllPanels);
$("closeMediaBtn").addEventListener("click", closeAllPanels);
$("overlay").addEventListener("click", closeAllPanels);
$("ownerLabToggle").addEventListener("change", (e) => { ownerLabMode = e.target.checked; activeAiMode = ownerLabMode ? "lab" : "general"; renderAiControls(); });
$("aiFab").addEventListener("click", () => $("aiPanel").classList.toggle("open"));
$("closeAiBtn").addEventListener("click", () => { $("aiPanel").classList.remove("open"); $("aiPanel").classList.remove("expanded"); });
$("expandAiBtn").addEventListener("click", () => $("aiPanel").classList.toggle("expanded"));
$("aiInput").addEventListener("input", () => { if ($("aiInput").value.trim().length > 0) $("aiQuick").style.display = "none"; else if (!chatStarted) $("aiQuick").style.display = "flex"; });
$("heroAiBtn").addEventListener("click", () => $("aiPanel").classList.add("open"));
$("drawerOpenAiBtn").addEventListener("click", () => { closeAllPanels(); $("aiPanel").classList.add("open"); });
$("csiAskBtn").addEventListener("click", () => { activeAiMode = "csi"; renderAiControls(); $("aiPanel").classList.add("open"); sendAiMessage(lang === "ar" ? "اشرح لي خطوات التحقيق الرقمي ومركز عمليات SOC في سياج" : "Explain SOC incident investigation and Cloud Safe View in Siyaj"); });
$("aiSendBtn").addEventListener("click", () => sendAiMessage());
$("aiInput").addEventListener("keydown", (e) => { if (e.key === "Enter") sendAiMessage(); });
$("copyShaBtn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("shaBox").textContent.trim()); $("copyShaBtn").textContent = t("copiedSha"); setTimeout(() => { $("copyShaBtn").textContent = t("copySha"); }, 2000); } catch (_) {}
});

$("toggleAuthModeBtn").addEventListener("click", () => {
  isRegister = !isRegister;
  $("authTitle").textContent = t(isRegister ? "authSignUp" : "authSignIn");
  $("emailSubmitBtn").textContent = t(isRegister ? "authSubmitUp" : "authSubmitIn");
  $("toggleAuthModeBtn").textContent = t(isRegister ? "authToIn" : "authToUp");
  $("authErr").textContent = "";
});

$("googleSignInBtn").addEventListener("click", async () => {
  $("authErr").textContent = "";
  try { await signInWithPopup(auth, googleProvider); closeAllPanels(); }
  catch (e) { $("authErr").textContent = e.message; }
});

$("emailSubmitBtn").addEventListener("click", async () => {
  $("authErr").textContent = "";
  const email = $("authEmail").value.trim(); const pass = $("authPass").value;
  if (!email || pass.length < 6) { $("authErr").textContent = lang === "ar" ? "أدخل بريداً صحيحاً وكلمة مرور (6 أحرف على الأقل)." : "Enter valid email & 6+ char password."; return; }
  try {
    if (isRegister) await createUserWithEmailAndPassword(auth, email, pass);
    else await signInWithEmailAndPassword(auth, email, pass);
    closeAllPanels();
  } catch (e) { $("authErr").textContent = e.message; }
});

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  verifyOwnerStatus();
});

applyLang();
appendMsg("ai", lang === "ar" ? "أهلاً بك في مساعد سياج الذكي! اختر سؤالاً سريعاً بالأسفل أو اكتب سؤالك مباشرة." : "Welcome to Siyaj AI! Pick a quick prompt below or ask anything directly.");
loadVersion();
