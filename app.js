const map = L.map('map', { zoomControl: false }).setView([34.0050, -6.8350], 12);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

const allAlsaLines = {
    '1': { title: 'باب شالة ⇄ بوقنادل', price: '6,5', stops: [{ n: 'باب شالة', c: [34.0175, -6.8315] }, { n: 'سلا المدينة', c: [34.0410, -6.8120] }, { n: 'بوقنادل', c: [34.1250, -6.7380] }] },
    '2': { title: 'باب شالة ⇄ القرية سلا', price: '5,5', stops: [{ n: 'باب شالة', c: [34.0175, -6.8315] }, { n: 'تابريكت', c: [34.0580, -6.7920] }, { n: 'القرية', c: [34.0550, -6.7680] }] },
    '3': { title: 'باب شالة ⇄ سيدي الطيبي', price: '6,5', stops: [{ n: 'باب شالة', c: [34.0175, -6.8315] }, { n: 'العيايدة', c: [34.0690, -6.8010] }, { n: 'سيدي الطيبي', c: [34.1150, -6.7350] }] },
    '4': { title: 'باب شالة ⇄ حي الأندلس', price: '5,5', stops: [{ n: 'باب شالة', c: [34.0175, -6.8315] }, { n: 'سلا المدينة', c: [34.0410, -6.8120] }, { n: 'حي الأندلس', c: [34.0520, -6.7980] }] },
    '5': { title: 'باب شالة ⇄ سيدي الضاوي', price: '5,5', stops: [{ n: 'باب شالة', c: [34.0175, -6.8315] }, { n: 'بطانة', c: [34.0460, -6.8050] }, { n: 'سيدي الضاوي', c: [34.0610, -6.7850] }] },
    '6': { title: 'باب الأحد ⇄ سوق الجملة تمارة', price: '6,5', stops: [{ n: 'باب الأحد', c: [34.0209, -6.8365] }, { n: 'أكدال', c: [33.9980, -6.8510] }, { n: 'سوق الجملة تمارة', c: [33.9280, -6.9150] }] },
    '7': { title: 'باب الأحد ⇄ سوق الجملة تمارة (النخيل)', price: '6,5', stops: [{ n: 'باب الأحد', c: [34.0209, -6.8365] }, { n: 'حي الرياض', c: [33.9610, -6.8680] }, { n: 'سوق الجملة تمارة', c: [33.9280, -6.9150] }] },
    '8': { title: 'باب الأحد ⇄ عين عودة', price: '6,5', stops: [{ n: 'باب الأحد', c: [34.0209, -6.8365] }, { n: 'تمارة', c: [33.9267, -6.9122] }, { n: 'عين عودة', c: [33.8120, -6.7920] }] },
    '9': { title: 'القرية سلا ⇄ أكدال', price: '5,5', stops: [{ n: 'القرية سلا', c: [34.0550, -6.7680] }, { n: 'باب الأحد', c: [34.0209, -6.8365] }, { n: 'أكدال', c: [33.9980, -6.8510] }] },
    '10': { title: 'سلا الجديدة ⇄ حسان', price: '5,5', stops: [{ n: 'سلا الجديدة', c: [34.0450, -6.7420] }, { n: 'سلا المدينة', c: [34.0410, -6.8120] }, { n: 'حسان', c: [34.0225, -6.8280] }] },
    '21': { title: 'باب شالة ⇄ سلا الجديدة', price: '5,5', stops: [{ n: 'باب شالة', c: [34.0175, -6.8315] }, { n: 'حي السلام', c: [34.0510, -6.7850] }, { n: 'سلا الجديدة', c: [34.0450, -6.7420] }] },
    '22': { title: 'باب شالة ⇄ بوقنادل', price: '6,5', stops: [{ n: 'باب شالة', c: [34.0175, -6.8315] }, { n: 'العيايدة', c: [34.0690, -6.8010] }, { n: 'بوقنادل', c: [34.1250, -6.7380] }] },
    '23': { title: 'باب شالة ⇄ سيدي الضاوي', price: '5,5', stops: [{ n: 'باب شالة', c: [34.0175, -6.8315] }, { n: 'تابريكت', c: [34.0580, -6.7920] }, { n: 'سيدي الضاوي', c: [34.0610, -6.7850] }] },
    '24': { title: 'باب شالة ⇄ المعمورة', price: '5,5', stops: [{ n: 'باب شالة', c: [34.0175, -6.8315] }, { n: 'سلا الجديدة', c: [34.0450, -6.7420] }, { n: 'المعمورة', c: [34.0580, -6.7250] }] },
    '24U': { title: 'باب شالة ⇄ جامعة محمد الخامس سلا', price: '5,5', stops: [{ n: 'باب شالة', c: [34.0175, -6.8315] }, { n: 'سلا المدينة', c: [34.0410, -6.8120] }, { n: 'جامعة محمد الخامس سلا', c: [34.0480, -6.7620] }] },
    '25': { title: 'عبد المومن ⇄ بيت المستقبل', price: '5,5', stops: [{ n: 'عبد المومن', c: [34.0215, -6.8260] }, { n: 'سلا المدينة', c: [34.0410, -6.8120] }, { n: 'بيت المستقبل', c: [34.0540, -6.7480] }] },
    '31': { title: 'باب الأحد ⇄ مرس الخير', price: '6,5', stops: [{ n: 'باب الأحد', c: [34.0209, -6.8365] }, { n: 'تمارة', c: [33.9267, -6.9122] }, { n: 'مرس الخير', c: [33.8950, -6.8980] }] },
    '32': { title: 'باب شالة ⇄ مدخل الهرهورة', price: '6,5', stops: [{ n: 'باب شالة', c: [34.0175, -6.8315] }, { n: 'أكدال', c: [33.9980, -6.8510] }, { n: 'مدخل الهرهورة', c: [33.9550, -6.8950] }] },
    '33': { title: 'باب الأحد ⇄ شاطئ القصبة (الصخيرات)', price: '6,5', stops: [{ n: 'باب الأحد', c: [34.0209, -6.8365] }, { n: 'الهرهورة', c: [33.9550, -6.8950] }, { n: 'شاطئ القصبة', c: [33.8680, -7.0420] }] },
    '34': { title: 'سوق الجملة تمارة ⇄ الحي الجامعي', price: '6,5', stops: [{ n: 'سوق الجملة تمارة', c: [33.9280, -6.9150] }, { n: 'حي الرياض', c: [33.9610, -6.8680] }, { n: 'الحي الجامعي العرفان', c: [33.9840, -6.8620] }] },
    '35': { title: 'باب الأحد ⇄ حي المغرب العربي (تمارة)', price: '6,5', stops: [{ n: 'باب الأحد', c: [34.0209, -6.8365] }, { n: 'أكدال', c: [33.9980, -6.8510] }, { n: 'حي المغرب العربي', c: [33.9190, -6.9210] }] },
    '36': { title: 'باب الأحد ⇄ المغرب العربي (عبر النخيل)', price: '6,5', stops: [{ n: 'باب الأحد', c: [34.0209, -6.8365] }, { n: 'حي الرياض', c: [33.9610, -6.8680] }, { n: 'حي المغرب العربي', c: [33.9190, -6.9210] }] },
    '37': { title: 'عين عتيق ⇄ اليوسفية', price: '6,5', stops: [{ n: 'عين عتيق', c: [33.8850, -6.9550] }, { n: 'تمارة', c: [33.9267, -6.9122] }, { n: 'اليوسفية', c: [33.9950, -6.8280] }] },
    '101': { title: 'حي النهضة ⇄ حي الفتح', price: '5,5', stops: [{ n: 'حي النهضة', c: [33.9750, -6.8290] }, { n: 'أكدال', c: [33.9980, -6.8510] }, { n: 'حي الفتح', c: [33.9840, -6.8920] }] },
    '102': { title: 'حي النهضة ⇄ ساحة إيطاليا', price: '5,5', stops: [{ n: 'حي النهضة', c: [33.9750, -6.8290] }, { n: 'اليوسفية', c: [33.9950, -6.8280] }, { n: 'ساحة إيطاليا', c: [34.0090, -6.8560] }] },
    '104': { title: 'حي الفتح ⇄ اليوسفية', price: '5,5', stops: [{ n: 'حي الفتح', c: [33.9840, -6.8920] }, { n: 'القامرة', c: [33.9930, -6.8680] }, { n: 'اليوسفية', c: [33.9950, -6.8280] }] },
    '106': { title: 'حي الفتح ⇄ عبد المومن', price: '5,5', stops: [{ n: 'حي الفتح', c: [33.9840, -6.8920] }, { n: 'العكاري', c: [34.0180, -6.8520] }, { n: 'عبد المومن', c: [34.0215, -6.8260] }] },
    '107': { title: 'ساحة بئر أنزران ⇄ باب شالة', price: '5,5', stops: [{ n: 'بئر أنزران', c: [33.9960, -6.8540] }, { n: 'باب الأحد', c: [34.0209, -6.8365] }, { n: 'باب شالة', c: [34.0175, -6.8315] }] },
    '108': { title: 'حي النهضة ⇄ عبد المومن', price: '5,5', stops: [{ n: 'حي النهضة', c: [33.9750, -6.8290] }, { n: 'باب شالة', c: [34.0175, -6.8315] }, { n: 'عبد المومن', c: [34.0215, -6.8260] }] },
    '201': { title: 'زردال ⇄ تكنوبوليس', price: '5,5', stops: [{ n: 'زردال', c: [34.0650, -6.7850] }, { n: 'سلا الجديدة', c: [34.0450, -6.7420] }, { n: 'تكنوبوليس', c: [34.0490, -6.7280] }] },
    '202': { title: 'جامعة محمد الخامس سلا ⇄ دوار الجديد', price: '5,5', stops: [{ n: 'جامعة محمد الخامس سلا', c: [34.0480, -6.7620] }, { n: 'تابريكت', c: [34.0580, -6.7920] }, { n: 'دوار الجديد', c: [34.0680, -6.7980] }] },
    '204': { title: 'بوقنادل ⇄ سلا الجديدة', price: '6,5', stops: [{ n: 'بوقنادل', c: [34.1250, -6.7380] }, { n: 'العيايدة', c: [34.0690, -6.8010] }, { n: 'سلا الجديدة', c: [34.0450, -6.7420] }] },
    '206': { title: 'سلا المدينة ⇄ معزة', price: '5,5', stops: [{ n: 'سلا المدينة', c: [34.0410, -6.8120] }, { n: 'حي السلام', c: [34.0510, -6.7850] }, { n: 'معزة', c: [34.0380, -6.7620] }] },
    '302': { title: 'سيدي يحيى زعير ⇄ حي المغرب العربي', price: '6,5', stops: [{ n: 'سيدي يحيى زعير', c: [33.8650, -6.8650] }, { n: 'تمارة', c: [33.9267, -6.9122] }, { n: 'حي المغرب العربي', c: [33.9190, -6.9210] }] },
    '303': { title: 'عين عودة ⇄ سيدي يحيى زعير', price: '6,5', stops: [{ n: 'عين عودة', c: [33.8120, -6.7920] }, { n: 'تادارت', c: [33.8900, -6.8850] }, { n: 'سيدي يحيى زعير', c: [33.8650, -6.8650] }] },
    '306': { title: 'جماعة الصباح (الصخيرات) ⇄ المغرب العربي', price: '6,5', stops: [{ n: 'جماعة الصباح', c: [33.8350, -6.9650] }, { n: 'الصخيرات', c: [33.8520, -7.0310] }, { n: 'حي المغرب العربي', c: [33.9190, -6.9210] }] },
    '308': { title: 'سيدي يحيى زعير ⇄ النور (تمارة)', price: '5,5', stops: [{ n: 'سيدي يحيى زعير', c: [33.8650, -6.8650] }, { n: 'مرس الخير', c: [33.8950, -6.8980] }, { n: 'حي النور', c: [33.9210, -6.9150] }] }
};

