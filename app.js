// 1. إعدادات الربط الحي مع Firebase Realtime Database + Google Auth + Anonymous
const firebaseConfig = {
    apiKey: "AIzaSyBglh4HhLKI2Xg0tfo5YaTdEDk8EWLXFtQ",
    authDomain: "toubisiarribat.firebaseapp.com",
    databaseURL: "https://toubisiarribat-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "toubisiarribat",
    storageBucket: "toubisiarribat.firebasestorage.app",
    messagingSenderId: "792865038236",
    appId: "1:792865038236:web:7f5690345f08b068ec3259",
    measurementId: "G-WLJE99248D"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();

let myUserId = localStorage.getItem('toubissi_uid');
if (!myUserId) {
    myUserId = 'user_' + Math.random().toString(36).substring(2, 10);
    localStorage.setItem('toubissi_uid', myUserId);
}

// نظام الترحيب، الموافقة على الشروط، وقفل السيت قبل الدخول (Auth Gate)
const TERMS_VERSION = '2026-12-v1';
const welcomeModal = document.getElementById('welcomeModal');
const termsModal = document.getElementById('termsModal');
const termsCheckbox = document.getElementById('acceptTermsCheckbox');
const btnOpenTermsModal = document.getElementById('btnOpenTermsModal');
const btnGoogleSignIn = document.getElementById('btnGoogleSignIn');
const btnWelcomeGoogle = document.getElementById('btnWelcomeGoogle');
const btnWelcomeGuest = document.getElementById('btnWelcomeGuest');
const userProfileCard = document.getElementById('userProfileCard');
const userAvatar = document.getElementById('userAvatar');
const userNameEl = document.getElementById('userName');
const btnSignOut = document.getElementById('btnSignOut');

let authResolved = false;

function hasAcceptedTerms() {
    return localStorage.getItem('toubissi_terms_accepted') === TERMS_VERSION;
}

function syncTermsGate() {
    const accepted = hasAcceptedTerms() || Boolean(termsCheckbox && termsCheckbox.checked);
    if (termsCheckbox) termsCheckbox.checked = accepted;
    if (btnWelcomeGoogle) btnWelcomeGoogle.disabled = !accepted;
}

function setAuthGate(locked) {
    document.body.classList.toggle('auth-locked', locked);
    if (welcomeModal) {
        welcomeModal.classList.toggle('gate-open', locked);
        welcomeModal.style.display = locked ? 'flex' : 'none';
    }
}

if (termsCheckbox) {
    termsCheckbox.addEventListener('change', () => {
        if (termsCheckbox.checked) {
            localStorage.setItem('toubissi_terms_accepted', TERMS_VERSION);
        } else {
            localStorage.removeItem('toubissi_terms_accepted');
        }
        syncTermsGate();
    });
}

if (btnOpenTermsModal && termsModal) {
    btnOpenTermsModal.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        termsModal.style.display = 'flex';
    });
}

function handleGoogleLogin() {
    if (!hasAcceptedTerms() && !(termsCheckbox && termsCheckbox.checked)) {
        alert('عافاك وافق أولاً على شروط الاستخدام وسياسة الخصوصية.');
        return;
    }
    localStorage.setItem('toubissi_terms_accepted', TERMS_VERSION);
    syncTermsGate();

    auth.signInWithPopup(googleProvider).then((result) => {
        if (result.user) {
            localStorage.setItem('toubissi_welcomed', '1');
            setAuthGate(false);
        }
    }).catch((err) => {
        console.warn("Google Sign-In error:", err.message);
        alert("تعذّر تسجيل الدخول بـ Google: تأكد من النوافذ المنبثقة أو جرب مرة أخرى.");
    });
}

if (btnGoogleSignIn) btnGoogleSignIn.addEventListener('click', handleGoogleLogin);
if (btnWelcomeGoogle) btnWelcomeGoogle.addEventListener('click', handleGoogleLogin);

if (btnWelcomeGuest) {
    btnWelcomeGuest.addEventListener('click', () => {
        if (!hasAcceptedTerms() && !(termsCheckbox && termsCheckbox.checked)) {
            alert('عافاك وافق أولاً على شروط الاستخدام وسياسة الخصوصية.');
            return;
        }
        localStorage.setItem('toubissi_terms_accepted', TERMS_VERSION);
        localStorage.setItem('toubissi_welcomed', '1');
        syncTermsGate();
        auth.signInAnonymously().catch(() => {});
        setAuthGate(false);
    });
}

if (btnSignOut) {
    btnSignOut.addEventListener('click', () => {
        auth.signOut().then(() => {
            closeDrawer();
            setAuthGate(true);
        });
    });
}

auth.onAuthStateChanged((user) => {
    authResolved = true;
    syncTermsGate();
    const accepted = hasAcceptedTerms();

    if (user && !user.isAnonymous && accepted) {
        myUserId = user.uid;
        localStorage.setItem('toubissi_uid', myUserId);
        if (btnGoogleSignIn) btnGoogleSignIn.style.display = 'none';
        if (userProfileCard) userProfileCard.style.display = 'flex';
        if (userAvatar) userAvatar.src = user.photoURL || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.displayName || 'U');
        if (userNameEl) userNameEl.innerText = `أهلاً ${user.displayName || 'مسافر'} 👋`;
        setAuthGate(false);
    } else if (user && user.isAnonymous && accepted && localStorage.getItem('toubissi_welcomed') === '1') {
        myUserId = user.uid;
        localStorage.setItem('toubissi_uid', myUserId);
        if (btnGoogleSignIn) btnGoogleSignIn.style.display = 'block';
        if (userProfileCard) userProfileCard.style.display = 'none';
        setAuthGate(false);
    } else {
        if (btnGoogleSignIn) btnGoogleSignIn.style.display = 'block';
        if (userProfileCard) userProfileCard.style.display = 'none';
        setAuthGate(true);
    }
});

// بانر تثبيت التطبيق (PWA Install Prompt)
const installBanner = document.getElementById('installBanner');
const btnInstallApp = document.getElementById('btnInstallApp');
const btnDismissInstall = document.getElementById('btnDismissInstall');
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (!localStorage.getItem('toubissi_install_dismissed') && installBanner) {
        installBanner.style.display = 'flex';
    }
});

if (btnInstallApp) {
    btnInstallApp.addEventListener('click', async () => {
        if (deferredInstallPrompt) {
            deferredInstallPrompt.prompt();
            await deferredInstallPrompt.userChoice;
            deferredInstallPrompt = null;
            if (installBanner) installBanner.style.display = 'none';
        } else {
            alert('فـ iPhone/Safari: ورك على زر المشاركة (⬆️) ثم اختار "Add to Home Screen".');
        }
    });
}

if (btnDismissInstall) {
    btnDismissInstall.addEventListener('click', () => {
        localStorage.setItem('toubissi_install_dismissed', '1');
        if (installBanner) installBanner.style.display = 'none';
    });
}

