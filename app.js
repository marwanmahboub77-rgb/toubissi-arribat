// 1. إعدادات الربط الحي مع Firebase Realtime Database + التسجيل الخفي المحمي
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

let myUserId = localStorage.getItem('toubissi_uid');
if (!myUserId) {
    myUserId = 'user_' + Math.random().toString(36).substring(2, 10);
    localStorage.setItem('toubissi_uid', myUserId);
}

// التسجيل الخفي التلقائي لحماية قاعدة البيانات
firebase.auth().signInAnonymously().catch((err) => {
    console.warn("Auth warning:", err.message);
});
firebase.auth().onAuthStateChanged((user) => {
    if (user) {
        myUserId = user.uid;
        localStorage.setItem('toubissi_uid', myUserId);
    }
});

// نظام النقاط والرتب (Gamification)
let userPoints = parseInt(localStorage.getItem('toubissi_points') || '0');
function updateRankBadge() {
    let icon = '🚶';
    let title = 'راكب جديد';
    if (userPoints >= 200) { icon = '👑'; title = 'قبطان الخط'; }
    else if (userPoints >= 50) { icon = '🚌'; title = 'مساهم نشيط'; }
    const badge = document.getElementById('userRankBadge');
    badge.innerText = `${icon} ${userPoints}`;
    badge.title = `${title} (${userPoints} نقطة)`;
}
function addPoints(pts) {
    userPoints += pts;
    localStorage.setItem('toubissi_points', userPoints);
    updateRankBadge();
}
updateRankBadge();

// 2. إعداد الخريطة
const map = L.map('map', { zoomControl: false }).setView([33.9650, -6.8650], 11);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

// 3. قاعدة بيانات الخطوط بالمسارات والمحطات الحقيقية (الرباط - سلا - تمارة - تامسنا + الطرامواي)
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
        fr: 'Témara - Hay Riad - Hôpital Cheikh Zaid - Cité Universitaire Al Irfane Madinat Al Irfane',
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

// تحميل الإحداثيات المصححة من أرض الواقع من Firebase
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

// توحيد النصوص (عربي / فرنسي / دارجة)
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
    const tmp = f.value;
    f.value = t.value;
    t.value = tmp;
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
        if (closest) {
            document.getElementById('fromInput').value = `${closest.n} (${closest.fr})`;
        }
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
        const aFav = favorites.includes(a) ? -1 : 1;
        const bFav = favorites.includes(b) ? -1 : 1;
        return aFav - bFav;
    });

    sortedKeys.forEach(code => {
        const line = allAlsaLines[code];
        const searchable = normalizeText(`${code} ${line.title} ${line.fr} ${line.stops.map(s => s.n + ' ' + s.fr).join(' ')}`);
        if (!q || searchable.includes(q)) {
            const isFav = favorites.includes(code);
            const btn = document.createElement('button');
            btn.className = 'line-btn' + (code === activeLine ? ' active' : '') + (isFav ? ' fav-line' : '') + (line.isTram ? ' tram-line' : '');
            btn.dataset.line = code;
            const destShort = line.title.split('⇄')[1].trim();
            btn.innerText = `${isFav ? '⭐ ' : ''}${line.isTram ? '🚊 ' + code : 'خط ' + code} (${destShort})`;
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
            document.getElementById('lineMeta').innerText += ` • المسافة: ${distKm} كلم`;
        } else {
            roadPath = fallbackCoords;
        }
    } catch (e) {
        roadPath = fallbackCoords;
    }

    const lineColor = lineType === 'tram' ? '#7c3aed' : (lineType === 'suburb' ? '#1e3a8a' : '#0284c7');
    if (routeLine) map.removeLayer(routeLine);
    routeLine = L.polyline(roadPath, {
        color: lineColor,
        weight: 5,
        opacity: 0.9
    }).addTo(map);
    map.fitBounds(routeLine.getBounds(), { padding: [45, 45] });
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
    const dist = map.distance(currentLatLng, alarmStop.c);
    if (dist <= 300) triggerStopAlarm(alarmStop.n);
}