let activeLine = '6';
let isReversed = false;
let favorites = JSON.parse(localStorage.getItem('toubissi_favs') || '[]');
let routeLine = null;
let busMarker = null;
let stopMarkers = [];
let userMarker = null;
let roadPath = [];
let sharing = false;

const busIcon = L.divIcon({
    html: '<div style="background:#0284c7;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:19px;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.4);">🚌</div>',
    className: '', iconSize: [36, 36], iconAnchor: [18, 18]
});

const stopIcon = L.divIcon({
    html: '<div style="background:#ffffff;width:12px;height:12px;border-radius:50%;border:3px solid #0284c7;"></div>',
    className: '', iconSize: [12, 12], iconAnchor: [6, 6]
});

const linesBar = document.getElementById('linesBar');
function renderLineButtons(filterText = '') {
    linesBar.innerHTML = '';
    const q = filterText.trim().toLowerCase();
    const sortedKeys = Object.keys(allAlsaLines).sort((a, b) => {
        const aFav = favorites.includes(a) ? -1 : 1;
        const bFav = favorites.includes(b) ? -1 : 1;
        return aFav - bFav;
    });

    sortedKeys.forEach(code => {
        const line = allAlsaLines[code];
        if (!q || code.toLowerCase().includes(q) || line.title.toLowerCase().includes(q)) {
            const isFav = favorites.includes(code);
            const btn = document.createElement('button');
            btn.className = 'line-btn' + (code === activeLine ? ' active' : '') + (isFav ? ' fav-line' : '');
            btn.dataset.line = code;
            btn.innerText = `${isFav ? '⭐ ' : ''}خط ${code} (${line.title.split('⇄')[1].trim()})`;
            btn.addEventListener('click', () => { isReversed = false; selectLine(code); });
            linesBar.appendChild(btn);
        }
    });
}