// نظام الترجمة الكامل (العربية / Français / English)
const i18n = {
    ar: {
        brand: 'طوبيسي',
        helloBubble: 'هيلوو!',
        welcomeTitle: 'مرحباً بك في طوبيسي!',
        welcomeDesc: 'سجّل الدخول باش تفتح الخريطة وتتبع حافلات ألزا والطرامواي في الرباط، سلا، تمارة وتامسنا مباشرة.',
        welcomeGuest: 'ابدأ التصفح كزائر 🚀',
        googleSignIn: '🔐 تسجيل الدخول بـ Google',
        signOut: 'تسجيل الخروج',
        radar: '👁️ الرادار (كاع الطوبيسات الحية)',
        nearMe: '📍 أقرب خطوط ليا دابا',
        guide: '🧭 فين نمشي؟ (مخطط الرحلات)',
        help: '🤝 تضامن / تقاسم طاكسي',
        liteMode: '⚡ وضع التوفير (Lite Mode)',
        darkMode: '🌙 الوضع الليلي',
        about: 'ℹ️ حول التطبيق والمبرمج',
        mapStreets: '🗺️ خريطة الشوارع',
        mapSat: '🛰️ قمر صناعي حقيقي',
        mapHybrid: '🌍 هجين (شوارع + صور)',
        alarmHint: '💡 ورك على محطة لتفعيل <b>منبّه الوصول 🔔</b>',
        calibrate: '🎯 صحح محطة',
        crowdEmpty: '🟢 خاوي',
        crowdMed: '🟡 متوسط',
        crowdFull: '🔴 عامر',
        crowdCtrl: '👮 مراقب',
        shareBtn: '📍 أنا راكب دابا (بث موقع الطوبيس)',
        stopShareBtn: '⏹ إيقاف البث المباشر (راكب دابا)',
        safetyBtn: '🛡️ مشاركة الأمان',
        helpBtn: '🤝 تضامن / طاكسي',
        plannerTitle: '🧭 مخطط الرحلات الذكي (عربي / Français / EN)',
        findRoute: 'لقى ليا أحسن مسار 🔍',
        irtiyahInfo: '💳 <b>بطاقة الاشتراك إرتياح (Irtiyah):</b> للطلبة والتلاميذ بـ 150 درهم/الشهر (الوكالات: باب الأحد، حي الرياض، سلا المدينة، تمارة).',
        quickLinesTitle: '📌 خطوط سريعة (طوبيسات + طرام):',
        helpTitle: '🤝 ركن التضامن، تقاسم الطريق والمفقودات',
        qTaxi: '🚕 تقاسم طاكسي',
        qLost: '🎒 نسيت أمانة',
        qAsk: '❓ سؤال طريق',
        qBreak: '🚨 طوبيس عطلان',
        publishHelp: 'نشر النداء للجميع 📢',
        recentHelpTitle: '📋 آخر نداءات الركاب (تحديث حي):',
        calTitle: '🎯 تصحيح موقع محطة من أرض الواقع',
        calDesc: 'إلى كنتي واقف دابا تحت البلاكة ديال شي محطة فـ <b>الخط <span id="calLineLabel">301</span></b>، اختارها وورك باش نثبتو موقعها الحقيقي بالمتر عند كاع المستخدمين:',
        calSaveBtn: '📍 ثبت موقعي الحالي كإحداثيات المحطة (+20 نقطة)',
        aboutTitle: 'ℹ️ حول تطبيق "طوبيسي"',
        devBadge: '👨‍💻 تصميم وتطوير',
        devDesc: 'مطور تطبيقات الويب والموبايل — الرباط / تامسنا، المغرب 🇲🇦',
        contactTitle: '📞 خدمة المستخدمين والتواصل المباشر:',
        waLink: '💬 تواصل عبر واتساب: 0634-442006',
        mailLink: '✉️ البريد الإلكتروني: marwanmahboub77@gmail.com',
        shareAppBtn: '📲 شارك رابط التطبيق مع صحابك',
        fbTitle: '💡 عندك اقتراح أو خط ناقص؟ صيفطو للمبرمج:',
        sendFbBtn: 'إرسال للمطور 📩',
        disclaimer: 'تطبيق "طوبيسي" مبادرة مجتمعية مستقلة لتسهيل التنقل في الرباط، سلا، تمارة وتامسنا، ولا يتبع رسمياً لشركة ALSA أو شركة الطرامواي.',
        close: 'إغلاق',
        cancel: 'إلغاء',
        searchPh: '🔍 قلب برقم الخط (301، 6، T1...) أو الحي...',
        fromPh: 'منين راك خارج؟ (Départ / From...)',
        toPh: 'فين باغي تمشي؟ (Arrivée / To...)',
        helpLinePh: 'رقم الخط (مثلاً: 301 أو 6 أو T1)',
        helpMsgPh: 'كتب رسالتك (مثلاً: حنا 2 فـ تامسنا باغيين نكملو طاكسي لـ تمارة...)',
        fbPh: 'كتب رسالتك أو ملاحظتك هنا...',
        ptsLabel: 'نقطة'
    },
    fr: {
        brand: 'Toubissi',
        helloBubble: 'Salut !',
        welcomeTitle: 'Bienvenue sur Toubissi !',
        welcomeDesc: 'Connectez-vous pour ouvrir la carte et suivre les bus ALSA et le Tramway à Rabat, Salé, Témara et Tamesna.',
        welcomeGuest: 'Continuer en tant qu\'invité 🚀',
        googleSignIn: '🔐 Connexion avec Google',
        signOut: 'Déconnexion',
        radar: '👁️ Radar (Tous les bus en direct)',
        nearMe: '📍 Lignes les plus proches',
        guide: '🧭 Où aller ? (Itinéraire)',
        help: '🤝 Entraide / Covoiturage taxi',
        liteMode: '⚡ Mode Éco (Lite Mode)',
        darkMode: '🌙 Mode Sombre',
        about: 'ℹ️ À propos & Développeur',
        mapStreets: '🗺️ Plan des rues',
        mapSat: '🛰️ Satellite réel',
        mapHybrid: '🌍 Hybride (Rues + Satellite)',
        alarmHint: '💡 Touchez un arrêt pour <b>l\'alarme d\'arrivée 🔔</b>',
        calibrate: '🎯 Corriger arrêt',
        crowdEmpty: '🟢 Vide',
        crowdMed: '🟡 Moyen',
        crowdFull: '🔴 Plein',
        crowdCtrl: '👮 Contrôleur',
        shareBtn: '📍 Je suis à bord (Partager GPS)',
        stopShareBtn: '⏹ Arrêter le partage GPS',
        safetyBtn: '🛡️ Partage sécurité',
        helpBtn: '🤝 Entraide / Taxi',
        plannerTitle: '🧭 Planificateur d\'itinéraire',
        findRoute: 'Trouver le meilleur trajet 🔍',
        irtiyahInfo: '💳 <b>Carte Irtiyah :</b> Abonnement étudiant à 150 DH/mois (Agences : Bab El Had, Hay Riad, Salé Ville, Témara).',
        quickLinesTitle: '📌 Lignes rapides (Bus + Tram) :',
        helpTitle: '🤝 Entraide, Taxi & Objets perdus',
        qTaxi: '🚕 Partager taxi',
        qLost: '🎒 Objet perdu',
        qAsk: '❓ Question trajet',
        qBreak: '🚨 Bus en panne',
        publishHelp: 'Publier le message 📢',
        recentHelpTitle: '📋 Derniers messages des passagers :',
        calTitle: '🎯 Corriger la position d\'un arrêt',
        calDesc: 'Si vous êtes devant un arrêt de la <b>Ligne <span id="calLineLabel">301</span></b>, sélectionnez-le pour enregistrer sa vraie position GPS :',
        calSaveBtn: '📍 Enregistrer ma position actuelle (+20 pts)',
        aboutTitle: 'ℹ️ À propos de "Toubissi"',
        devBadge: '👨‍💻 Conception & Développement',
        devDesc: 'Développeur Web & Mobile — Rabat / Tamesna, Maroc 🇲🇦',
        contactTitle: '📞 Support & Contact direct :',
        waLink: '💬 WhatsApp : 0634-442006',
        mailLink: '✉️ E-mail : marwanmahboub77@gmail.com',
        shareAppBtn: '📲 Partager l\'application',
        fbTitle: '💡 Une suggestion ou ligne manquante ?',
        sendFbBtn: 'Envoyer au développeur 📩',
        disclaimer: '"Toubissi" est une initiative communautaire indépendante pour faciliter le transport à Rabat, Salé, Témara et Tamesna. Non affilié à ALSA ou au Tramway.',
        close: 'Fermer',
        cancel: 'Annuler',
        searchPh: '🔍 Chercher une ligne (301, 6, T1...) ou quartier...',
        fromPh: 'Départ (ex: Tamesna, Agdal...)',
        toPh: 'Arrivée (ex: Bab El Had, Al Irfane...)',
        helpLinePh: 'Numéro de ligne (ex: 301, 6, T1)',
        helpMsgPh: 'Écrivez votre message (ex: 2 personnes pour partager un taxi...)',
        fbPh: 'Écrivez votre message ou remarque ici...',
        ptsLabel: 'pts'
    },
    en: {
        brand: 'Toubissi',
        helloBubble: 'Hello!',
        welcomeTitle: 'Welcome to Toubissi!',
        welcomeDesc: 'Sign in to unlock the map and track ALSA buses and Tramway across Rabat, Salé, Témara, and Tamesna.',
        welcomeGuest: 'Continue as Guest 🚀',
        googleSignIn: '🔐 Sign in with Google',
        signOut: 'Sign Out',
        radar: '👁️ Live Radar (All Active Buses)',
        nearMe: '📍 Nearest Lines',
        guide: '🧭 Where to go? (Trip Planner)',
        help: '🤝 Community / Share Taxi',
        liteMode: '⚡ Battery Saver (Lite Mode)',
        darkMode: '🌙 Dark Mode',
        about: 'ℹ️ About & Developer',
        mapStreets: '🗺️ Street Map',
        mapSat: '🛰️ Real Satellite',
        mapHybrid: '🌍 Hybrid (Streets + Satellite)',
        alarmHint: '💡 Tap a stop to set <b>Arrival Alarm 🔔</b>',
        calibrate: '🎯 Fix Stop',
        crowdEmpty: '🟢 Empty',
        crowdMed: '🟡 Medium',
        crowdFull: '🔴 Full',
        crowdCtrl: '👮 Inspector',
        shareBtn: '📍 I\'m on board (Share Live GPS)',
        stopShareBtn: '⏹ Stop Live GPS Sharing',
        safetyBtn: '🛡️ Safety Share',
        helpBtn: '🤝 Help / Taxi',
        plannerTitle: '🧭 Smart Trip Planner',
        findRoute: 'Find Best Route 🔍',
        irtiyahInfo: '💳 <b>Irtiyah Card:</b> Student monthly pass for 150 DH (Agencies: Bab El Had, Hay Riad, Salé Ville, Témara).',
        quickLinesTitle: '📌 Quick Lines (Bus + Tram):',
        helpTitle: '🤝 Community, Taxi & Lost Items',
        qTaxi: '🚕 Share Taxi',
        qLost: '🎒 Lost Item',
        qAsk: '❓ Ask Route',
        qBreak: '🚨 Bus Breakdown',
        publishHelp: 'Publish Alert 📢',
        recentHelpTitle: '📋 Recent Passenger Alerts:',
        calTitle: '🎯 Fix Stop GPS Location',
        calDesc: 'If you are standing at a stop on <b>Line <span id="calLineLabel">301</span></b>, select it to save its accurate GPS coordinates for everyone:',
        calSaveBtn: '📍 Save my current GPS as this stop (+20 pts)',
        aboutTitle: 'ℹ️ About "Toubissi"',
        devBadge: '👨‍💻 Design & Development',
        devDesc: 'Web & Mobile App Developer — Rabat / Tamesna, Morocco 🇲🇦',
        contactTitle: '📞 Support & Direct Contact:',
        waLink: '💬 WhatsApp: 0634-442006',
        mailLink: '✉️ Email: marwanmahboub77@gmail.com',
        shareAppBtn: '📲 Share App Link',
        fbTitle: '💡 Have a suggestion or missing line?',
        sendFbBtn: 'Send to Developer 📩',
        disclaimer: '"Toubissi" is an independent community initiative for Rabat, Salé, Témara, and Tamesna transit, not officially affiliated with ALSA or Tramway.',
        close: 'Close',
        cancel: 'Cancel',
        searchPh: '🔍 Search line (301, 6, T1...) or area...',
        fromPh: 'Departure (e.g. Tamesna, Agdal...)',
        toPh: 'Arrival (e.g. Bab El Had, Al Irfane...)',
        helpLinePh: 'Line number (e.g. 301, 6, T1)',
        helpMsgPh: 'Write your message (e.g. looking to share a taxi...)',
        fbPh: 'Write your feedback or suggestion here...',
        ptsLabel: 'pts'
    }
};