function renderLiteTimeline(stops, activeIdx = 0) {
    const container = document.getElementById('liteTimeline');
    container.innerHTML = `<div style="font-size:12px; font-weight:bold; margin-bottom:10px; color:var(--primary);">⚡ وضع توفير الباتري والإنترنت — مسار المحطات:</div>` +
        stops.map((s, idx) => `
            <div class="lite-step ${idx === activeIdx ? 'bus-here' : ''}">
                <div>
                    <div style="font-weight:bold; font-size:13px;">${idx + 1}. ${s.n} ${idx === activeIdx ? '🚌 (الطوبيس هنا)' : ''}</div>
                    <div style="font-size:11px; opacity:0.75;">${s.fr}</div>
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
            document.getElementById('alertText').innerText = `📣 تبليغ مباشر (منذ ${minsAgo} دق): ${data.msg}`;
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
                if (liveBusMarkers[uid]) {
                    liveBusMarkers[uid].setLatLng([b.lat, b.lng]);
                } else {
                    liveBusMarkers[uid] = L.marker([b.lat, b.lng], { icon: liveBusIcon })
                        .addTo(map)
                        .bindPopup(`<b>🔴 بث مباشر حقيقي!</b><br>خط ${code} (من راكب داخل الحافلة)`);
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
            etaEl.innerText = `${Math.floor(Math.random() * 5) + 2} دق`;
            if (busMarker && !map.hasLayer(busMarker)) busMarker.addTo(map);
        }
    });
}

function applySmartTheme(lineType) {
    document.body.classList.remove('mode-city', 'mode-suburb', 'mode-tram');
    const meta = document.getElementById('themeMeta');
    if (lineType === 'tram') {
        document.body.classList.add('mode-tram');
        if (meta) meta.content = '#7c3aed';
    } else if (lineType === 'suburb') {
        document.body.classList.add('mode-suburb');
        if (meta) meta.content = '#1e3a8a';
    } else {
        document.body.classList.add('mode-city');
        if (meta) meta.content = '#0284c7';
    }
}

function selectLine(code) {
    if (!allAlsaLines[code]) code = '301';
    activeLine = code;
    alarmStop = null;
    document.querySelectorAll('.line-btn').forEach(b => b.classList.toggle('active', b.dataset.line === code));
    document.querySelectorAll('.crowd-btn').forEach(b => b.classList.remove('selected'));

    const info = allAlsaLines[code];
    applySmartTheme(info.type || 'city');

    const currentStops = isReversed ? [...info.stops].reverse() : info.stops;
    const parts = info.title.split('⇄');
    const displayTitle = isReversed ? `${parts[1].trim()} ⇄ ${parts[0].trim()}` : info.title;

    // فحص توقيت الخدمة (06:00 - 22:30)
    const hr = new Date().getHours();
    const serviceStatus = (hr >= 23 || hr < 6) ? ' • 🔴 خارج توقيت العمل (06:00-22:30)' : ' • 🟢 خدام دابا';

    document.getElementById('btnFav').innerText = favorites.includes(code) ? '⭐' : '☆';
    document.getElementById('lineName').innerText = `${info.isTram ? '' : 'الخط ' + code + ': '}${displayTitle}`;
    document.getElementById('lineMeta').innerText = `وجد ${info.price} دراهم صرف${serviceStatus}`;
    document.getElementById('etaVal').innerText = `${Math.floor(Math.random() * 5) + 2} دق`;
    document.getElementById('alertText').innerText = `📢 المسار: ${currentStops.map(s => s.n).join(' ➔ ')}`;

    const stopsContainer = document.getElementById('stopsList');
    stopsContainer.innerHTML = '';
    currentStops.forEach((s, i) => {
        const tag = document.createElement('span');
        tag.className = 'stop-tag';
        tag.innerText = `${i + 1}. ${s.n}`;
        tag.addEventListener('click', () => {
            document.querySelectorAll('.stop-tag').forEach(el => el.classList.remove('alarm-set'));
            if (alarmStop && alarmStop.n === s.n) {
                alarmStop = null;
                document.getElementById('alertText').innerText = `🔕 تم إلغاء منبّه محطة "${s.n}".`;
            } else {
                alarmStop = s;
                tag.classList.add('alarm-set');
                tag.innerText = `🔔 ${i + 1}. ${s.n}`;
                document.getElementById('alertText').innerText = `🔔 المنبّه مفعل! غنفيبري ونصوني ليك قبل ما توصل لـ "${s.n}" بـ 300 متر.`;
            }
        });
        stopsContainer.appendChild(tag);
    });

    renderLiteTimeline(currentStops, 0);

    if (busMarker) map.removeLayer(busMarker);
    stopMarkers.forEach(m => map.removeLayer(m));
    stopMarkers = [];

    currentStops.forEach(s => {
        const m = L.marker(s.c, { icon: stopIcon }).addTo(map).bindPopup(`<b>${s.n}</b><br><small>${s.fr}</small><br>الخط ${code}`);
        stopMarkers.push(m);
    });

    busMarker = L.marker(currentStops[0].c, { icon: info.isTram ? tramIcon : busIcon }).addTo(map);
    step = 0;
    drawRealRoadRoute(currentStops, info.type || 'city');
    subscribeToLineFirebase(code);
}

// تصحيح إحداثيات محطة من أرض الواقع
document.getElementById('btnCalibrateStop').addEventListener('click', () => {
    const info = allAlsaLines[activeLine];
    document.getElementById('calLineLabel').innerText = activeLine;
    const sel = document.getElementById('calStopSelect');
    sel.innerHTML = info.stops.map((s, idx) => `<option value="${idx}">${idx + 1}. ${s.n} (${s.fr})</option>`).join('');
    document.getElementById('calibrateModal').style.display = 'flex';
});

document.getElementById('btnSaveCalibrate').addEventListener('click', () => {
    const stopIdx = parseInt(document.getElementById('calStopSelect').value);
    navigator.geolocation.getCurrentPosition(pos => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        db.ref(`calibrated_stops/${activeLine}/${stopIdx}`).set({ lat, lng, uid: myUserId, ts: Date.now() });
        allAlsaLines[activeLine].stops[stopIdx].c = [lat, lng];
        addPoints(20);
        document.getElementById('calibrateModal').style.display = 'none';
        selectLine(activeLine);
        alert('✅ شكراً! تم تحديث الإحداثيات الحقيقية للمحطة عند كاع المستخدمين (+20 نقطة).');
    }, () => alert('عافاك فعل GPS فالتليفون باش نثبتو موقع المحطة بدقة!'), { enableHighAccuracy: true });
});

// وضع التوفير Lite Mode
document.getElementById('btnLiteMode').addEventListener('click', function() {
    liteMode = !liteMode;
    this.classList.toggle('active-lite', liteMode);
    document.getElementById('map').style.display = liteMode ? 'none' : 'block';
    document.getElementById('liteTimeline').style.display = liteMode ? 'block' : 'none';
    if (!liteMode) setTimeout(() => map.invalidateSize(), 100);
});

// رادار كاع الطوبيسات الحية
document.getElementById('btnRadar').addEventListener('click', function() {
    radarMode = !radarMode;
    this.classList.toggle('active', radarMode);
    radarMarkers.forEach(m => map.removeLayer(m));
    radarMarkers = [];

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
                        const m = L.marker([b.lat, b.lng], { icon: liveBusIcon })
                            .addTo(map)
                            .bindPopup(`<b>🔴 خط ${lineCode} مباشر الآن!</b>`);
                        radarMarkers.push(m);
                    }
                });
            });
            map.setView([33.9650, -6.8650], 11);
            document.getElementById('alertText').innerText = totalLive > 0
                ? `👁️ الرادار الحي: كاينين ${totalLive} طوبيسات كيتحركو لايف دابا فـ المنطقة!`
                : `👁️ الرادار الحي: ما كاين حتى بث مباشر فهاد اللحظة. كون أول واحد يورك على "أنا راكب دابا"!`;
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
        db.ref(`lines/${activeLine}/alert`).set({
            msg: btn.dataset.crowd,
            ts: Date.now(),
            uid: myUserId
        });
        addPoints(5);
    });
});

document.getElementById('btnNearMe').addEventListener('click', () => {
    navigator.geolocation.getCurrentPosition(pos => {
        const uLat = pos.coords.latitude, uLng = pos.coords.longitude;
        if (userMarker) map.removeLayer(userMarker);
        userMarker = L.circleMarker([uLat, uLng], { radius: 9, color: '#16a34a', fillColor: '#22c55e', fillOpacity: 0.9 }).addTo(map).bindPopup('📍 موقعك الحالي').openPopup();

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
            const distText = minDist > 1000 ? `${(minDist / 1000).toFixed(1)} كلم` : `${Math.round(minDist)} متر`;
            document.getElementById('alertText').innerText = `📍 أقرب محطة ليك هي "${closest.n}" (على بعد ${distText}) — كيدوز منها ${allAlsaLines[bestLine].isTram ? 'طرامواي ' + bestLine : 'الخط ' + bestLine}.`;
        }
    }, () => alert('عافاك فعل GPS فالتليفون باش نلقاو أقرب محطة ليك!'));
});

// مشاركة الأمان مع العائلة عبر واتساب
document.getElementById('btnWhatsapp').addEventListener('click', () => {
    const text = `🛡️ مشاركة الأمان (طوبيسي): أنا راكب دابا فـ ${allAlsaLines[activeLine].title}. تبع مساري مباشرة من هنا: ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
});