document.getElementById('lineSearch').addEventListener('input', (e) => renderLineButtons(e.target.value));

async function drawRealRoadRoute(stops) {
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

    if (routeLine) map.removeLayer(routeLine);
    routeLine = L.polyline(roadPath, { color: '#0284c7', weight: 5, opacity: 0.9 }).addTo(map);
    map.fitBounds(routeLine.getBounds(), { padding: [45, 45] });
    if (busMarker) busMarker.setLatLng(roadPath[0]);
}

function selectLine(code) {
    if (!allAlsaLines[code]) code = '6';
    activeLine = code;
    document.querySelectorAll('.line-btn').forEach(b => b.classList.toggle('active', b.dataset.line === code));

    const info = allAlsaLines[code];
    const currentStops = isReversed ? [...info.stops].reverse() : info.stops;
    const parts = info.title.split('⇄');
    const displayTitle = isReversed ? `${parts[1].trim()} ⇄ ${parts[0].trim()}` : info.title;

    document.getElementById('btnFav').innerText = favorites.includes(code) ? '⭐' : '☆';
    document.getElementById('lineName').innerText = `الخط ${code}: ${displayTitle}`;
    document.getElementById('lineMeta').innerText = `الثمن: ${info.price} دراهم • 06:00 - 22:30`;
    document.getElementById('etaVal').innerText = `${Math.floor(Math.random() * 5) + 2} دق`;
    document.getElementById('alertText').innerText = `📢 المسار: ${currentStops.map(s => s.n).join(' ➔ ')}`;
    document.getElementById('stopsList').innerHTML = currentStops.map((s, i) => `<span class="stop-tag">${i + 1}. ${s.n}</span>`).join('');

    if (busMarker) map.removeLayer(busMarker);
    stopMarkers.forEach(m => map.removeLayer(m));
    stopMarkers = [];

    currentStops.forEach(s => {
        const m = L.marker(s.c, { icon: stopIcon }).addTo(map).bindPopup(`<b>محطة: ${s.n}</b><br>الخط ${code}`);
        stopMarkers.push(m);
    });

    busMarker = L.marker(currentStops[0].c, { icon: busIcon }).addTo(map);
    step = 0;
    drawRealRoadRoute(currentStops);
}