let currentLang = localStorage.getItem('toubissi_lang') || 'ar';
function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('toubissi_lang', lang);
    const dict = i18n[lang] || i18n.ar;

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    document.querySelectorAll('.lang-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.lang === lang);
    });

    const htmlKeys = ['alarmHint', 'irtiyahInfo', 'calDesc'];
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        if (dict[key]) {
            if (htmlKeys.includes(key)) el.innerHTML = dict[key];
            else el.innerText = dict[key];
        }
    });

    document.getElementById('lineSearch').placeholder = dict.searchPh;
    const fromEl = document.getElementById('fromInput');
    const toEl = document.getElementById('toInput');
    const helpLineEl = document.getElementById('helpLineInput');
    const helpMsgEl = document.getElementById('helpMsgInput');
    const fbEl = document.getElementById('feedbackInput');
    if (fromEl) fromEl.placeholder = dict.fromPh;
    if (toEl) toEl.placeholder = dict.toPh;
    if (helpLineEl) helpLineEl.placeholder = dict.helpLinePh;
    if (helpMsgEl) helpMsgEl.placeholder = dict.helpMsgPh;
    if (fbEl) fbEl.placeholder = dict.fbPh;

    const shareBtn = document.getElementById('shareBtn');
    shareBtn.innerText = sharing ? dict.stopShareBtn : dict.shareBtn;
    updateRankBadge();

    renderLineButtons(document.getElementById('lineSearch').value);
    selectLine(activeLine);

    if (authResolved && document.body.classList.contains('auth-locked')) {
        setAuthGate(true);
    }
}

document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});

// التحكم في القائمة الجانبية (Side Drawer)
const sideDrawer = document.getElementById('sideDrawer');
const drawerOverlay = document.getElementById('drawerOverlay');
function openDrawer() {
    sideDrawer.classList.add('open');
    drawerOverlay.classList.add('open');
}
function closeDrawer() {
    sideDrawer.classList.remove('open');
    drawerOverlay.classList.remove('open');
}
document.getElementById('btnOpenDrawer').addEventListener('click', openDrawer);
document.getElementById('btnCloseDrawer').addEventListener('click', closeDrawer);
drawerOverlay.addEventListener('click', closeDrawer);

// التحكم في اللوحة السفلية القابلة للطي (Bottom Sheet)
const bottomSheet = document.getElementById('bottomSheet');
document.getElementById('sheetHandle').addEventListener('click', () => {
    bottomSheet.classList.toggle('collapsed');
});

// نظام النقاط والرتب (Gamification)
let userPoints = parseInt(localStorage.getItem('toubissi_points') || '0');
function updateRankBadge() {
    let icon = '🚶';
    if (userPoints >= 200) icon = '👑';
    else if (userPoints >= 50) icon = '🚌';
    const badge = document.getElementById('userRankBadge');
    const lbl = (i18n[currentLang] && i18n[currentLang].ptsLabel) || 'نقطة';
    badge.innerText = `${icon} ${userPoints} ${lbl}`;
}
function addPoints(pts) {
    userPoints += pts;
    localStorage.setItem('toubissi_points', userPoints);
    updateRankBadge();
}

// 2. إعداد الخريطة مقيدة في جهة الرباط - سلا - تمارة - تامسنا فقط + 3 طبقات
const rabatBounds = L.latLngBounds(
    [33.74, -7.12],
    [34.18, -6.62]
);

const map = L.map('map', {
    zoomControl: false,
    maxBounds: rabatBounds,
    maxBoundsViscosity: 1.0,
    minZoom: 10,
    maxZoom: 19
}).setView([33.9650, -6.8650], 11);

const streetLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
    maxZoom: 19
});

const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: '© Esri World Imagery',
    maxZoom: 19
});

const labelsOverlay = L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19
});

let currentMapMode = localStorage.getItem('toubissi_map_mode') || 'streets';
function setMapLayer(mode) {
    currentMapMode = mode;
    localStorage.setItem('toubissi_map_mode', mode);
    map.removeLayer(streetLayer);
    map.removeLayer(satelliteLayer);
    map.removeLayer(labelsOverlay);

    if (mode === 'satellite') {
        satelliteLayer.addTo(map);
    } else if (mode === 'hybrid') {
        satelliteLayer.addTo(map);
        labelsOverlay.addTo(map);
    } else {
        streetLayer.addTo(map);
    }

    document.querySelectorAll('.map-type-opt').forEach(opt => {
        opt.classList.toggle('active', opt.dataset.layer === mode);
    });
}
setMapLayer(currentMapMode);

const mapTypeMenu = document.getElementById('mapTypeMenu');
document.getElementById('btnMapType').addEventListener('click', (e) => {
    e.stopPropagation();
    mapTypeMenu.style.display = mapTypeMenu.style.display === 'none' ? 'flex' : 'none';
});
document.querySelectorAll('.map-type-opt').forEach(opt => {
    opt.addEventListener('click', () => {
        setMapLayer(opt.dataset.layer);
        mapTypeMenu.style.display = 'none';
    });
});
document.addEventListener('click', () => {
    mapTypeMenu.style.display = 'none';
});

// زر موقعي الحالي (GPS) على الخريطة
document.getElementById('btnMyLocation').addEventListener('click', () => {
    navigator.geolocation.getCurrentPosition(pos => {
        const uLat = pos.coords.latitude, uLng = pos.coords.longitude;
        if (userMarker) map.removeLayer(userMarker);
        userMarker = L.circleMarker([uLat, uLng], {
            radius: 9, color: '#ffffff', weight: 3, fillColor: '#0284c7', fillOpacity: 1
        }).addTo(map).bindPopup('📍').openPopup();
        map.setView([uLat, uLng], 15);
    }, () => alert('عافاك فعل GPS فالتليفون باش نحددو موقعك!'));
});