// النوافذ (مخطط الرحلات، التضامن، وحول التطبيق/المبرمج)
document.getElementById('btnGuide').addEventListener('click', () => document.getElementById('guideModal').style.display = 'flex');
document.getElementById('btnOpenHelp').addEventListener('click', () => document.getElementById('helpModal').style.display = 'flex');
document.getElementById('btnAbout').addEventListener('click', () => document.getElementById('aboutModal').style.display = 'flex');
document.querySelectorAll('.close-modal').forEach(b => b.addEventListener('click', () => document.querySelectorAll('.modal').forEach(m => m.style.display = 'none')));
document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
    isReversed = false;
    selectLine(b.dataset.goto);
}));

// مشاركة رابط التطبيق + إرسال اقتراح للمبرمج
document.getElementById('btnShareAppLink').addEventListener('click', () => {
    const msg = `🚌 جرب تطبيق "طوبيسي" لتتبع طوبيسات ألزا والطرامواي فـ الرباط، سلا، تمارة وتامسنا لايف: ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
});

document.getElementById('btnSendFeedback').addEventListener('click', () => {
    const txt = document.getElementById('feedbackInput').value.trim();
    if (!txt) return alert('كتب رسالتك أو اقتراحك أولاً!');
    db.ref('developer_feedback').push({ msg: txt, uid: myUserId, ts: Date.now() });
    document.getElementById('feedbackInput').value = '';
    alert('✅ شكراً! وصلات رسالتك للمطور مروان محبوب.');
});

// محرك مخطط الرحلات الذكي (عربي / فرنسي + التبديل بين خطين)
document.getElementById('btnPlanTrip').addEventListener('click', () => {
    const fromRaw = document.getElementById('fromInput').value.trim();
    const toRaw = document.getElementById('toInput').value.trim();
    const resBox = document.getElementById('plannerResult');

    if (!fromRaw || !toRaw) {
        resBox.style.display = 'block';
        resBox.innerHTML = '⚠️ كتب أو اختار نقطة الانطلاق والوجهة بجوج (بالعربية أو بالفرنسية).';
        return;
    }

    const fromClean = normalizeText(fromRaw.split('(')[0]);
    const toClean = normalizeText(toRaw.split('(')[0]);

    let directMatches = [];
    Object.keys(allAlsaLines).forEach(code => {
        const line = allAlsaLines[code];
        const lineSearchBlob = normalizeText(`${line.title} ${line.fr} ${line.stops.map(s => s.n + ' ' + s.fr).join(' ')}`);
        if (lineSearchBlob.includes(fromClean) && lineSearchBlob.includes(toClean)) {
            directMatches.push({ code, line });
        }
    });

    resBox.style.display = 'block';
    if (directMatches.length > 0) {
        resBox.innerHTML = directMatches.map(m => `
            <div style="margin-bottom:6px; padding-bottom:6px; border-bottom:1px dashed #86efac;">
                ✅ <b>مسار مباشر (${m.line.isTram ? 'طرامواي ' + m.code : 'خط ' + m.code}):</b> ${m.line.title}<br>
                💰 الثمن: <b>${m.line.price} دراهم</b>
                <button onclick="document.getElementById('guideModal').style.display='none'; selectLine('${m.code}')" style="margin-right:6px;background:#16a34a;color:white;border:none;padding:3px 9px;border-radius:6px;font-weight:bold;cursor:pointer;">عرض المسار 🗺️</button>
            </div>
        `).join('');
        return;
    }

    const linesFrom = Object.keys(allAlsaLines).filter(code => {
        const l = allAlsaLines[code];
        return normalizeText(`${l.title} ${l.fr} ${l.stops.map(s => s.n + ' ' + s.fr).join(' ')}`).includes(fromClean);
    });
    const linesTo = Object.keys(allAlsaLines).filter(code => {
        const l = allAlsaLines[code];
        return normalizeText(`${l.title} ${l.fr} ${l.stops.map(s => s.n + ' ' + s.fr).join(' ')}`).includes(toClean);
    });

    let transferFound = null;
    for (const c1 of linesFrom) {
        for (const c2 of linesTo) {
            if (c1 === c2) continue;
            for (const s1 of allAlsaLines[c1].stops) {
                for (const s2 of allAlsaLines[c2].stops) {
                    if (normalizeText(s1.n) === normalizeText(s2.n) || map.distance(s1.c, s2.c) < 450) {
                        transferFound = { c1, c2, hub: s1.n };
                        break;
                    }
                }
                if (transferFound) break;
            }
            if (transferFound) break;
        }
        if (transferFound) break;
    }

    if (transferFound) {
        const l1 = allAlsaLines[transferFound.c1];
        const l2 = allAlsaLines[transferFound.c2];
        resBox.innerHTML = `
            🔄 <b>أفضل مسار بالتبديل (Correspondance):</b><br>
            1️⃣ شد <b>${l1.isTram ? 'طرام ' + transferFound.c1 : 'خط ' + transferFound.c1}</b> حتى لمحطة <b>${transferFound.hub}</b>.<br>
            2️⃣ ومن تما بدّل لـ <b>${l2.isTram ? 'طرام ' + transferFound.c2 : 'خط ' + transferFound.c2}</b> (${l2.title}).<br>
            <div style="margin-top:5px;">
                <button onclick="document.getElementById('guideModal').style.display='none'; selectLine('${transferFound.c1}')" style="background:#0284c7;color:white;border:none;padding:4px 8px;border-radius:6px;font-weight:bold;cursor:pointer;">1. عرض ${transferFound.c1}</button>
                <button onclick="document.getElementById('guideModal').style.display='none'; selectLine('${transferFound.c2}')" style="background:#7c3aed;color:white;border:none;padding:4px 8px;border-radius:6px;font-weight:bold;cursor:pointer;">2. عرض ${transferFound.c2}</button>
            </div>
        `;
    } else {
        resBox.innerHTML = `ℹ️ تقدر توصل عبر نقاط الربط الرئيسية <b>(باب الأحد Bab El Had / أكدال Agdal / محطة سلا المدينة)</b>: اختار أقرب خط ليك من اللائحة الفوق.`;
    }
});

// ركن التضامن وتقاسم الطريق والمفقودات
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

    db.ref('help_feed').push({ line: line, msg: msg, ts: Date.now() });
    addPoints(10);
    document.getElementById('helpMsgInput').value = '';
    document.getElementById('alertText').innerText = `🆘 نداء (خط ${line}): ${msg}`;
});

db.ref('help_feed').limitToLast(15).on('value', (snap) => {
    const feedEl = document.getElementById('helpFeed');
    const items = [];
    snap.forEach(child => { items.push(child.val()); });
    items.reverse();

    if (items.length === 0) {
        feedEl.innerHTML = '<div style="font-size:11px;color:#64748b;">ما كاين حتى نداء حالياً. كون أول مساهم!</div>';
        return;
    }

    feedEl.innerHTML = items.map(item => {
        const mins = Math.max(1, Math.round((Date.now() - item.ts) / 60000));
        const timeStr = mins < 60 ? `منذ ${mins} دق` : `منذ ${Math.round(mins / 60)} س`;
        return `<div class="help-card">
            <div class="help-card-header"><span>🚌 خط ${item.line}</span><span>${timeStr}</span></div>
            <div>${item.msg}</div>
        </div>`;
    }).join('');
});

// البث المباشر لموقع الطوبيس + كاشف البلوكاج بالسرعة + تنظيف تلقائي
let wakeLock = null;
async function requestWakeLock() {
    try {
        if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
    } catch (e) {}
}

document.getElementById('shareBtn').addEventListener('click', function() {
    if (!sharing) {
        if (!navigator.geolocation) return alert('المتصفح ديالك ما كيدعمش GPS');
        sharing = true;
        const sharedLine = activeLine;
        const busRef = db.ref(`lines/${sharedLine}/live_buses/${myUserId}`);
        busRef.onDisconnect().remove();
        requestWakeLock();

        this.classList.add('active-share');
        this.innerText = '⏹ إيقاف البث المباشر (راكب دابا)';
        addPoints(15);

        watchId = navigator.geolocation.watchPosition(pos => {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            const speedKmh = pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : null;
            busRef.set({ lat, lng, speed: speedKmh, ts: Date.now() });
            checkStopAlarm([lat, lng]);
            map.setView([lat, lng], 15);
            if (speedKmh !== null && speedKmh < 8) {
                document.getElementById('alertText').innerText = `⚠️ كاشف السير: حركة بطيئة أو بلوكاج فـ هاد المقطع (${speedKmh} كلم/س).`;
            }
        }, () => {
            alert('عافاك فعل GPS فالتليفون باش تقدر تبث موقع الطوبيس!');
            sharing = false;
            this.classList.remove('active-share');
            this.innerText = '📍 أنا راكب دابا (بث موقع الطوبيس)';
        }, { enableHighAccuracy: true, maximumAge: 4000 });
    } else {
        sharing = false;
        if (watchId !== null) navigator.geolocation.clearWatch(watchId);
        if (wakeLock) { wakeLock.release(); wakeLock = null; }
        db.ref(`lines/${activeLine}/live_buses/${myUserId}`).remove();
        this.classList.remove('active-share');
        this.innerText = '📍 أنا راكب دابا (بث موقع الطوبيس)';
        selectLine(activeLine);
    }
});

// الوضع الليلي
const darkBtn = document.getElementById('btnDarkMode');
if (localStorage.getItem('toubissi_dark') === '1') {
    document.body.classList.add('dark');
    darkBtn.innerText = '☀️';
}
darkBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('toubissi_dark', isDark ? '1' : '0');
    darkBtn.innerText = isDark ? '☀️' : '🌙';
});

renderLineButtons();
selectLine('301');