// زر المفضلة
document.getElementById('btnFav').addEventListener('click', () => {
    if (favorites.includes(activeLine)) {
        favorites = favorites.filter(f => f !== activeLine);
    } else {
        favorites.push(activeLine);
    }
    localStorage.setItem('toubissi_favs', JSON.stringify(favorites));
    document.getElementById('btnFav').innerText = favorites.includes(activeLine) ? '⭐' : '☆';
    renderLineButtons(document.getElementById('lineSearch').value);
});

// زر عكس الاتجاه (ذهاب / إياب)
document.getElementById('btnReverse').addEventListener('click', () => {
    isReversed = !isReversed;
    selectLine(activeLine);
});

let step = 0;
setInterval(() => {
    if (sharing || roadPath.length < 2) return;
    step = (step + 1) % roadPath.length;
    if (busMarker) busMarker.setLatLng(roadPath[step]);
}, 400);

document.querySelectorAll('.crowd-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.crowd-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        document.getElementById('alertText').innerText = `📣 تبليغ راكب فـ خط ${activeLine}: ${btn.dataset.crowd}`;
    });
});

document.getElementById('btnNearMe').addEventListener('click', () => {
    navigator.geolocation.getCurrentPosition(pos => {
        const uLat = pos.coords.latitude, uLng = pos.coords.longitude;
        if (userMarker) map.removeLayer(userMarker);
        userMarker = L.circleMarker([uLat, uLng], { radius: 9, color: '#16a34a', fillColor: '#22c55e', fillOpacity: 0.9 }).addTo(map).bindPopup('📍 موقعك الحالي').openPopup();

        let closest = null, minDist = Infinity, bestLine = '6';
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
            document.getElementById('alertText').innerText = `📍 أقرب محطة ليك هي "${closest.n}" (على بعد ${distText}) — كيدوز منها الخط ${bestLine}.`;
        }
    }, () => alert('عافاك فعل GPS فالتليفون باش نلقاو أقرب محطة ليك!'));
});