// 3. قاعدة بيانات الخطوط
const allAlsaLines = {
    '301': {
        title: 'تامسنا (المركز) ⇄ باب الأحد الرباط',
        fr: 'Tamesna Centre - Sidi Yahya Zaer - Mers El Kheir - Témara - Kamra - Agdal - Bab El Had Rabat',
        price: '6,5',
        type: 'suburb',
        stops: [
            { n: 'تامسنا (الشطر 1 / المركز)', fr: 'Tamesna Centre', c: [33.8295, -6.9245] },
            { n: 'تامسنا (الأنوار)', fr: 'Tamesna Al Anwar', c: [33.8380, -6.9180] },
            { n: 'سيدي يحيى زعير', fr: 'Sidi Yahya Zaer', c: [33.8645, -6.8695] },
            { n: 'مرس الخير', fr: 'Mers El Kheir', c: [33.8960, -6.8965] },
            { n: 'وسط مدينة تمارة', fr: 'Témara Centre', c: [33.9267, -6.9122] },
            { n: 'القامرة', fr: 'Kamra', c: [33.9925, -6.8675] },
            { n: 'أكدال', fr: 'Agdal', c: [33.9985, -6.8495] },
            { n: 'باب الأحد', fr: 'Bab El Had', c: [34.0209, -6.8365] }
        ]
    },
    '304': {
        title: 'تامسنا ⇄ سوق الجملة تمارة',
        fr: 'Tamesna - Marché de Gros Témara Massira',
        price: '5,5',
        type: 'suburb',
        stops: [
            { n: 'تامسنا (المركز)', fr: 'Tamesna Centre', c: [33.8295, -6.9245] },
            { n: 'تامسنا (الشطر 3)', fr: 'Tamesna Tranche 3', c: [33.8360, -6.9310] },
            { n: 'طريق سيدي يحيى', fr: 'Route Sidi Yahya', c: [33.8720, -6.9150] },
            { n: 'المسيرة تمارة', fr: 'Massira Témara', c: [33.9350, -6.9100] },
            { n: 'سوق الجملة تمارة', fr: 'Marché de Gros Témara', c: [33.9275, -6.9155] }
        ]
    },
    '305': {
        title: 'تامسنا ⇄ عين عودة',
        fr: 'Tamesna - Ain El Aouda',
        price: '5,5',
        type: 'suburb',
        stops: [
            { n: 'تامسنا (المركز)', fr: 'Tamesna Centre', c: [33.8295, -6.9245] },
            { n: 'دوار الجديد', fr: 'Douar Jdid', c: [33.8210, -6.8650] },
            { n: 'عين عودة المركز', fr: 'Ain El Aouda', c: [33.8120, -6.7920] }
        ]
    },
    '6': {
        title: 'باب الأحد ⇄ سوق الجملة تمارة',
        fr: 'Bab El Had - Poste Centrale - Bab Rouah - Agdal - Kamra - CYM - Harhoura - Témara',
        price: '6,5',
        type: 'city',
        stops: [
            { n: 'باب الأحد', fr: 'Bab El Had', c: [34.0209, -6.8365] },
            { n: 'البريد المركزي', fr: 'Poste Centrale', c: [34.0165, -6.8375] },
            { n: 'باب الرواح', fr: 'Bab Rouah', c: [34.0110, -6.8390] },
            { n: 'شارع فرنسا (أكدال)', fr: 'Avenue de France Agdal', c: [33.9985, -6.8495] },
            { n: 'القامرة', fr: 'Kamra', c: [33.9925, -6.8675] },
            { n: 'حي المنزه (CYM)', fr: 'Hay Al Menzeh CYM', c: [33.9825, -6.8855] },
            { n: 'مدخل الهرهورة', fr: 'Entrée Harhoura', c: [33.9565, -6.8995] },
            { n: 'المسيرة 1 (تمارة)', fr: 'Massira 1 Témara', c: [33.9365, -6.9110] },
            { n: 'سوق الجملة تمارة', fr: 'Marché de Gros Témara', c: [33.9275, -6.9155] }
        ]
    },
    '7': {
        title: 'باب الأحد ⇄ سوق الجملة تمارة (عبر النخيل)',
        fr: 'Bab El Had - Bab Rouah - Hay Riad Annakhil - Témara',
        price: '6,5',
        type: 'city',
        stops: [
            { n: 'باب الأحد', fr: 'Bab El Had', c: [34.0209, -6.8365] },
            { n: 'باب الرواح', fr: 'Bab Rouah', c: [34.0110, -6.8390] },
            { n: 'المكتبة الوطنية', fr: 'Bibliothèque Nationale BNRM', c: [34.0065, -6.8435] },
            { n: 'شارع النخيل (حي الرياض)', fr: 'Avenue Annakhil Hay Riad', c: [33.9635, -6.8685] },
            { n: 'مجمع الرياض', fr: 'Complexe Riad', c: [33.9520, -6.8790] },
            { n: 'المسيرة 2 تمارة', fr: 'Massira 2 Témara', c: [33.9340, -6.9060] },
            { n: 'سوق الجملة تمارة', fr: 'Marché de Gros Témara', c: [33.9275, -6.9155] }
        ]
    },
    '34': {
        title: 'سوق الجملة تمارة ⇄ الحي الجامعي العرفان',
        fr: 'Témara - Hay Riad - Hôpital Cheikh Zaid - Cité Universitaire Al Irfane',
        price: '6,5',
        type: 'city',
        stops: [
            { n: 'سوق الجملة تمارة', fr: 'Marché de Gros Témara', c: [33.9275, -6.9155] },
            { n: 'المسيرة تمارة', fr: 'Massira Témara', c: [33.9365, -6.9110] },
            { n: 'شارع النخيل (حي الرياض)', fr: 'Hay Riad', c: [33.9635, -6.8685] },
            { n: 'مستشفى الشيخ زايد', fr: 'Hôpital Cheikh Zaid', c: [33.9785, -6.8645] },
            { n: 'الحي الجامعي العرفان', fr: 'Cité Universitaire Al Irfane', c: [33.9845, -6.8620] }
        ]
    },
    '33': {
        title: 'باب الأحد ⇄ شاطئ القصبة (الصخيرات)',
        fr: 'Bab El Had - Akkari - Harhoura Plage - Sidi El Abed - Skhirat Plage Kasbah',
        price: '6,5',
        type: 'suburb',
        stops: [
            { n: 'باب الأحد', fr: 'Bab El Had', c: [34.0209, -6.8365] },
            { n: 'العكاري', fr: 'Akkari', c: [34.0145, -6.8545] },
            { n: 'حي المنزه', fr: 'Hay Al Menzeh', c: [33.9825, -6.8855] },
            { n: 'الهرهورة (الشاطئ)', fr: 'Harhoura Plage', c: [33.9480, -6.9180] },
            { n: 'سيدي العابد', fr: 'Sidi El Abed', c: [33.9120, -6.9680] },
            { n: 'الصخيرات المركز', fr: 'Skhirat Centre', c: [33.8540, -7.0320] },
            { n: 'شاطئ القصبة الصخيرات', fr: 'Plage Kasbah Skhirat', c: [33.8680, -7.0420] }
        ]
    },
    '8': {
        title: 'باب الأحد ⇄ عين عودة',
        fr: 'Bab El Had - Agdal - Kamra - Témara - Sidi Yahya Zaer - Ain El Aouda',
        price: '6,5',
        type: 'suburb',
        stops: [
            { n: 'باب الأحد', fr: 'Bab El Had', c: [34.0209, -6.8365] },
            { n: 'أكدال', fr: 'Agdal', c: [33.9985, -6.8495] },
            { n: 'القامرة', fr: 'Kamra', c: [33.9925, -6.8675] },
            { n: 'وسط تمارة', fr: 'Témara Centre', c: [33.9267, -6.9122] },
            { n: 'سيدي يحيى زعير', fr: 'Sidi Yahya Zaer', c: [33.8645, -6.8695] },
            { n: 'عين عودة', fr: 'Ain El Aouda', c: [33.8120, -6.7920] }
        ]
    },
    '21': {
        title: 'باب شالة ⇄ سلا الجديدة',
        fr: 'Bab Chellah - Salé Ville - Hay Salam - Laayayda - Sala Al Jadida',
        price: '5,5',
        type: 'city',
        stops: [
            { n: 'باب شالة', fr: 'Bab Chellah', c: [34.0175, -6.8315] },
            { n: 'قنطرة مولاي الحسن', fr: 'Pont Moulay Hassan', c: [34.0295, -6.8215] },
            { n: 'سلا المدينة (باب فاس)', fr: 'Salé Ville Bab Fès', c: [34.0410, -6.8120] },
            { n: 'حي السلام', fr: 'Hay Salam Salé', c: [34.0510, -6.7850] },
            { n: 'القرية (مدخل)', fr: 'Karia Salé', c: [34.0485, -6.7640] },
            { n: 'سلا الجديدة (المركز)', fr: 'Sala Al Jadida', c: [34.0450, -6.7420] }
        ]
    },
    '24U': {
        title: 'باب شالة ⇄ جامعة محمد الخامس سلا',
        fr: 'Bab Chellah - Salé Ville - Tabriquet - Université Mohammed V Salé',
        price: '5,5',
        type: 'city',
        stops: [
            { n: 'باب شالة', fr: 'Bab Chellah', c: [34.0175, -6.8315] },
            { n: 'قنطرة مولاي الحسن', fr: 'Pont Moulay Hassan', c: [34.0295, -6.8215] },
            { n: 'سلا المدينة', fr: 'Salé Ville', c: [34.0410, -6.8120] },
            { n: 'تابريكت', fr: 'Tabriquet', c: [34.0565, -6.7910] },
            { n: 'جامعة محمد الخامس سلا', fr: 'Université Mohammed V Salé', c: [34.0480, -6.7620] }
        ]
    },
    '9': {
        title: 'القرية سلا ⇄ أكدال',
        fr: 'Karia Salé - Hay Salam - Salé Ville - Bab El Had - Agdal',
        price: '5,5',
        type: 'city',
        stops: [
            { n: 'القرية سلا', fr: 'Karia Salé', c: [34.0550, -6.7680] },
            { n: 'حي السلام', fr: 'Hay Salam', c: [34.0510, -6.7850] },
            { n: 'سلا المدينة', fr: 'Salé Ville', c: [34.0410, -6.8120] },
            { n: 'قنطرة مولاي الحسن', fr: 'Pont Moulay Hassan', c: [34.0295, -6.8215] },
            { n: 'باب الأحد', fr: 'Bab El Had', c: [34.0209, -6.8365] },
            { n: 'أكدال', fr: 'Agdal', c: [33.9985, -6.8495] }
        ]
    },
    '201': {
        title: 'زردال ⇄ تكنوبوليس',
        fr: 'Zerdal - Karia - Sala Al Jadida - Technopolis Salé',
        price: '5,5',
        type: 'city',
        stops: [
            { n: 'زردال', fr: 'Zerdal', c: [34.0650, -6.7850] },
            { n: 'القرية', fr: 'Karia', c: [34.0550, -6.7680] },
            { n: 'سلا الجديدة', fr: 'Sala Al Jadida', c: [34.0450, -6.7420] },
            { n: 'تكنوبوليس سلا', fr: 'Technopolis Salé', c: [34.0490, -6.7280] }
        ]
    },
    '1': {
        title: 'باب شالة ⇄ بوقنادل',
        fr: 'Bab Chellah - Salé Ville - Tabriquet - Sidi Moussa - Bouknadel',
        price: '6,5',
        type: 'suburb',
        stops: [
            { n: 'باب شالة', fr: 'Bab Chellah', c: [34.0175, -6.8315] },
            { n: 'سلا المدينة', fr: 'Salé Ville', c: [34.0410, -6.8120] },
            { n: 'تابريكت', fr: 'Tabriquet', c: [34.0580, -6.7920] },
            { n: 'سيدي موسى', fr: 'Sidi Moussa', c: [34.0780, -6.7750] },
            { n: 'بوقنادل', fr: 'Bouknadel', c: [34.1250, -6.7380] }
        ]
    },
    '104': {
        title: 'حي الفتح ⇄ اليوسفية',
        fr: 'Hay El Fath - Kamra - Agdal - Bab Rouah - Youssoufia',
        price: '5,5',
        type: 'city',
        stops: [
            { n: 'حي الفتح', fr: 'Hay El Fath', c: [33.9840, -6.8920] },
            { n: 'القامرة', fr: 'Kamra', c: [33.9925, -6.8675] },
            { n: 'أكدال', fr: 'Agdal', c: [33.9985, -6.8495] },
            { n: 'باب الرواح', fr: 'Bab Rouah', c: [34.0110, -6.8390] },
            { n: 'اليوسفية', fr: 'Youssoufia', c: [33.9950, -6.8280] }
        ]
    },
    'T1': {
        title: '🚊 طرامواي T1: حي كريمة سلا ⇄ مدينة العرفان',
        fr: 'Tramway L1 Hay Karima - Tabriquet - Gare Salé Ville - Pont Hassan 2 - Gare Rabat Ville - Agdal - Madinat Al Irfane',
        price: '6,0',
        type: 'tram',
        isTram: true,
        stops: [
            { n: 'حي كريمة (سلا)', fr: 'Hay Karima Salé', c: [34.0595, -6.7915] },
            { n: 'تابريكت', fr: 'Tabriquet', c: [34.0525, -6.7995] },
            { n: 'محطة سلا المدينة', fr: 'Gare Salé Ville', c: [34.0405, -6.8125] },
            { n: 'باب لمريسة', fr: 'Bab Lamrissa', c: [34.0355, -6.8185] },
            { n: 'قنطرة الحسن الثاني', fr: 'Pont Hassan II', c: [34.0285, -6.8225] },
            { n: 'ساحة الجولان', fr: 'Place Al Joulane', c: [34.0195, -6.8335] },
            { n: 'محطة الرباط المدينة', fr: 'Gare Rabat Ville', c: [34.0160, -6.8365] },
            { n: 'باب الرواح', fr: 'Bab Rouah', c: [34.0105, -6.8395] },
            { n: 'أكدال (شارع فرنسا)', fr: 'Agdal Avenue de France', c: [33.9985, -6.8495] },
            { n: 'مدينة العرفان', fr: 'Madinat Al Irfane', c: [33.9845, -6.8620] }
        ]
    },
    'T2': {
        title: '🚊 طرامواي T2: مولاي إسماعيل سلا ⇄ مستشفى مولاي يوسف',
        fr: 'Tramway L2 Moulay Ismail - Hay Salam - Gare Salé Ville - Bab El Had - Place Russie - Hôpital Moulay Youssef Akkari',
        price: '6,0',
        type: 'tram',
        isTram: true,
        stops: [
            { n: 'مولاي إسماعيل (سلا)', fr: 'Moulay Ismail Salé', c: [34.0550, -6.7740] },
            { n: 'حي السلام', fr: 'Hay Salam', c: [34.0490, -6.7870] },
            { n: 'محطة سلا المدينة', fr: 'Gare Salé Ville', c: [34.0405, -6.8125] },
            { n: 'باب الأحد', fr: 'Bab El Had', c: [34.0209, -6.8365] },
            { n: 'ساحة روسيا', fr: 'Place de Russie', c: [34.0155, -6.8485] },
            { n: 'مستشفى مولاي يوسف (العكاري)', fr: 'Hôpital Moulay Youssef Akkari', c: [34.0120, -6.8575] }
        ]
    }
};

db.ref('calibrated_stops').on('value', (snap) => {
    const calData = snap.val() || {};
    Object.keys(calData).forEach(lineCode => {
        if (allAlsaLines[lineCode]) {
            Object.keys(calData[lineCode]).forEach(idxStr => {
                const idx = parseInt(idxStr);
                const pt = calData[lineCode][idxStr];
                if (allAlsaLines[lineCode].stops[idx] && pt && pt.lat && pt.lng) {
                    allAlsaLines[lineCode].stops[idx].c = [pt.lat, pt.lng];
                }
            });
        }
    });
});

function normalizeText(str) {
    return (str || '')
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/temara/g, 'تماره')
        .replace(/tamesna/g, 'تامسنا')
        .replace(/agdal|akdal/g, 'اكدال')
        .replace(/bab el had|bab lhad|babalhad/g, 'باب الاحد')
        .replace(/bab chellah|bab challa/g, 'باب شاله')
        .replace(/bab rouah/g, 'باب الرواح')
        .replace(/hay riad|hay ryad/g, 'حي الرياض')
        .replace(/irfane|al irfane|madinat al irfane/g, 'العرفان')
        .replace(/kamra|qamra/g, 'القامره')
        .replace(/sale ville|sale/g, 'سلا')
        .replace(/sala al jadida|sala jadida/g, 'سلا الجديده')
        .replace(/tabriquet/g, 'تابريكت')
        .replace(/hay salam/g, 'حي السلام')
        .replace(/karia/g, 'القريه')
        .replace(/technopolis/g, 'تكنوبوليس')
        .replace(/harhoura/g, 'الهرهوره')
        .replace(/skhirat/g, 'الصخيرات')
        .replace(/ain aouda|ain el aouda/g, 'عين عوده')
        .replace(/sidi yahya/g, 'سيدي يحيي')
        .replace(/bouknadel/g, 'بوقنادل')
        .replace(/akkari|3akari/g, 'العكاري')
        .replace(/youssoufia/g, 'اليوسفيه')
        .replace(/hay el fath|fath/g, 'حي الفتح')
        .replace(/cym|menzeh/g, 'المنزه')
        .trim();
}