document.getElementById('btnWhatsapp').addEventListener('click', () => {
    const text = `السلام، أنا راكب دابا فـ طوبيس ألزا خط ${activeLine} (${allAlsaLines[activeLine].title}). تبعني مباشرة من تطبيق طوبيسي: ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
});

document.getElementById('btnGuide').addEventListener('click', () => document.getElementById('guideModal').style.display = 'flex');
document.getElementById('btnOpenHelp').addEventListener('click', () => document.getElementById('helpModal').style.display = 'flex');
document.querySelectorAll('.close-modal').forEach(b => b.addEventListener('click', () => document.querySelectorAll('.modal').forEach(m => m.style.display = 'none')));
document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
    isReversed = false;
    selectLine(b.dataset.goto);
}));

document.getElementById('btnPublishHelp').addEventListener('click', () => {
    const line = document.getElementById('helpLineInput').value.trim() || activeLine;
    const msg = document.getElementById('helpMsgInput').value.trim();
    if (msg) {
        document.getElementById('alertText').innerText = `🆘 نداء (خط ${line}): ${msg}`;
        document.getElementById('helpMsgInput').value = '';
    }
    document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
});

document.getElementById('shareBtn').addEventListener('click', function() {
    if (!sharing) {
        navigator.geolocation.getCurrentPosition(pos => {
            sharing = true;
            this.classList.add('active-share');
            this.innerText = '⏹ إيقاف البث المباشر (راكب دابا)';
            map.setView([pos.coords.latitude, pos.coords.longitude], 15);
            if (busMarker) busMarker.setLatLng([pos.coords.latitude, pos.coords.longitude]);
            document.getElementById('alertText').innerText = `🔴 بث حي ومباشر من راكب داخل طوبيس ${activeLine} الآن!`;
        }, () => alert('عافاك فعل GPS فالتليفون'));
    } else {
        sharing = false;
        this.classList.remove('active-share');
        this.innerText = '📍 أنا راكب دابا (بث موقع الطوبيس)';
        selectLine(activeLine);
    }
});

renderLineButtons();
selectLine('6');
           