function populateStopsDatalist() {
    const dl = document.getElementById('stopsDatalist');
    const seen = new Set();
    Object.values(allAlsaLines).forEach(line => {
        line.stops.forEach(st => {
            const label = `${st.n} (${st.fr})`;
            if (!seen.has(label)) {
                seen.add(label);
                const opt = document.createElement('option');
                opt.value = label;
                dl.appendChild(opt);
            }
        });
    });
}
populateStopsDatalist();

let activeLine = '301';
let isReversed = false;
let favorites = JSON.parse(localStorage.getItem('toubissi_favs') || '[]');
let routeLine = null;
let busMarker = null;
let liveBusMarkers = {};
let radarMarkers = [];
let stopMarkers = [];
let userMarker = null;
let roadPath = [];
let sharing = false;
let watchId = null;
let hasRealLiveBus = false;
let currentAlertRef = null;
let currentLiveRef = null;
let alarmStop = null;
let radarMode = false;
let liteMode = false;
let lastFocusedPlannerInput = document.getElementById('fromInput');

document.getElementById('fromInput').addEventListener('focus', e => lastFocusedPlannerInput = e.target);
document.getElementById('toInput').addEventListener('focus', e => lastFocusedPlannerInput = e.target);

document.querySelectorAll('.chip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        if (!document.getElementById('fromInput').value) {
            document.getElementById('fromInput').value = btn.dataset.fill;
            document.getElementById('toInput').focus();
        } else if (!document.getElementById('toInput').value) {
            document.getElementById('toInput').value = btn.dataset.fill;
        } else {
            lastFocusedPlannerInput.value = btn.dataset.fill;
        }
    });
});

document.getElementById('btnSwapTrip').addEventListener('click', () => {
    const f = document.getElementById('fromInput');
    const t = document.getElementById('toInput');
    const tmp = f.value; f.value = t.value; t.value = tmp;
});

document.getElementById('btnUseMyPos').addEventListener('click', () => {
    navigator.geolocation.getCurrentPosition(pos => {
        const uLat = pos.coords.latitude, uLng = pos.coords.longitude;
        let closest = null, minDist = Infinity;
        Object.values(allAlsaLines).forEach(line => {
            line.stops.forEach(st => {
                const d = map.distance([uLat, uLng], st.c);
                if (d < minDist) { minDist = d; closest = st; }
            });
        });
        if (closest) document.getElementById('fromInput').value = `${closest.n} (${closest.fr})`;
    }, () => alert('فعل GPS فالتليفون باش نحددو موقعك تلقائياً!'));
});

const busIcon = L.divIcon({
    html: '<div style="background:#0284c7;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:19px;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.4);">🚌</div>',
    className: '', iconSize: [36, 36], iconAnchor: [18, 18]
});
const tramIcon = L.divIcon({
    html: '<div style="background:#7c3aed;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:19px;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.4);">🚊</div>',
    className: '', iconSize: [36, 36], iconAnchor: [18, 18]
});
const liveBusIcon = L.divIcon({
    html: '<div style="background:#dc2626;color:white;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;border:3px solid #fef08a;box-shadow:0 0 15px rgba(220,38,38,0.85);">🚌</div>',
    className: '', iconSize: [40, 40], iconAnchor: [20, 20]
});
const stopIcon = L.divIcon({
    html: '<div style="background:#ffffff;width:11px;height:11px;border-radius:50%;border:3px solid #0284c7;"></div>',
    className: '', iconSize: [11, 11], iconAnchor: [5, 5]
});

const linesBar = document.getElementById('linesBar');
function renderLineButtons(filterText = '') {
    linesBar.innerHTML = '';
    const q = normalizeText(filterText);
    const sortedKeys = Object.keys(allAlsaLines).sort((a, b) => {
        return (favorites.includes(a) ? -1 : 1) - (favorites.includes(b) ? -1 : 1);
    });

    sortedKeys.forEach(code => {
        const line = allAlsaLines[code];
        const searchable = normalizeText(`${code} ${line.title} ${line.fr} ${line.stops.map(s => s.n + ' ' + s.fr).join(' ')}`);
        if (!q || searchable.includes(q)) {
            const isFav = favorites.includes(code);
            const btn = document.createElement('button');
            btn.className = 'line-btn' + (code === activeLine ? ' active' : '') + (isFav ? ' fav-line' : '') + (line.isTram ? ' tram-line' : '');
            btn.dataset.line = code;
            btn.style.flexShrink = '0';

            const isAr = currentLang === 'ar';
            const prefix = line.isTram ? '🚊 ' + code : (currentLang === 'fr' ? 'Ligne ' + code : (currentLang === 'en' ? 'Line ' + code : 'خط ' + code));
            const destShort = isAr
                ? line.title.split('⇄')[1].trim()
                : (line.stops[line.stops.length - 1].fr || line.title.split('⇄')[1].trim());
            btn.innerText = `${isFav ? '⭐ ' : ''}${prefix} (${destShort})`;

            btn.addEventListener('click', () => { isReversed = false; selectLine(code); });
            linesBar.appendChild(btn);
        }
    });
}
document.getElementById('lineSearch').addEventListener('input', (e) => renderLineButtons(e.target.value));

async function drawRealRoadRoute(stops, lineType = 'city') {
    const fallbackCoords = stops.map(s => s.c);
    try {
        const coordsQuery = stops.map(s => `${s.c[1]},${s.c[0]}`).join(';');
        const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordsQuery}?overview=full&geometries=geojson`);
        const data = await res.json();
        if (data.routes && data.routes[0]) {
            roadPath = data.routes[0].geometry.coordinates.map(pt => [pt[1], pt[0]]);
            const distKm = (data.routes[0].distance / 1000).toFixed(1);
            document.getElementById('lineMeta').innerText += ` • ${distKm} km`;
        } else {
            roadPath = fallbackCoords;
        }
    } catch (e) {
        roadPath = fallbackCoords;
    }

    const lineColor = lineType === 'tram' ? '#7c3aed' : (lineType === 'suburb' ? '#1e3a8a' : '#0284c7');
    if (routeLine) map.removeLayer(routeLine);
    routeLine = L.polyline(roadPath, { color: lineColor, weight: 5, opacity: 0.9 }).addTo(map);
    map.fitBounds(routeLine.getBounds(), { padding: [55, 55] });
    if (busMarker && !hasRealLiveBus) busMarker.setLatLng(roadPath[0]);
}

function triggerStopAlarm(stopName) {
    if (navigator.vibrate) navigator.vibrate([500, 200, 500, 200, 800]);
    try {
        if ('speechSynthesis' in window) {
            const utter = new SpeechSynthesisUtterance(`انتباه، قربتي لمحطة ${stopName}`);
            utter.lang = 'ar-SA';
            window.speechSynthesis.speak(utter);
        }
    } catch (e) {}
    alert(`🔔 وصلتي لمحطتك: "${stopName}"! وجّد راسك باش تنزل.`);
    alarmStop = null;
    document.querySelectorAll('.stop-tag').forEach(el => el.classList.remove('alarm-set'));
}

function checkStopAlarm(currentLatLng) {
    if (!alarmStop) return;
    if (map.distance(currentLatLng, alarmStop.c) <= 300) triggerStopAlarm(alarmStop.n);
}

function renderLiteTimeline(stops, activeIdx = 0) {
    const container = document.getElementById('liteTimeline');
    const isAr = currentLang === 'ar';
    container.innerHTML = `<div style="font-size:12px; font-weight:bold; margin-bottom:10px; color:var(--primary);">⚡ Lite Mode:</div>` +
        stops.map((s, idx) => `
            <div class="lite-step ${idx === activeIdx ? 'bus-here' : ''}">
                <div>
                    <div style="font-weight:bold; font-size:13px;">${idx + 1}. ${isAr ? s.n : s.fr} ${idx === activeIdx ? '🚌' : ''}</div>
                    <div style="font-size:11px; opacity:0.75;">${isAr ? s.fr : s.n}</div>
                </div>
            </div>
        `).join('');
}

function subscribeToLineFirebase(code) {
    if (currentAlertRef) currentAlertRef.off();
    if (currentLiveRef) currentLiveRef.off();

    Object.values(liveBusMarkers).forEach(m => map.removeLayer(m));
    liveBusMarkers = {};
    hasRealLiveBus = false;

    currentAlertRef = db.ref(`lines/${code}/alert`);
    currentAlertRef.on('value', (snap) => {
        const data = snap.val();
        if (data && (Date.now() - data.ts < 45 * 60 * 1000)) {
            const minsAgo = Math.max(1, Math.round((Date.now() - data.ts) / 60000));
            document.getElementById('alertText').innerText = `📣 (${minsAgo}m): ${data.msg}`;
        }
    });

    currentLiveRef = db.ref(`lines/${code}/live_buses`);
    currentLiveRef.on('value', (snap) => {
        const buses = snap.val() || {};
        const now = Date.now();
        let activeCount = 0;

        Object.keys(liveBusMarkers).forEach(uid => {
            if (!buses[uid] || now - buses[uid].ts > 10 * 60 * 1000) {
                map.removeLayer(liveBusMarkers[uid]);
                delete liveBusMarkers[uid];
            }
        });

        Object.keys(buses).forEach(uid => {
            const b = buses[uid];
            if (now - b.ts <= 10 * 60 * 1000) {
                activeCount++;
                checkStopAlarm([b.lat, b.lng]);
                if (liveBusMarkers[uid]) liveBusMarkers[uid].setLatLng([b.lat, b.lng]);
                else {
                    liveBusMarkers[uid] = L.marker([b.lat, b.lng], { icon: liveBusIcon })
                        .addTo(map).bindPopup(`<b>🔴 LIVE!</b><br>${code}`);
                }
            }
        });

        const etaEl = document.getElementById('etaVal');
        if (activeCount > 0) {
            hasRealLiveBus = true;
            if (busMarker) map.removeLayer(busMarker);
            etaEl.innerText = `🔴 LIVE (${activeCount})`;
            etaEl.classList.add('live-active');
        } else {
            hasRealLiveBus = false;
            etaEl.classList.remove('live-active');
            etaEl.innerText = `${Math.floor(Math.random() * 5) + 2} ${currentLang === 'ar' ? 'دق' : 'min'}`;
            if (busMarker && !map.hasLayer(busMarker)) busMarker.addTo(map);
        }
    });
}

function applySmartTheme(lineType) {
    document.body.classList.remove('mode-city', 'mode-suburb', 'mode-tram');
    const meta = document.getElementById('themeMeta');
    if (lineType === 'tram') { document.body.classList.add('mode-tram'); if (meta) meta.content = '#7c3aed'; }
    else if (lineType === 'suburb') { document.body.classList.add('mode-suburb'); if (meta) meta.content = '#1e3a8a'; }
    else { document.body.classList.add('mode-city'); if (meta) meta.content = '#0284c7'; }
}

function selectLine(code) {
    if (!allAlsaLines[code]) code = '301';
    activeLine = code;
    alarmStop = null;
    document.querySelectorAll('.line-btn').forEach(b => b.classList.toggle('active', b.dataset.line === code));
    document.querySelectorAll('.crowd-btn').forEach(b => b.classList.remove('selected'));

    const info = allAlsaLines[code];
    applySmartTheme(info.type || 'city');

    const isAr = currentLang === 'ar';
    const currentStops = isReversed ? [...info.stops].reverse() : info.stops;
    const firstStopName = isAr ? currentStops[0].n : currentStops[0].fr;
    const lastStopName = isAr ? currentStops[currentStops.length - 1].n : currentStops[currentStops.length - 1].fr;
    const displayTitle = `${firstStopName} ⇄ ${lastStopName}`;
    const lineLabel = info.isTram
        ? (isAr ? `🚊 طرامواي ${code}: ` : `🚊 Tram ${code}: `)
        : (currentLang === 'fr' ? `Ligne ${code}: ` : (currentLang === 'en' ? `Line ${code}: ` : `الخط ${code}: `));
    const hr = new Date().getHours();
    const serviceStatus = (hr >= 23 || hr < 6) ? ' • 🔴 06:00-22:30' : ' • 🟢 ON';

    document.getElementById('btnFav').innerText = favorites.includes(code) ? '⭐' : '☆';
    document.getElementById('lineName').innerText = `${lineLabel}${displayTitle}`;
    document.getElementById('lineMeta').innerText = `${info.price} DH${serviceStatus}`;
    document.getElementById('etaVal').innerText = `${Math.floor(Math.random() * 5) + 2} ${isAr ? 'دق' : 'min'}`;
    document.getElementById('alertText').innerText = `📢 ${currentStops.map(s => isAr ? s.n : s.fr).join(' ➔ ')}`;

    const stopsContainer = document.getElementById('stopsList');
    stopsContainer.innerHTML = '';
    currentStops.forEach((s, i) => {
        const tag = document.createElement('span');
        tag.className = 'stop-tag';
        const sLabel = isAr ? s.n : s.fr;
        tag.innerText = `${i + 1}. ${sLabel}`;
        tag.addEventListener('click', () => {
            document.querySelectorAll('.stop-tag').forEach(el => el.classList.remove('alarm-set'));
            if (alarmStop && alarmStop.n === s.n) {
                alarmStop = null;
            } else {
                alarmStop = s;
                tag.classList.add('alarm-set');
                tag.innerText = `🔔 ${i + 1}. ${sLabel}`;
            }
        });
        stopsContainer.appendChild(tag);
    });

    renderLiteTimeline(currentStops, 0);

    if (busMarker) map.removeLayer(busMarker);
    stopMarkers.forEach(m => map.removeLayer(m));
    stopMarkers = [];

    currentStops.forEach(s => {
        const m = L.marker(s.c, { icon: stopIcon }).addTo(map).bindPopup(`<b>${isAr ? s.n : s.fr}</b><br><small>${isAr ? s.fr : s.n}</small><br>${code}`);
        stopMarkers.push(m);
    });

    busMarker = L.marker(currentStops[0].c, { icon: info.isTram ? tramIcon : busIcon }).addTo(map);
    step = 0;
    drawRealRoadRoute(currentStops, info.type || 'city');
    subscribeToLineFirebase(code);
}

// تصحيح محطة
document.getElementById('btnCalibrateStop').addEventListener('click', () => {
    const info = allAlsaLines[activeLine];
    const lbl = document.getElementById('calLineLabel');
    if (lbl) lbl.innerText = activeLine;
    document.getElementById('calStopSelect').innerHTML = info.stops.map((s, idx) => `<option value="${idx}">${idx + 1}. ${s.n} (${s.fr})</option>`).join('');
    document.getElementById('calibrateModal').style.display = 'flex';
});

document.getElementById('btnSaveCalibrate').addEventListener('click', () => {
    const stopIdx = parseInt(document.getElementById('calStopSelect').value);
    navigator.geolocation.getCurrentPosition(pos => {
        const lat = pos.coords.latitude, lng = pos.coords.longitude;
        db.ref(`calibrated_stops/${activeLine}/${stopIdx}`).set({ lat, lng, uid: myUserId, ts: Date.now() });
        allAlsaLines[activeLine].stops[stopIdx].c = [lat, lng];
        addPoints(20);
        document.getElementById('calibrateModal').style.display = 'none';
        selectLine(activeLine);
        alert('✅ +20 pts!');
    }, () => alert('Enable GPS!'), { enableHighAccuracy: true });
});

// Lite Mode
document.getElementById('btnLiteMode').addEventListener('click', function() {
    liteMode = !liteMode;
    this.classList.toggle('active', liteMode);
    document.getElementById('map').style.display = liteMode ? 'none' : 'block';
    document.getElementById('liteTimeline').style.display = liteMode ? 'block' : 'none';
    closeDrawer();
    if (!liteMode) setTimeout(() => map.invalidateSize(), 100);
});

// الرادار
document.getElementById('btnRadar').addEventListener('click', function() {
    radarMode = !radarMode;
    this.classList.toggle('active', radarMode);
    radarMarkers.forEach(m => map.removeLayer(m));
    radarMarkers = [];
    closeDrawer();

    if (radarMode) {
        db.ref('lines').once('value', snap => {
            const allLinesData = snap.val() || {};
            const now = Date.now();
            let totalLive = 0;
            Object.keys(allLinesData).forEach(lineCode => {
                const buses = allLinesData[lineCode].live_buses || {};
                Object.values(buses).forEach(b => {
                    if (now - b.ts <= 10 * 60 * 1000) {
                        totalLive++;
                        radarMarkers.push(L.marker([b.lat, b.lng], { icon: liveBusIcon }).addTo(map).bindPopup(`<b>🔴 ${lineCode} LIVE</b>`));
                    }
                });
            });
            map.setView([33.9650, -6.8650], 11);
            document.getElementById('alertText').innerText = `👁️ Radar: ${totalLive} LIVE`;
        });
    } else {
        selectLine(activeLine);
    }
});

document.getElementById('btnFav').addEventListener('click', () => {
    if (favorites.includes(activeLine)) favorites = favorites.filter(f => f !== activeLine);
    else favorites.push(activeLine);
    localStorage.setItem('toubissi_favs', JSON.stringify(favorites));
    document.getElementById('btnFav').innerText = favorites.includes(activeLine) ? '⭐' : '☆';
    renderLineButtons(document.getElementById('lineSearch').value);
});

document.getElementById('btnReverse').addEventListener('click', () => {
    isReversed = !isReversed;
    selectLine(activeLine);
});

let step = 0;
setInterval(() => {
    if (sharing || hasRealLiveBus || roadPath.length < 2) return;
    step = (step + 1) % roadPath.length;
    if (busMarker) {
        busMarker.setLatLng(roadPath[step]);
        checkStopAlarm(roadPath[step]);
    }
}, 450);

document.querySelectorAll('.crowd-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.crowd-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        db.ref(`lines/${activeLine}/alert`).set({ msg: btn.dataset.crowd, ts: Date.now(), uid: myUserId });
        addPoints(5);
    });
});

document.getElementById('btnNearMe').addEventListener('click', () => {
    closeDrawer();
    navigator.geolocation.getCurrentPosition(pos => {
        const uLat = pos.coords.latitude, uLng = pos.coords.longitude;
        if (userMarker) map.removeLayer(userMarker);
        userMarker = L.circleMarker([uLat, uLng], { radius: 9, color: '#16a34a', fillColor: '#22c55e', fillOpacity: 0.9 }).addTo(map).bindPopup('📍').openPopup();

        let closest = null, minDist = Infinity, bestLine = '301';
        Object.keys(allAlsaLines).forEach(code => {
            allAlsaLines[code].stops.forEach(st => {
                const d = map.distance([uLat, uLng], st.c);
                if (d < minDist) { minDist = d; closest = st; bestLine = code; }
            });
        });

        if (closest) {
            isReversed = false;
            selectLine(bestLine);
            map.setView(closest.c, 15);
            const distText = minDist > 1000 ? `${(minDist / 1000).toFixed(1)} km` : `${Math.round(minDist)} m`;
            document.getElementById('alertText').innerText = `📍 ${currentLang === 'ar' ? closest.n : closest.fr} (${distText}) — ${bestLine}`;
        }
    }, () => alert('Enable GPS!'));
});

document.getElementById('btnWhatsapp').addEventListener('click', () => {
    const text = `🛡️ Toubissi: ${allAlsaLines[activeLine].title} - ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
});

// فتح النوافذ
document.getElementById('btnGuide').addEventListener('click', () => { closeDrawer(); document.getElementById('guideModal').style.display = 'flex'; });
document.getElementById('btnOpenHelp').addEventListener('click', () => document.getElementById('helpModal').style.display = 'flex');
const openHelpDrawer = document.getElementById('btnOpenHelpDrawer');
if (openHelpDrawer) openHelpDrawer.addEventListener('click', () => { closeDrawer(); document.getElementById('helpModal').style.display = 'flex'; });
document.getElementById('btnAbout').addEventListener('click', () => { closeDrawer(); document.getElementById('aboutModal').style.display = 'flex'; });
document.querySelectorAll('.close-modal').forEach(b => b.addEventListener('click', () => document.querySelectorAll('.modal').forEach(m => {
    if (m.id === 'welcomeModal' && document.body.classList.contains('auth-locked')) return;
    m.style.display = 'none';
})));
document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.modal').forEach(m => {
        if (m.id === 'welcomeModal' && document.body.classList.contains('auth-locked')) return;
        m.style.display = 'none';
    });
    isReversed = false;
    selectLine(b.dataset.goto);
}));

document.getElementById('btnShareAppLink').addEventListener('click', () => {
    const msg = `🚌 Toubissi: ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
});

document.getElementById('btnSendFeedback').addEventListener('click', () => {
    const txt = document.getElementById('feedbackInput').value.trim();
    if (!txt) return;
    db.ref('developer_feedback').push({ msg: txt, uid: myUserId, ts: Date.now() });
    document.getElementById('feedbackInput').value = '';
    alert('✅ Sent!');
});

// مخطط الرحلات
document.getElementById('btnPlanTrip').addEventListener('click', () => {
    const fromRaw = document.getElementById('fromInput').value.trim();
    const toRaw = document.getElementById('toInput').value.trim();
    const resBox = document.getElementById('plannerResult');
    if (!fromRaw || !toRaw) {
        resBox.style.display = 'block';
        resBox.innerHTML = '⚠️ Write Departure and Arrival.';
        return;
    }

    const fromClean = normalizeText(fromRaw.split('(')[0]);
    const toClean = normalizeText(toRaw.split('(')[0]);
    let directMatches = [];
    Object.keys(allAlsaLines).forEach(code => {
        const line = allAlsaLines[code];
        const blob = normalizeText(`${line.title} ${line.fr} ${line.stops.map(s => s.n + ' ' + s.fr).join(' ')}`);
        if (blob.includes(fromClean) && blob.includes(toClean)) directMatches.push({ code, line });
    });

    resBox.style.display = 'block';
    if (directMatches.length > 0) {
        resBox.innerHTML = directMatches.map(m => `
            <div style="margin-bottom:6px; padding-bottom:6px; border-bottom:1px dashed #86efac;">
                ✅ <b>${m.code}:</b> ${currentLang === 'ar' ? m.line.title : m.line.fr} (${m.line.price} DH)
                <button onclick="document.getElementById('guideModal').style.display='none'; selectLine('${m.code}')" style="background:#16a34a;color:white;border:none;padding:3px 9px;border-radius:6px;font-weight:bold;cursor:pointer;">🗺️</button>
            </div>
        `).join('');
        return;
    }

    resBox.innerHTML = `ℹ️ Try hub stops: <b>Bab El Had / Agdal / Gare Salé Ville</b>.`;
});

// التضامن
document.querySelectorAll('.q-help-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const input = document.getElementById('helpMsgInput');
        input.value = btn.dataset.prefix + input.value;
        input.focus();
    });
});
document.getElementById('btnPublishHelp').addEventListener('click', () => {
    const line = document.getElementById('helpLineInput').value.trim() || activeLine;
    const msg = document.getElementById('helpMsgInput').value.trim();
    if (!msg) return;
    db.ref('help_feed').push({ line, msg, ts: Date.now() });
    addPoints(10);
    document.getElementById('helpMsgInput').value = '';
});
db.ref('help_feed').limitToLast(15).on('value', (snap) => {
    const feedEl = document.getElementById('helpFeed');
    const items = [];
    snap.forEach(child => items.push(child.val()));
    items.reverse();
    feedEl.innerHTML = items.length === 0 ? '<div style="font-size:11px;color:#64748b;">—</div>' :
        items.map(item => `<div class="help-card"><div class="help-card-header"><span>🚌 ${item.line}</span></div><div>${item.msg}</div></div>`).join('');
});

// البث المباشر GPS
let wakeLock = null;
async function requestWakeLock() {
    try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) {}
}
document.getElementById('shareBtn').addEventListener('click', function() {
    const dict = i18n[currentLang] || i18n.ar;
    if (!sharing) {
        if (!navigator.geolocation) return alert('GPS not supported');
        sharing = true;
        const busRef = db.ref(`lines/${activeLine}/live_buses/${myUserId}`);
        busRef.onDisconnect().remove();
        requestWakeLock();
        this.classList.add('active-share');
        this.innerText = dict.stopShareBtn;
        addPoints(15);

        watchId = navigator.geolocation.watchPosition(pos => {
            const lat = pos.coords.latitude, lng = pos.coords.longitude;
            busRef.set({ lat, lng, ts: Date.now() });
            checkStopAlarm([lat, lng]);
            map.setView([lat, lng], 15);
        }, () => {
            sharing = false;
            this.classList.remove('active-share');
            this.innerText = dict.shareBtn;
        }, { enableHighAccuracy: true, maximumAge: 4000 });
    } else {
        sharing = false;
        if (watchId !== null) navigator.geolocation.clearWatch(watchId);
        if (wakeLock) { wakeLock.release(); wakeLock = null; }
        db.ref(`lines/${activeLine}/live_buses/${myUserId}`).remove();
        this.classList.remove('active-share');
        this.innerText = dict.shareBtn;
        selectLine(activeLine);
    }
});

// الوضع الليلي
const darkBtn = document.getElementById('btnDarkMode');
if (localStorage.getItem('toubissi_dark') === '1') {
    document.body.classList.add('dark');
}
darkBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    localStorage.setItem('toubissi_dark', document.body.classList.contains('dark') ? '1' : '0');
    closeDrawer();
});

// تشغيل التطبيق
syncTermsGate();
applyLanguage(currentLang);
