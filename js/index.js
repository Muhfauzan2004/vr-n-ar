// Data Kendaraan Sesuai QR Code (Sumber 3D Model Dinamis / Lazy Loaded)
const VEHICLES = {
    'redbull': {
        name: 'Red Bull Racing RB19',
        cat: 'Oracle Red Bull • Formula 1',
        color: '#0284c7',
        src: './assets/models/redbull_RB19.glb',
        sound: './assets/audio/redbull_sound.mp3',
        qr: './assets/qr/qr_redbull.png',
        tag: 'FORMULA 1',
        year: '2023 (Musim Formula 1 2023)',
        drivers: 'Max Verstappen (#1) & Sergio Pérez (#11)',
        hp: '~1.000+ HP',
        topSpeed: '~355 km/jam',
        accel: '~2,6 detik',
        weight: '798 kg (FIA)',
        engine: 'Honda RBPTH001 • 1.6L V6 Turbo Hybrid (8-Speed Semi-Otomatis)',
        championship: 'Juara Dunia Pembalap & Konstruktor F1 2023 (21 menang dari 22 seri • Rekor 95,5% kemenangan)',
        fact: 'Dirancang oleh Adrian Newey, RB19 tercatat sebagai mobil F1 paling dominan sepanjang sejarah — mencetak 14 kemenangan beruntun di 2023 (15 beruntun tim sejak akhir 2022), plus rekor 10 kemenangan beruntun dan 19 kemenangan Max Verstappen dalam satu musim.'
    },
    'ferrari': {
        name: 'Ferrari F1-75',
        cat: 'Scuderia Ferrari • Formula 1',
        color: '#e11d48',
        src: './assets/models/ferarri_f1-75.glb',
        sound: './assets/audio/ferrari_sound.mp3',
        qr: './assets/qr/qr_ferrari.png',
        tag: 'FORMULA 1',
        year: '2022 (Musim Formula 1 2022)',
        drivers: 'Charles Leclerc (#16) & Carlos Sainz Jr. (#55)',
        hp: '~1.000 HP',
        topSpeed: '~350 km/jam',
        accel: '~2,6 detik',
        weight: '798 kg (FIA)',
        engine: 'Ferrari 066/7 • 1.6L V6 Turbo Hybrid (8-Speed Semi-Otomatis)',
        championship: 'Runner-Up Konstruktor (554 Poin) & Pembalap F1 2022 (4 Kemenangan GP, 12 Pole Position, 20 Podium)',
        fact: 'Dinamai F1-75 untuk merayakan 75 tahun mobil produksi pertama Ferrari (125 S, 1947). Menjadi comeback terbaik Ferrari di era ground-effect dengan desain sidepod "bathtub" agresif dan kecepatan kualifikasi terkencang di 2022.'
    },
    'mercedes': {
        name: 'Mercedes-AMG F1 W15',
        cat: 'Mercedes-AMG PETRONAS • Formula 1',
        color: '#00a19c',
        src: './assets/models/mercy-w15.glb',
        sound: './assets/audio/mercedes_sound.mp3',
        qr: './assets/qr/qr_mercedes.png',
        tag: 'FORMULA 1',
        year: '2024 (Musim Formula 1 2024)',
        drivers: 'Lewis Hamilton (#44) & George Russell (#63)',
        hp: '~1.000+ HP',
        topSpeed: '~352 km/jam',
        accel: '~2,6 detik',
        weight: '798 kg (FIA)',
        engine: 'Mercedes-AMG F1 M15 E Performance • 1.6L V6 Turbo Hybrid (8-Speed)',
        championship: '4 Kemenangan GP Musim F1 2024 (Austria, Inggris/Silverstone, Belgia, Las Vegas) • P4 Konstruktor (468 Poin)',
        fact: 'Mobil terakhir Lewis Hamilton bersama Mercedes sebelum pindah ke Ferrari. Mencetak rekor 9 kemenangan Hamilton di kandangnya Silverstone serta finis dominan 1–2 di GP Las Vegas 2024.'
    },
    'astonmartin': {
        name: 'Aston Martin AMR23',
        cat: 'Aston Martin Aramco • Formula 1',
        color: '#00594f',
        src: './assets/models/f1-amr23.glb',
        sound: './assets/audio/astonmartin_sound.mp3',
        qr: './assets/qr/qr_astonmartin.png',
        tag: 'FORMULA 1',
        year: '2023 (Musim Formula 1 2023)',
        drivers: 'Fernando Alonso (#14) & Lance Stroll (#18)',
        hp: '~1.000 HP',
        topSpeed: '~348 km/jam',
        accel: '~2,6 detik',
        weight: '798 kg (FIA)',
        engine: 'Mercedes-AMG F1 M14 E Performance • 1.6L V6 Turbo Hybrid (8-Speed)',
        championship: '8 Podium di Musim F1 2023 (3x P2 di Monako/Kanada/Belanda & 5x P3 oleh Fernando Alonso) • P5 Konstruktor (280 Poin)',
        fact: 'Menjadi kejutan terbesar F1 2023 setelah melesat dari peringkat 7 musim 2022 ke barisan podium sejak seri pembuka Bahrain dan mengantar Fernando Alonso meraih podium ke-100 sepanjang kariernya di GP Arab Saudi.'
    },
    'ducati': {
        name: 'Ducati Desmosedici GP25',
        cat: 'Ducati Lenovo • MotoGP',
        color: '#f59e0b',
        src: './assets/models/ducati_desmo.glb',
        sound: './assets/audio/ducati.mp3',
        qr: './assets/qr/qr_ducati.png',
        tag: 'MOTOGP',
        year: '2025 (Musim MotoGP 2025)',
        drivers: 'Marc Márquez (#93) & Francesco Bagnaia (#63)',
        hp: '250+ HP',
        topSpeed: '350+ km/jam',
        accel: '~2,6 detik',
        weight: '157 kg (FIM)',
        engine: '1.000 cc 90° V4 Desmodromic DOHC • Ducati Seamless Transmission (6-Speed)',
        championship: 'Juara Dunia Pembalap & Konstruktor MotoGP 2025 — Gelar Dunia ke-9 Marc Márquez (7x MotoGP), dikunci di GP Jepang (Motegi) dengan 5 seri tersisa',
        fact: 'Menandai comeback bersejarah Marc "The Baby Alien" Márquez setelah 6 tahun menanti sejak 2019 — langsung menyabet gelar juara dunia ke-9 di musim debutnya bersama tim pabrikan Ducati Lenovo. Mengandalkan mesin V4 Desmodromic 250+ HP, rem karbon Brembo, dan aerodinamika agresif, GP25 mendominasi balapan Utama maupun Sprint sepanjang musim 2025.'
    }
};

// Normalisasi Semua Alias Parameter & Text Scan
function resolveModelKey(raw) {
    if (!raw) return null;
    const str = raw.toLowerCase().trim();
    if (str.includes('redbull') || str.includes('rb19') || str === 'redbull' || str === 'rb19') return 'redbull';
    if (str.includes('ferrari') || str.includes('f1-75') || str === 'ferrari' || str === 'f1-75') return 'ferrari';
    if (str.includes('mercedes') || str.includes('mercy') || str.includes('w15') || str === 'mercedes' || str === 'w15') return 'mercedes';
    if (str.includes('astonmartin') || str.includes('aston') || str.includes('amr23') || str === 'astonmartin' || str === 'amr23') return 'astonmartin';
    if (str.includes('ducati') || str.includes('desmo') || str === 'ducati' || str === 'desmo') return 'ducati';
    return null;
}

let currentActiveModel = null;
let isTransitioning = false;
let soundEnabled = true;
let videoStream = null;
let isScanning = true;
let currentFacingMode = 'environment';
let audioCtx = null;
let lastScannedText = '';
let lastScanTime = 0;
let themeFadeTimer = null;

const video = document.getElementById('camera-video');
const canvas = document.getElementById('scan-canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const scannerOverlay = document.getElementById('scanner-overlay');
const arUiOverlay = document.getElementById('ar-ui-overlay');
const badgeTitle = document.getElementById('badge-title');
const badgeCat = document.getElementById('badge-cat');
const modelBadge = document.getElementById('model-badge');
const mainViewer = document.getElementById('main-model-viewer');
const modelLoader = document.getElementById('model-loader');
const loaderText = document.getElementById('loader-text');
const f1InfoCard = document.getElementById('f1-info-card');
const f1InfoHp = document.getElementById('f1-info-hp');
const f1InfoTopSpeed = document.getElementById('f1-info-topspeed');
const f1InfoAccel = document.getElementById('f1-info-accel');
const f1InfoWeight = document.getElementById('f1-info-weight');
const f1InfoYear = document.getElementById('f1-info-year');
const f1InfoDrivers = document.getElementById('f1-info-drivers');
const f1InfoEngine = document.getElementById('f1-info-engine');
const f1InfoChampionship = document.getElementById('f1-info-championship');
const f1InfoFact = document.getElementById('f1-info-fact');
const f1InfoTag = document.getElementById('f1-info-tag');
const f1InfoToggleBtn = document.getElementById('f1-info-toggle-btn');

function updateF1InfoCard(data) {
    if (!f1InfoCard) return;
    if (data && data.year && data.drivers) {
        if (f1InfoHp) f1InfoHp.innerText = data.hp || '-';
        if (f1InfoTopSpeed) f1InfoTopSpeed.innerText = data.topSpeed || '-';
        if (f1InfoAccel) f1InfoAccel.innerText = data.accel || '-';
        if (f1InfoWeight) f1InfoWeight.innerText = data.weight || '-';
        if (f1InfoYear) f1InfoYear.innerText = data.year;
        if (f1InfoDrivers) f1InfoDrivers.innerText = data.drivers;
        if (f1InfoEngine) f1InfoEngine.innerText = data.engine || '-';
        if (f1InfoChampionship) f1InfoChampionship.innerText = data.championship || '-';
        if (f1InfoFact) f1InfoFact.innerText = data.fact || '-';
        f1InfoCard.style.borderLeftColor = data.color || '#0284c7';
        if (f1InfoTag) {
            f1InfoTag.innerText = data.tag === 'MOTOGP' ? '🏍️ SPESIFIKASI & FAKTA MOTOGP' : '🏎️ SPESIFIKASI & FAKTA F1';
            f1InfoTag.style.color = data.color === '#00594f' ? '#2dd4bf' : (data.color || '#38bdf8');
        }
        f1InfoCard.classList.add('collapsed');
        if (f1InfoToggleBtn) f1InfoToggleBtn.innerText = 'Lihat Detail ▴';
        f1InfoCard.classList.add('show');
    } else {
        f1InfoCard.classList.remove('show', 'collapsed');
    }
}

function toggleF1InfoCard() {
    if (!f1InfoCard) return;
    const isCollapsed = f1InfoCard.classList.toggle('collapsed');
    if (f1InfoToggleBtn) {
        f1InfoToggleBtn.innerText = isCollapsed ? 'Lihat Detail ▴' : 'Sembunyikan ▾';
    }
}

const loadedModelKeys = new Set();

// Setup Event Listener pada Single Model Viewer (Hemat Memori & Loading Cepat)
if (mainViewer) {
    mainViewer.addEventListener('progress', (e) => {
        const percent = Math.round(e.detail.totalProgress * 100);
        if (loaderText && percent < 100) {
            loaderText.innerText = `Memuat 3D... ${percent}%`;
        }
    });

    mainViewer.addEventListener('load', () => {
        hideLoader();
        if (currentActiveModel) {
            loadedModelKeys.add(currentActiveModel);
        }
        setupARWheelSpin();
        console.log(`✅ Model 3D berhasil dimuat ke GPU!`);
    });

    mainViewer.addEventListener('error', (err) => {
        hideLoader();
        console.warn('Model loading error:', err);
    });
}

// ========================================================
// ANIMASI RODA BERPUTAR REALISTIS PADA MODEL 3D AR (<model-viewer>)
// ========================================================
let arWheelPivots = [];
let arWheelScene = null;
let arWheelRaf = null;
let arWheelLastTime = 0;

function stopARWheelSpin() {
    if (arWheelRaf) {
        cancelAnimationFrame(arWheelRaf);
        arWheelRaf = null;
    }
    arWheelPivots = [];
    arWheelScene = null;
}

function getMeshLocalBox(obj, Vec3) {
    const min = new Vec3(Infinity, Infinity, Infinity);
    const max = new Vec3(-Infinity, -Infinity, -Infinity);
    const v = new Vec3();
    let count = 0;
    obj.updateMatrixWorld(true);
    obj.traverse((child) => {
        if (!child.isMesh || !child.geometry || !child.geometry.attributes || !child.geometry.attributes.position) return;
        const pos = child.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(child.matrixWorld);
            if (v.x < min.x) min.x = v.x;
            if (v.y < min.y) min.y = v.y;
            if (v.z < min.z) min.z = v.z;
            if (v.x > max.x) max.x = v.x;
            if (v.y > max.y) max.y = v.y;
            if (v.z > max.z) max.z = v.z;
            count++;
        }
    });
    return count > 0 ? { min, max } : null;
}

function repivotARObject(obj, parent, Vec3, GroupCtor) {
    const box = getMeshLocalBox(obj, Vec3);
    if (!box || !parent) return null;
    parent.updateMatrixWorld(true);
    const worldCenter = new Vec3(
        (box.min.x + box.max.x) * 0.5,
        (box.min.y + box.max.y) * 0.5,
        (box.min.z + box.max.z) * 0.5
    );
    const localCenter = worldCenter.clone();
    parent.worldToLocal(localCenter);

    const pivot = new GroupCtor();
    pivot.position.copy(localCenter);
    parent.add(pivot);

    // Pindahkan obj ke dalam pivot sambil mempertahankan posisi dunia aktualnya
    if (typeof pivot.attach === 'function') {
        pivot.attach(obj);
    } else {
        obj.position.sub(localCenter);
        pivot.add(obj);
    }
    return { pivot, box };
}

function extractBakedWheelsGeneric(root, Vec3, GroupCtor, MeshCtor, GeomCtor, AttrCtor) {
    const wheels = [];
    root.updateMatrixWorld(true);
    const invRoot = root.matrixWorld.clone().invert();

    const meshes = [];
    root.traverse((c) => {
        if (c.isMesh && c.geometry && c.geometry.attributes && c.geometry.attributes.position) {
            meshes.push(c);
        }
    });
    if (meshes.length === 0) return wheels;

    // Langkah 1: Hitung bounding box mobil dalam ruang LOKAL root
    const carMin = new Vec3(Infinity, Infinity, Infinity);
    const carMax = new Vec3(-Infinity, -Infinity, -Infinity);
    const v = new Vec3();
    const meshToRoots = meshes.map((mesh) => invRoot.clone().multiply(mesh.matrixWorld));

    let totalVerts = 0;
    const meshOffsets = [];
    for (let mi = 0; mi < meshes.length; mi++) {
        meshOffsets.push(totalVerts);
        const pos = meshes[mi].geometry.attributes.position;
        totalVerts += pos.count;
        const m2r = meshToRoots[mi];
        for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(m2r);
            if (v.x < carMin.x) carMin.x = v.x;
            if (v.y < carMin.y) carMin.y = v.y;
            if (v.z < carMin.z) carMin.z = v.z;
            if (v.x > carMax.x) carMax.x = v.x;
            if (v.y > carMax.y) carMax.y = v.y;
            if (v.z > carMax.z) carMax.z = v.z;
        }
    }

    const sizeX = carMax.x - carMin.x;
    const sizeY = carMax.y - carMin.y;
    const sizeZ = carMax.z - carMin.z;
    const longIsZ = sizeZ >= sizeX;
    const W = longIsZ ? sizeX : sizeZ;
    const L = longIsZ ? sizeZ : sizeX;
    const midLat = longIsZ ? (carMin.x + carMax.x) * 0.5 : (carMin.z + carMax.z) * 0.5;
    const midLong = longIsZ ? (carMin.z + carMax.z) * 0.5 : (carMin.x + carMax.x) * 0.5;
    const minY = carMin.y;
    const maxDim = Math.max(sizeX, sizeY, sizeZ, 1e-5);

    // Langkah 2: Connected Components (Union-Find) berbasis posisi 3D terkuantisasi (~1.4 mm)
    // Menyatukan jahitan UV & pecahan chunk Draco untuk tiap ban secara UTUH (0% kopong!),
    // sekaligus memisahkan ban dari wheel brow, sayap depan, sidepod, dan suspensi secara topologis!
    const parent = new Int32Array(totalVerts);
    for (let i = 0; i < totalVerts; i++) parent[i] = i;

    function find(x) {
        let r = x;
        while (parent[r] !== r) r = parent[r];
        while (parent[x] !== r) {
            const nxt = parent[x];
            parent[x] = r;
            x = nxt;
        }
        return r;
    }
    function unite(a, b) {
        const ra = find(a);
        const rb = find(b);
        if (ra !== rb) parent[rb] = ra;
    }

    const qScale = 12000 / maxDim;
    const posMap = new Map();
    for (let mi = 0; mi < meshes.length; mi++) {
        const pos = meshes[mi].geometry.attributes.position;
        const m2r = meshToRoots[mi];
        const off = meshOffsets[mi];
        for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(m2r);
            const ix = Math.round((v.x - carMin.x) * qScale);
            const iy = Math.round((v.y - carMin.y) * qScale);
            const iz = Math.round((v.z - carMin.z) * qScale);
            const key = ix * 268435456 + iy * 16384 + iz;
            const prev = posMap.get(key);
            const gid = off + i;
            if (prev === undefined) {
                posMap.set(key, gid);
            } else {
                unite(prev, gid);
            }
        }
    }
    posMap.clear();

    // Hubungkan 3 vertex dalam setiap segitiga
    for (let mi = 0; mi < meshes.length; mi++) {
        const geom = meshes[mi].geometry;
        const pos = geom.attributes.position;
        const idx = geom.index;
        const off = meshOffsets[mi];
        const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
        for (let t = 0; t < triCount; t++) {
            const i0 = off + (idx ? idx.getX(t * 3) : t * 3);
            const i1 = off + (idx ? idx.getX(t * 3 + 1) : t * 3 + 1);
            const i2 = off + (idx ? idx.getX(t * 3 + 2) : t * 3 + 2);
            unite(i0, i1);
            unite(i0, i2);
        }
    }

    // Langkah 3: Hitung bounding box & jumlah segitiga tiap Connected Component
    const compStats = new Map();
    for (let mi = 0; mi < meshes.length; mi++) {
        const geom = meshes[mi].geometry;
        const pos = geom.attributes.position;
        const idx = geom.index;
        const m2r = meshToRoots[mi];
        const off = meshOffsets[mi];
        const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
        for (let t = 0; t < triCount; t++) {
            const li0 = idx ? idx.getX(t * 3) : t * 3;
            const li1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
            const li2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
            const cid = find(off + li0);
            let st = compStats.get(cid);
            if (!st) {
                st = {
                    cid, triCount: 0,
                    minLat: Infinity, maxLat: -Infinity,
                    minY: Infinity, maxY: -Infinity,
                    minLng: Infinity, maxLng: -Infinity
                };
                compStats.set(cid, st);
            }
            st.triCount++;
            const lis = [li0, li1, li2];
            for (let k = 0; k < 3; k++) {
                v.fromBufferAttribute(pos, lis[k]).applyMatrix4(m2r);
                const lat = longIsZ ? v.x : v.z;
                const lng = longIsZ ? v.z : v.x;
                if (lat < st.minLat) st.minLat = lat;
                if (lat > st.maxLat) st.maxLat = lat;
                if (v.y < st.minY) st.minY = v.y;
                if (v.y > st.maxY) st.maxY = v.y;
                if (lng < st.minLng) st.minLng = lng;
                if (lng > st.maxLng) st.maxLng = lng;
            }
        }
    }

    // Langkah 4: Pilih tepat 4 komponen BAN UTAMA (1 per kuadran FL/FR/RL/RR)
    const quadBest = [null, null, null, null];
    compStats.forEach((st) => {
        if (st.triCount < 35) return;
        const sY = st.maxY - st.minY;
        const sLng = st.maxLng - st.minLng;
        const sLat = st.maxLat - st.minLat;
        if (sY < 0.065 * L || sY > 0.22 * L) return;
        const aspect = sY / Math.max(sLng, 1e-5);
        if (aspect < 0.78 || aspect > 1.28) return;
        if (sLat < 0.04 * W || sLat > 0.30 * W) return;
        if (st.minY > minY + 0.12 * sizeY) return;
        const cLat = (st.minLat + st.maxLat) * 0.5;
        const cLng = (st.minLng + st.maxLng) * 0.5;
        const dLat = cLat - midLat;
        const dLng = cLng - midLong;
        const outerAbs = Math.max(Math.abs(st.minLat - midLat), Math.abs(st.maxLat - midLat));
        if (outerAbs < 0.41 * W) return;

        const qIdx = (dLng >= 0 ? 2 : 0) + (dLat >= 0 ? 1 : 0);
        if (!quadBest[qIdx] || st.triCount > quadBest[qIdx].triCount) {
            quadBest[qIdx] = st;
        }
    });

    const validZones = [];
    const compToZone = new Map();
    const quadToZone = [null, null, null, null];

    for (let qi = 0; qi < 4; qi++) {
        const tire = quadBest[qi];
        if (!tire) continue;
        const cLat = (tire.minLat + tire.maxLat) * 0.5;
        const cY = (tire.minY + tire.maxY) * 0.5;
        const cLng = (tire.minLng + tire.maxLng) * 0.5;
        const r = Math.max((tire.maxY - tire.minY) * 0.5, (tire.maxLng - tire.minLng) * 0.5);
        const zIdx = validZones.length;
        const zone = {
            qi,
            isMirrorFallback: false,
            tireCid: tire.cid,
            side: (cLat >= midLat) ? 1 : -1,
            center: longIsZ ? new Vec3(cLat, cY, cLng) : new Vec3(cLng, cY, cLat),
            cLat, cY, cLng, r,
            minLat: tire.minLat, maxLat: tire.maxLat,
            minY: tire.minY, maxY: tire.maxY,
            minLng: tire.minLng, maxLng: tire.maxLng,
            axisVec: longIsZ ? new Vec3(1, 0, 0) : new Vec3(0, 0, 1),
            trisByMat: new Map()
        };
        validZones.push(zone);
        quadToZone[qi] = zone;
        compToZone.set(tire.cid, zIdx);
    }

    // Jika 1 dari 4 kuadran tidak terdeteksi sebagai komponen terpisah (mis. menempel 1 vertex ke hub di AMR23),
    // cerminkan geometri eksak dari ban sisi seberangnya (kiri <-> kanan) agar keempat roda selalu berputar!
    for (let qi = 0; qi < 4; qi++) {
        if (quadToZone[qi]) continue;
        const opp = quadToZone[qi ^ 1];
        if (!opp) continue;
        const mSide = -opp.side;
        const mCLat = 2 * midLat - opp.cLat;
        const mMinLat = 2 * midLat - opp.maxLat;
        const mMaxLat = 2 * midLat - opp.minLat;
        const zone = {
            qi,
            isMirrorFallback: true,
            tireCid: -1,
            side: mSide,
            center: longIsZ ? new Vec3(mCLat, opp.cY, opp.cLng) : new Vec3(opp.cLng, opp.cY, mCLat),
            cLat: mCLat, cY: opp.cY, cLng: opp.cLng, r: opp.r,
            minLat: mMinLat, maxLat: mMaxLat,
            minY: opp.minY, maxY: opp.maxY,
            minLng: opp.minLng, maxLng: opp.maxLng,
            axisVec: longIsZ ? new Vec3(1, 0, 0) : new Vec3(0, 0, 1),
            trisByMat: new Map()
        };
        validZones.push(zone);
        quadToZone[qi] = zone;
    }

    // Langkah 4B: Hitung pusat lingkaran ban (cY, cLng) & sumbu putar eksak dari bidang sidewall luar (36-Bin)
    // Setiap 10° hanya diwakili 1 titik terluar pada sidewall -> 100% bebas bias kepadatan vertex,
    // sehingga ban dengan toe-in / camber / kemiringan node (seperti W15) berputar lurus tanpa goyang kiri-kanan!
    const canonicalAxis = longIsZ ? new Vec3(1, 0, 0) : new Vec3(0, 0, 1);
    const tireVertsByZone = validZones.map(() => []);
    for (let mi = 0; mi < meshes.length; mi++) {
        const pos = meshes[mi].geometry.attributes.position;
        const m2r = meshToRoots[mi];
        const off = meshOffsets[mi];
        for (let i = 0; i < pos.count; i++) {
            const zIdx = compToZone.get(find(off + i));
            if (zIdx !== undefined) {
                v.fromBufferAttribute(pos, i).applyMatrix4(m2r);
                tireVertsByZone[zIdx].push(v.x, v.y, v.z);
            }
        }
    }

    for (let zi = 0; zi < validZones.length; zi++) {
        const z = validZones[zi];
        const pts = tireVertsByZone[zi];
        const n = Math.floor(pts.length / 3);
        if (n < 36) continue;

        const bins = 36;
        const maxR2 = new Float64Array(bins);
        const binY = new Float64Array(bins);
        const binL = new Float64Array(bins);
        maxR2.fill(-1);

        const cy0 = z.cY;
        const cl0 = z.cLng;
        for (let i = 0; i < n; i++) {
            const py = pts[i * 3 + 1];
            const pl = longIsZ ? pts[i * 3 + 2] : pts[i * 3];
            const dy = py - cy0;
            const dl = pl - cl0;
            const r2 = dy * dy + dl * dl;
            const ang = Math.atan2(dy, dl) + Math.PI;
            let k = Math.floor((ang / (2 * Math.PI)) * bins);
            if (k < 0) k = 0;
            if (k >= bins) k = bins - 1;
            if (r2 > maxR2[k]) {
                maxR2[k] = r2;
                binY[k] = py;
                binL[k] = pl;
            }
        }

        const midYs = [], midLs = [];
        for (let k = 0; k < 18; k++) {
            if (maxR2[k] > 0 && maxR2[k + 18] > 0) {
                midYs.push((binY[k] + binY[k + 18]) * 0.5);
                midLs.push((binL[k] + binL[k + 18]) * 0.5);
            }
        }
        if (midYs.length >= 8) {
            midYs.sort((a, b) => a - b);
            midLs.sort((a, b) => a - b);
            const medY = midYs[Math.floor(midYs.length / 2)];
            const medL = midLs[Math.floor(midLs.length / 2)];
            if (Math.hypot(medY - z.cY, medL - z.cLng) < 0.20 * z.r) {
                z.cY = medY;
                z.cLng = medL;
                z.center = longIsZ ? new Vec3(z.cLat, z.cY, z.cLng) : new Vec3(z.cLng, z.cY, z.cLat);
            }
        }

        // Fit bidang datar sidewall luar dari 36 bin sudut berbobot sama -> sumbu putar anti-goyang kiri-kanan
        const swMaxOut = new Float64Array(bins);
        const swX = new Float64Array(bins);
        const swY = new Float64Array(bins);
        const swZ = new Float64Array(bins);
        swMaxOut.fill(-1);
        const rMinSw = 0.55 * z.r;
        const rMaxSw = 0.96 * z.r;

        for (let i = 0; i < n; i++) {
            const px = pts[i * 3], py = pts[i * 3 + 1], pz = pts[i * 3 + 2];
            const plat = longIsZ ? px : pz;
            const plng = longIsZ ? pz : px;
            const outDist = z.side * (plat - z.cLat);
            if (outDist <= 0) continue;
            const rr = Math.hypot(py - z.cY, plng - z.cLng);
            if (rr < rMinSw || rr > rMaxSw) continue;
            const ang = Math.atan2(py - z.cY, plng - z.cLng) + Math.PI;
            let k = Math.floor((ang / (2 * Math.PI)) * bins);
            if (k < 0) k = 0;
            if (k >= bins) k = bins - 1;
            if (outDist > swMaxOut[k]) {
                swMaxOut[k] = outDist;
                swX[k] = px;
                swY[k] = py;
                swZ[k] = pz;
            }
        }

        let mx = 0, my = 0, mz = 0, swCnt = 0;
        for (let k = 0; k < bins; k++) {
            if (swMaxOut[k] > 0) {
                mx += swX[k]; my += swY[k]; mz += swZ[k];
                swCnt++;
            }
        }
        if (swCnt >= 18) {
            mx /= swCnt; my /= swCnt; mz /= swCnt;
            let cxx = 0, cyy = 0, czz = 0, cxy = 0, cxz = 0, cyz = 0;
            for (let k = 0; k < bins; k++) {
                if (swMaxOut[k] <= 0) continue;
                const dx = swX[k] - mx, dy = swY[k] - my, dz = swZ[k] - mz;
                cxx += dx * dx; cyy += dy * dy; czz += dz * dz;
                cxy += dx * dy; cxz += dx * dz; cyz += dy * dz;
            }
            const tr = cxx + cyy + czz;
            if (tr > 1e-10) {
                const m00 = tr - cxx, m11 = tr - cyy, m22 = tr - czz;
                const m01 = -cxy, m02 = -cxz, m12 = -cyz;
                let ax = canonicalAxis.x, ay = canonicalAxis.y, az = canonicalAxis.z;
                for (let it = 0; it < 20; it++) {
                    const nx = m00 * ax + m01 * ay + m02 * az;
                    const ny = m01 * ax + m11 * ay + m12 * az;
                    const nz = m02 * ax + m12 * ay + m22 * az;
                    const len = Math.hypot(nx, ny, nz);
                    if (len < 1e-12) break;
                    ax = nx / len; ay = ny / len; az = nz / len;
                }
                const dot = ax * canonicalAxis.x + ay * canonicalAxis.y + az * canonicalAxis.z;
                if (dot < 0) { ax = -ax; ay = -ay; az = -az; }
                if (Math.abs(dot) >= 0.98) {
                    z.axisVec = new Vec3(ax, ay, az);
                }
            }
        }
    }

    // Jika ada kuadran mirror-fallback, sinkronkan pusat (cY, cLng) & sumbu cermin eksak dari ban sisi seberang
    for (const z of validZones) {
        if (!z.isMirrorFallback) continue;
        const opp = quadToZone[z.qi ^ 1];
        if (opp) {
            z.cY = opp.cY;
            z.cLng = opp.cLng;
            z.center = longIsZ ? new Vec3(z.cLat, z.cY, z.cLng) : new Vec3(z.cLng, z.cY, z.cLat);
            if (opp.axisVec) {
                z.axisVec = longIsZ
                    ? new Vec3(opp.axisVec.x, -opp.axisVec.y, -opp.axisVec.z)
                    : new Vec3(-opp.axisVec.x, -opp.axisVec.y, opp.axisVec.z);
                z.axisVec.normalize();
            }
        }
    }

    // Langkah 5: Gabungkan komponen velg / wheel cover / logo Pirelli yang berada 100% DI DALAM kotak ban
    if (validZones.length > 0) {
        compStats.forEach((st) => {
            if (compToZone.has(st.cid)) return;
            for (let zi = 0; zi < validZones.length; zi++) {
                const z = validZones[zi];
                if (z.isMirrorFallback) continue;
                const tolR = z.r * 0.025;
                const tolLatIn = 0.004 * W;
                const tolLatOut = 0.015 * W;
                const latOk = z.side > 0
                    ? (st.minLat >= z.minLat - tolLatIn && st.maxLat <= z.maxLat + tolLatOut)
                    : (st.minLat >= z.minLat - tolLatOut && st.maxLat <= z.maxLat + tolLatIn);
                if (latOk &&
                    st.minY >= z.minY - tolR && st.maxY <= z.maxY + tolR &&
                    st.minLng >= z.minLng - tolR && st.maxLng <= z.maxLng + tolR) {
                    compToZone.set(st.cid, zi);
                    break;
                }
            }
        });
    }

    if (validZones.length === 0) return wheels;

    const mirrorZones = validZones
        .map((z, idx) => ({ z, idx }))
        .filter((item) => item.z.isMirrorFallback);

    function classifyMirrorPoint(pt) {
        const lat = longIsZ ? pt.x : pt.z;
        const lng = longIsZ ? pt.z : pt.x;
        for (let i = 0; i < mirrorZones.length; i++) {
            const { z, idx } = mirrorZones[i];
            const tolLatIn = 0.003 * W;
            const tolLatOut = 0.015 * W;
            const inLat = z.side > 0
                ? (lat >= z.minLat + tolLatIn && lat <= z.maxLat + tolLatOut)
                : (lat >= z.minLat - tolLatOut && lat <= z.maxLat - tolLatIn);
            if (!inLat) continue;
            const dY = pt.y - z.cY;
            const dLng = lng - z.cLng;
            const maxR = z.r * 1.025;
            if (dY * dY + dLng * dLng <= maxR * maxR) return idx;
        }
        return -1;
    }

    const v0 = new Vec3(), v1 = new Vec3(), v2 = new Vec3();
    const n0 = new Vec3();

    // Langkah 6: Pindahkan 100% segitiga tiap komponen roda ke Pivot Group lokal root (0mm geser, 0% kopong!)
    for (let mi = 0; mi < meshes.length; mi++) {
        const mesh = meshes[mi];
        const m2r = meshToRoots[mi];
        const geom = mesh.geometry;
        const pos = geom.attributes.position;
        const norm = geom.attributes.normal;
        const uv = geom.attributes.uv;
        const idx = geom.index;
        const off = meshOffsets[mi];
        const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);

        const chassisIdx = [];
        let movedAny = false;

        for (let t = 0; t < triCount; t++) {
            const i0 = idx ? idx.getX(t * 3) : t * 3;
            const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
            const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

            let zIdx = compToZone.get(find(off + i0));
            let vertsLoaded = false;

            if (zIdx === undefined && mirrorZones.length > 0) {
                v0.fromBufferAttribute(pos, i0).applyMatrix4(m2r);
                v1.fromBufferAttribute(pos, i1).applyMatrix4(m2r);
                v2.fromBufferAttribute(pos, i2).applyMatrix4(m2r);
                vertsLoaded = true;
                const m0 = classifyMirrorPoint(v0);
                if (m0 >= 0 && classifyMirrorPoint(v1) === m0 && classifyMirrorPoint(v2) === m0) {
                    zIdx = m0;
                }
            }

            if (zIdx !== undefined) {
                movedAny = true;
                const z = validZones[zIdx];
                if (!vertsLoaded) {
                    v0.fromBufferAttribute(pos, i0).applyMatrix4(m2r);
                    v1.fromBufferAttribute(pos, i1).applyMatrix4(m2r);
                    v2.fromBufferAttribute(pos, i2).applyMatrix4(m2r);
                }

                let bucket = z.trisByMat.get(mesh.material);
                if (!bucket) {
                    bucket = { pos: [], norm: [], uv: [], hasNorm: !!norm, hasUv: !!uv };
                    z.trisByMat.set(mesh.material, bucket);
                }
                const verts = [v0, v1, v2];
                const inds = [i0, i1, i2];
                for (let k = 0; k < 3; k++) {
                    bucket.pos.push(
                        verts[k].x - z.center.x,
                        verts[k].y - z.center.y,
                        verts[k].z - z.center.z
                    );
                    if (norm) {
                        n0.fromBufferAttribute(norm, inds[k]).transformDirection(m2r);
                        bucket.norm.push(n0.x, n0.y, n0.z);
                    }
                    if (uv) {
                        bucket.uv.push(uv.getX(inds[k]), uv.getY(inds[k]));
                    }
                }
            } else {
                chassisIdx.push(i0, i1, i2);
            }
        }

        if (movedAny) {
            geom.setIndex(chassisIdx);
        }
    }

    // Langkah 7: Pasang 4 Pivot Group roda tepat di as roda lokal root (skala 1:1)
    // + Auto-simetri lateral: jika salah satu ban (mis. kiri depan AMR23) lebih keluar dari sisi seberangnya,
    // rapatkan ban yang lebih keluar ke jarak simetris terhadap garis tengah sasis!
    let topMinLat = Infinity, topMaxLat = -Infinity;
    for (let mi = 0; mi < meshes.length; mi++) {
        const pos = meshes[mi].geometry.attributes.position;
        const m2r = meshToRoots[mi];
        for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(m2r);
            if (v.y >= minY + 0.68 * sizeY) {
                const lat = longIsZ ? v.x : v.z;
                if (lat < topMinLat) topMinLat = lat;
                if (lat > topMaxLat) topMaxLat = lat;
            }
        }
    }
    const chassisMidLat = (Number.isFinite(topMinLat) && Number.isFinite(topMaxLat))
        ? (topMinLat + topMaxLat) * 0.5
        : midLat;

    const zonePivots = new Map();
    for (const z of validZones) {
        if (z.trisByMat.size === 0) continue;
        const pivot = new GroupCtor();
        pivot.position.copy(z.center);

        z.trisByMat.forEach((bucket, mat) => {
            const g = new GeomCtor();
            g.setAttribute('position', new AttrCtor(new Float32Array(bucket.pos), 3));
            if (bucket.hasNorm && bucket.norm.length > 0) {
                g.setAttribute('normal', new AttrCtor(new Float32Array(bucket.norm), 3));
            } else {
                g.computeVertexNormals();
            }
            if (bucket.hasUv && bucket.uv.length > 0) {
                g.setAttribute('uv', new AttrCtor(new Float32Array(bucket.uv), 2));
            }
            const wMesh = new MeshCtor(g, mat);
            wMesh.castShadow = true;
            wMesh.receiveShadow = true;
            pivot.add(wMesh);
        });

        root.add(pivot);
        zonePivots.set(z.qi, { z, pivot });
        wheels.push({ pivot, axis: longIsZ ? 'x' : 'z', axisVec: z.axisVec, dir: 1 });
    }

    // Rapatkan pasangan roda kiri-kanan (belakang: 0&1, depan: 2&3) jika ada celah asimetris pada model asli
    const latAxis = longIsZ ? 'x' : 'z';
    for (const [qL, qR] of [[0, 1], [2, 3]]) {
        const left = zonePivots.get(qL);
        const right = zonePivots.get(qR);
        if (!left || !right) continue;
        const distL = Math.abs(left.z.cLat - chassisMidLat);
        const distR = Math.abs(right.z.cLat - chassisMidLat);
        const diff = Math.abs(distL - distR);
        if (diff > 0.002 * W && diff < 0.045 * W) {
            if (distL > distR) {
                left.pivot.position[latAxis] = chassisMidLat + Math.sign(left.z.cLat - chassisMidLat) * distR;
            } else {
                right.pivot.position[latAxis] = chassisMidLat + Math.sign(right.z.cLat - chassisMidLat) * distL;
            }
        }
    }

    return wheels;
}

function setupARWheelSpin() {
    stopARWheelSpin();
    if (!mainViewer || !currentActiveModel) return;
    try {
        const sceneSym = Object.getOwnPropertySymbols(mainViewer).find((s) => s.description === 'scene');
        if (!sceneSym) return;
        const mvScene = mainViewer[sceneSym];
        if (!mvScene || !mvScene.model) return;

        const root = mvScene.model;
        let sampleMesh = null;
        root.traverse((c) => { if (!sampleMesh && c.isMesh) sampleMesh = c; });
        if (!sampleMesh) return;

        const Vec3 = sampleMesh.position.constructor;
        const GroupCtor = root.constructor;
        const MeshCtor = sampleMesh.constructor;
        const GeomCtor = sampleMesh.geometry.constructor;
        const AttrCtor = sampleMesh.geometry.attributes.position.constructor;

        const pivots = [];

        if (currentActiveModel === 'ferrari') {
            const wheelNodes = [];
            root.traverse((c) => {
                if (c.name && /^WHEEL_(LF|RF|LR|RR)/i.test(c.name)) wheelNodes.push(c);
            });
            wheelNodes.forEach((wn) => {
                const res = repivotARObject(wn, wn.parent, Vec3, GroupCtor);
                if (res) pivots.push({ pivot: res.pivot, axis: 'x', dir: 1 });
            });
        } else if (currentActiveModel === 'ducati') {
            const wheelMeshes = [];
            const paddockObjs = [];
            root.traverse((c) => {
                if ((c.name && /Part10/i.test(c.name)) ||
                    (c.isMesh && c.material && c.material.name && /Part10/i.test(c.material.name))) {
                    paddockObjs.push(c);
                } else if (c.isMesh && c.material && c.material.name === 'Part8_Mat') {
                    wheelMeshes.push(c);
                }
            });
            paddockObjs.forEach((p) => {
                p.visible = false;
                p.castShadow = false;
                p.receiveShadow = false;
                if (p.parent) p.parent.remove(p);
            });
            wheelMeshes.forEach((wm) => {
                const res = repivotARObject(wm, wm.parent, Vec3, GroupCtor);
                if (res) {
                    // Dalam ruang lokal parent Ducati, poros as roda selalu sumbu X (lebar terkecil)
                    pivots.push({ pivot: res.pivot, axis: 'x', dir: 1 });
                }
            });
            if (typeof mvScene.queueRender === 'function') {
                mvScene.queueRender();
            }
        } else {
            const baked = extractBakedWheelsGeneric(root, Vec3, GroupCtor, MeshCtor, GeomCtor, AttrCtor);
            pivots.push(...baked);
        }

        if (pivots.length > 0) {
            arWheelPivots = pivots;
            arWheelScene = mvScene;
            arWheelLastTime = performance.now();
            const spinLoop = (now) => {
                if (!arWheelScene || arWheelPivots.length === 0) return;
                const dt = Math.min(0.05, (now - arWheelLastTime) / 1000);
                arWheelLastTime = now;
                const spinStep = dt * 11.5; // Putaran roda stabil seperti mobil melaju
                for (let i = 0; i < arWheelPivots.length; i++) {
                    const w = arWheelPivots[i];
                    if (w.axisVec && typeof w.pivot.rotateOnAxis === 'function') {
                        w.pivot.rotateOnAxis(w.axisVec, spinStep * w.dir);
                    } else {
                        w.pivot.rotation[w.axis] += spinStep * w.dir;
                    }
                }
                if (typeof arWheelScene.queueRender === 'function') {
                    arWheelScene.queueRender();
                }
                arWheelRaf = requestAnimationFrame(spinLoop);
            };
            arWheelRaf = requestAnimationFrame(spinLoop);
            console.log(`🛞 Animasi roda berputar aktif (${pivots.length} roda) di AR Viewer!`);
        }
    } catch (e) {
        console.warn('AR wheel spin skipped:', e);
    }
}

function showLoader(vehicleName) {
    if (modelLoader) {
        if (loaderText) loaderText.innerText = `Memuat ${vehicleName || 'Model 3D'}... 0%`;
        modelLoader.classList.add('show');
    }
}

function hideLoader() {
    if (modelLoader) {
        modelLoader.classList.remove('show');
    }
}

// Mengunduh Model 3D hingga 100% Selesai Sebelum Membunyikan Suara
async function ensureModelPreloaded(key) {
    if (loadedModelKeys.has(key)) return;
    const data = VEHICLES[key];
    if (!data || !data.src) return;

    showLoader(data.name);

    try {
        const response = await fetch(data.src);
        if (!response.ok) throw new Error('Fetch failed');

        const contentLength = +response.headers.get('Content-Length');
        const reader = response.body ? response.body.getReader() : null;

        if (reader && contentLength) {
            let received = 0;
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                received += value.length;
                const pct = Math.min(100, Math.round((received / contentLength) * 100));
                if (loaderText) {
                    loaderText.innerText = `Memuat ${data.name}... ${pct}%`;
                }
            }
        }
        loadedModelKeys.add(key);
    } catch (e) {
        console.warn('Preload fetch fallback:', e);
        loadedModelKeys.add(key);
    } finally {
        hideLoader();
    }
}

// Kontrol Suara (Mute / Unmute)
function toggleSound() {
    soundEnabled = !soundEnabled;
    const btns = document.querySelectorAll('.sound-toggle-btn');
    btns.forEach(b => b.innerText = soundEnabled ? '🔊' : '🔇');
    showToast(soundEnabled ? 'Suara & Musik F1: Aktif 🔊' : 'Suara Dimatikan 🔇', soundEnabled ? '🔊' : '🔇');
    if (soundEnabled) {
        unlockAudio();
        if (currentActiveModel) {
            // Saat model mobil muncul, hanya mainkan sound mesin mobil
            if (VEHICLES[currentActiveModel] && VEHICLES[currentActiveModel].sound) {
                startCarEngineSound(VEHICLES[currentActiveModel].sound);
            }
        } else {
            // Di tampilan awal scanner sebelum scan, mainkan F1 Theme Song
            startF1Theme();
        }
    } else {
        stopF1Theme(false);
        stopCarEngineSound(false);
    }
}

// Auto-unlock AudioContext & HTML5 Audio untuk aturan Autoplay Policy browser HP
function unlockAudio() {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        // Pre-warm audio elements agar instan saat dimainkan
        const themeEl = document.getElementById('snd-f1-theme');
        const engEl = document.getElementById('snd-car-engine');
        if (themeEl && themeEl.paused) { themeEl.load(); }
        if (engEl && engEl.paused) { engEl.load(); }

        // Jika di tampilan awal scanner dan belum ada mobil aktif, mulai putar F1 Theme Song
        if (!currentActiveModel && soundEnabled) {
            startF1Theme();
        }
    } catch (e) {}
}
window.addEventListener('click', unlockAudio, { passive: true });
window.addEventListener('touchstart', unlockAudio, { passive: true });

// Memutar Theme Song Resmi Formula 1 (Brian Tyler) di Tampilan Awal Scanner
function startF1Theme() {
    if (!soundEnabled || currentActiveModel) return; // Tidak diputar jika model 3D mobil sedang aktif
    const themeEl = document.getElementById('snd-f1-theme');
    if (!themeEl) return;

    if (themeFadeTimer) {
        clearInterval(themeFadeTimer);
        themeFadeTimer = null;
    }

    try {
        themeEl.volume = 0.05;
        const playPromise = themeEl.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                // Smooth fade-in volume ke ~0.55 agar terdengar megah dan tidak bising
                let vol = 0.05;
                themeFadeTimer = setInterval(() => {
                    vol += 0.05;
                    if (vol >= 0.55) {
                        vol = 0.55;
                        clearInterval(themeFadeTimer);
                        themeFadeTimer = null;
                    }
                    themeEl.volume = vol;
                }, 50);
            }).catch(e => {
                console.log('Autoplay audio theme prevented:', e);
            });
        }
    } catch (e) {
        console.warn('F1 theme play error:', e);
    }
}

// Menghentikan Theme Song Formula 1 dengan Fade Out
function stopF1Theme(fadeOut = true) {
    const themeEl = document.getElementById('snd-f1-theme');
    if (!themeEl) return;

    if (themeFadeTimer) {
        clearInterval(themeFadeTimer);
        themeFadeTimer = null;
    }

    if (!fadeOut) {
        themeEl.pause();
        themeEl.currentTime = 0;
        return;
    }

    let vol = themeEl.volume;
    themeFadeTimer = setInterval(() => {
        vol -= 0.1;
        if (vol <= 0.02) {
            themeEl.pause();
            themeEl.currentTime = 0;
            themeEl.volume = 0.55;
            clearInterval(themeFadeTimer);
            themeFadeTimer = null;
        } else {
            themeEl.volume = vol;
        }
    }, 35);
}

let engineFadeTimer = null;

// Memutar Sound Mesin Asli Khusus Mobil F1 (Red Bull, Ferrari, Mercedes, Aston Martin)
function startCarEngineSound(soundUrl) {
    if (!soundEnabled || !soundUrl) return;
    const engEl = document.getElementById('snd-car-engine');
    if (!engEl) return;

    if (engineFadeTimer) {
        clearInterval(engineFadeTimer);
        engineFadeTimer = null;
    }

    try {
        // Pasang file audio mobil spesifik jika berbeda
        if (!engEl.src.endsWith(soundUrl.replace(/^\.\//, ''))) {
            engEl.src = soundUrl;
            engEl.load();
        }
        engEl.currentTime = 0;
        engEl.volume = 0.05;
        const playPromise = engEl.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                let vol = 0.05;
                engineFadeTimer = setInterval(() => {
                    vol += 0.05;
                    if (vol >= 0.65) {
                        vol = 0.65;
                        clearInterval(engineFadeTimer);
                        engineFadeTimer = null;
                    }
                    engEl.volume = vol;
                }, 50);
            }).catch(e => {
                console.log('Autoplay car engine sound prevented:', e);
            });
        }
    } catch (e) {
        console.warn('Car engine sound error:', e);
    }
}

// Menghentikan Sound Mesin Mobil dengan Fade Out Halus
function stopCarEngineSound(fadeOut = true) {
    const engEl = document.getElementById('snd-car-engine');
    if (!engEl) return;

    if (engineFadeTimer) {
        clearInterval(engineFadeTimer);
        engineFadeTimer = null;
    }

    if (!fadeOut) {
        engEl.pause();
        engEl.currentTime = 0;
        return;
    }

    let vol = engEl.volume;
    engineFadeTimer = setInterval(() => {
        vol -= 0.1;
        if (vol <= 0.04) {
            engEl.pause();
            engEl.currentTime = 0;
            engEl.volume = 0.65;
            clearInterval(engineFadeTimer);
            engineFadeTimer = null;
        } else {
            engEl.volume = vol;
        }
    }, 30);
}

// Mengatur Suara Mobil Formula 1 Saat Model Masuk / Keluar
function playF1EngineSound(type = 'in', vehicleKey = null) {
    if (!soundEnabled) return;
    unlockAudio();

    // Putar sound mesin mobil autentik jika mobil masuk
    if (type === 'in' && vehicleKey && VEHICLES[vehicleKey] && VEHICLES[vehicleKey].sound) {
        startCarEngineSound(VEHICLES[vehicleKey].sound);
    } else if (type === 'out') {
        stopCarEngineSound(true);
    }

    // Haptic Feedback / Getaran Ponsel
    if (navigator.vibrate) {
        try {
            if (type === 'in') {
                navigator.vibrate([60, 40, 100, 50, 150]);
            } else {
                navigator.vibrate([100, 40, 180]);
            }
        } catch (e) {}
    }
}

// Memicu Efek Visual Kecepatan & Getaran Layar
function triggerSpeedFx() {
    const fx = document.getElementById('speed-fx');
    if (fx) {
        fx.classList.remove('active');
        void fx.offsetWidth;
        fx.classList.add('active');
        setTimeout(() => fx.classList.remove('active'), 650);
    }
    document.body.classList.remove('rumble');
    void document.body.offsetWidth;
    document.body.classList.add('rumble');
    setTimeout(() => document.body.classList.remove('rumble'), 380);
}

// Tampilkan Notifikasi Toast
function showToast(msg, icon = '🏎️') {
    const toast = document.getElementById('toast');
    document.getElementById('toast-msg').innerText = msg;
    document.getElementById('toast-icon').innerText = icon;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// Detector Native Barcode (Hardware acceleration pada browser modern)
let barcodeDetector = null;
if ('BarcodeDetector' in window) {
    try {
        barcodeDetector = new BarcodeDetector({ formats: ['qr_code'] });
        console.log('⚡ Native Hardware BarcodeDetector aktif!');
    } catch (e) {
        barcodeDetector = null;
    }
}

let isProcessingFrame = false;
let torchActive = false;
let lastScanAttemptTime = 0;
let scanFrameToggle = false;

function checkTorchSupport() {
    if (!videoStream) return;
    const track = videoStream.getVideoTracks()[0];
    const capabilities = track.getCapabilities ? track.getCapabilities() : {};
    const torchBtn = document.getElementById('torch-btn');
    if (torchBtn) {
        torchBtn.style.display = capabilities.torch ? 'flex' : 'none';
    }
}

async function toggleTorch() {
    if (!videoStream) return;
    const track = videoStream.getVideoTracks()[0];
    try {
        torchActive = !torchActive;
        await track.applyConstraints({
            advanced: [{ torch: torchActive }]
        });
        const torchBtn = document.getElementById('torch-btn');
        if (torchBtn) {
            torchBtn.innerText = torchActive ? '💡' : '🔦';
            torchBtn.style.background = torchActive ? '#eab308' : 'rgba(15, 23, 42, 0.85)';
        }
    } catch (e) {
        console.log('Torch error:', e);
    }
}

function flashReticle() {
    const reticle = document.querySelector('.reticle-container');
    if (reticle) {
        reticle.classList.add('locked');
        setTimeout(() => reticle.classList.remove('locked'), 500);
    }
}

// Tampilkan / Sembunyikan Layar Izin Kamera (AR Explorer Style)
function showCameraPermissionScreen(errorMsg = '') {
    const screen = document.getElementById('camera-permission-screen');
    const note = document.getElementById('camera-perm-note');
    if (screen) screen.classList.remove('hidden');
    if (note) {
        if (errorMsg) {
            note.innerText = errorMsg;
            note.classList.add('show');
        } else {
            note.innerText = '';
            note.classList.remove('show');
        }
    }
}

function hideCameraPermissionScreen() {
    const screen = document.getElementById('camera-permission-screen');
    const note = document.getElementById('camera-perm-note');
    if (screen) screen.classList.add('hidden');
    if (note) {
        note.innerText = '';
        note.classList.remove('show');
    }
}

async function requestCameraAndStart() {
    unlockAudio();
    const ok = await startCamera();
    if (ok && !currentActiveModel && soundEnabled) {
        startF1Theme();
    }
}

// Menyalakan Kamera HP dengan Continuous Autofocus & Macro
async function startCamera() {
    if (videoStream) {
        videoStream.getTracks().forEach(t => t.stop());
        videoStream = null;
    }

    try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('Browser tidak mendukung akses kamera.');
        }
        const constraints = {
            video: {
                facingMode: currentFacingMode,
                width: { ideal: 1280, min: 640 },
                height: { ideal: 720, min: 480 },
                advanced: [
                    { focusMode: 'continuous' },
                    { exposureMode: 'continuous' }
                ]
            },
            audio: false
        };
        videoStream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = videoStream;
        await video.play();

        hideCameraPermissionScreen();
        try { localStorage.setItem('webar_camera_granted', '1'); } catch (e) {}

        // Cek ketersediaan tombol lampu senter / torch
        checkTorchSupport();

        isScanning = true;
        requestAnimationFrame(scanLoop);
        return true;
    } catch (err) {
        console.warn('Camera error:', err);
        try { localStorage.removeItem('webar_camera_granted'); } catch (e) {}
        showCameraPermissionScreen('Akses kamera belum diizinkan. Mohon izinkan kamera pada browser Anda lalu tekan tombol di bawah.');
        return false;
    }
}

function switchCamera() {
    currentFacingMode = (currentFacingMode === 'environment') ? 'user' : 'environment';
    startCamera();
}

// Loop Deteksi QR Code di Kamera (Throttled ~7fps, Zero Canvas Realloc, Hemat Baterai & Anti-Lag)
async function scanLoop() {
    if (!isScanning) return;

    const nowMs = performance.now();
    const modalOpen = document.getElementById('qr-catalog-modal')?.classList.contains('show');
    // Jeda pemindaian saat model 3D sedang tampil, transisi, atau modal QR digital terbuka agar 3D 60fps mulus
    const scanIntervalMs = 140;

    if (!currentActiveModel && !modalOpen && !isTransitioning && !isProcessingFrame &&
        (nowMs - lastScanAttemptTime) >= scanIntervalMs &&
        video.readyState === video.HAVE_ENOUGH_DATA) {
        isProcessingFrame = true;
        lastScanAttemptTime = nowMs;
        let detectedData = null;

        // 1. STRATEGI UTAMA: Native Hardware BarcodeDetector (akselerasi hardware, nyaris 0% beban CPU JS)
        let hardwareOk = false;
        if (barcodeDetector) {
            try {
                const barcodes = await barcodeDetector.detect(video);
                hardwareOk = true;
                if (barcodes && barcodes.length > 0) {
                    detectedData = barcodes[0].rawValue;
                }
            } catch (e) {
                hardwareOk = false;
            }
        }

        // 2. STRATEGI KEDUA (Fallback jika BarcodeDetector tidak didukung): jsQR Ringan 480px
        if (!detectedData && !hardwareOk) {
            const maxDim = 480;
            const sw = video.videoWidth;
            const sh = video.videoHeight;
            const scale = Math.min(1, maxDim / Math.max(sw, sh));
            const targetW = Math.max(1, Math.floor(sw * scale));
            const targetH = Math.max(1, Math.floor(sh * scale));

            // Hindari realokasi buffer canvas berulang kali tiap frame
            if (canvas.width !== targetW || canvas.height !== targetH) {
                canvas.width = targetW;
                canvas.height = targetH;
            }
            ctx.drawImage(video, 0, 0, targetW, targetH);

            // Bergantian 1x scan area tengah / 1x full layar per tick (hemat 75% CPU dibanding double-pass attemptBoth)
            scanFrameToggle = !scanFrameToggle;
            let imgData;
            if (scanFrameToggle) {
                const cropSize = Math.floor(Math.min(targetW, targetH) * 0.72);
                const cropX = Math.floor((targetW - cropSize) / 2);
                const cropY = Math.floor((targetH - cropSize) / 2);
                imgData = ctx.getImageData(cropX, cropY, cropSize, cropSize);
            } else {
                imgData = ctx.getImageData(0, 0, targetW, targetH);
            }

            const code = jsQR(imgData.data, imgData.width, imgData.height, {
                inversionAttempts: 'dontInvert'
            });

            if (code && code.data) {
                detectedData = code.data;
            }
        }

        // Jika terdeteksi QR Code kendaraan
        if (detectedData) {
            const now = Date.now();
            const matchedKey = resolveModelKey(detectedData);

            if (matchedKey && VEHICLES[matchedKey]) {
                // Feedback visual: Kotak bidik menyala hijau seketika
                flashReticle();

                // Jalankan pergantian mobil jika berbeda dari yang sedang aktif
                if (matchedKey !== currentActiveModel) {
                    if (detectedData !== lastScannedText || (now - lastScanTime) > 1000) {
                        lastScannedText = detectedData;
                        lastScanTime = now;
                        switchVehicleTo(matchedKey);
                    }
                }
            }
        }

        isProcessingFrame = false;
    }

    requestAnimationFrame(scanLoop);
}

// Mengatur Transisi Pergantian Mobil (Tunggu 100% Terload Baru Muncul Suara Keluar & Masuk)
async function switchVehicleTo(newKey) {
    if (!VEHICLES[newKey] || isTransitioning) return;
    if (currentActiveModel === newKey) return;

    isTransitioning = true;
    const oldKey = currentActiveModel;
    const newData = VEHICLES[newKey];

    // 1. JIKA MODEL BELUM 100% TERLOAD, UNDUH HINGGA SELESAI (SUARA BELUM DIBUNYIKAN)
    if (!loadedModelKeys.has(newKey)) {
        await ensureModelPreloaded(newKey);
    }

    // 2. SETELAH 100% SELESAI, BARU JALANKAN SUARA & ANIMASI KELUAR / MASUK
    stopF1Theme(true);
    stopCarEngineSound(true);
    scannerOverlay.style.display = 'none';

    // KASUS 1: Ada mobil lama yang sedang tampil -> Mobil lama melaju keluar dulu dengan suara
    if (oldKey && oldKey !== newKey && mainViewer && mainViewer.classList.contains('active')) {
        console.log(`🚀 Model 100% siap. Mobil ${oldKey} melaju pergi...`);
        updateF1InfoCard(null);

        // BARU MAINKAN SOUND KELUAR
        playF1EngineSound('out');
        triggerSpeedFx();

        mainViewer.autoRotate = false;
        mainViewer.classList.remove('drive-in');
        mainViewer.classList.add('drive-out');

        // Tunggu animasi melaju pergi selesai (~420ms), lalu munculkan mobil baru
        setTimeout(() => {
            mainViewer.classList.remove('active', 'drive-out');

            // Mobil baru melaju masuk ke depan!
            launchNewCar(newKey, newData, true);
        }, 430);
        return;
    }

    // KASUS 2: Scan Pertama Kali (Belum ada mobil aktif)
    launchNewCar(newKey, newData, false);
}

// Meluncurkan Mobil Baru: Melaju Masuk ke Depan Layar Kamera
function launchNewCar(key, data, isSwitching) {
    console.log(`🏎️ Mobil ${key} melaju masuk ke depan!`);
    currentActiveModel = key;

    // Pasang src model yang sudah 100% di-cache
    mainViewer.src = data.src;

    // BARU MAINKAN SOUND FORMULA 1 MASUK
    // Putar sound mesin autentik khusus mobil yang discan (Red Bull, Ferrari, Mercedes, Aston Martin)
    playF1EngineSound('in', key);
    triggerSpeedFx();

    // Perbarui Badge HUD di Atas & Kartu Detail F1 (Khusus Mobil F1, bukan Ducati)
    badgeTitle.innerText = data.name;
    badgeCat.innerText = data.cat;
    modelBadge.style.borderColor = data.color;
    arUiOverlay.style.display = 'flex';
    updateF1InfoCard(data);

    showToast(isSwitching ? `🔄 Ganti ke ${data.name}!` : `🏎️ ${data.name} Melaju Masuk!`);

    // Posisi menghadap depan dan jalankan animasi meluncur masuk
    mainViewer.cameraOrbit = '0deg 75deg 105%';
    mainViewer.autoRotate = false;
    mainViewer.classList.remove('drive-out');
    mainViewer.classList.add('active', 'drive-in');

    // Setelah mobil sampai di depan (780ms), mulai rotasi interaktif 3D (Hanya sound mobil yang aktif)
    setTimeout(() => {
        mainViewer.classList.remove('drive-in');
        mainViewer.autoRotate = true;
        isTransitioning = false;
    }, 780);

    isScanning = true;
}

// Kembali ke Mode Scanner (Mobil Aktif Melaju Pergi Dahulu)
function resetToScanner() {
    if (isTransitioning) return;
    const oldKey = currentActiveModel;

    // Matikan Suara Mesin mobil saat kembali ke scanner
    stopCarEngineSound(true);

    if (oldKey && mainViewer && mainViewer.classList.contains('active')) {
        isTransitioning = true;
        updateF1InfoCard(null);
        playF1EngineSound('out');
        triggerSpeedFx();
        mainViewer.autoRotate = false;
        mainViewer.classList.remove('drive-in');
        mainViewer.classList.add('drive-out');

        setTimeout(() => {
            mainViewer.classList.remove('active', 'drive-out');
            mainViewer.removeAttribute('src'); // Kosongkan VRAM
            finishReset();
        }, 430);
        return;
    }

    finishReset();
}

function finishReset() {
    stopARWheelSpin();
    currentActiveModel = null;
    hideLoader();
    if (mainViewer) {
        mainViewer.classList.remove('active', 'drive-in', 'drive-out');
    }
    arUiOverlay.style.display = 'none';
    updateF1InfoCard(null);
    scannerOverlay.style.display = 'flex';
    lastScannedText = '';
    isScanning = true;
    isTransitioning = false;

    // Kembali ke tampilan awal: nyalakan kembali Theme Song F1
    startF1Theme();

    const url = new URL(window.location);
    url.searchParams.delete('model');
    window.history.replaceState({}, '', url);
}

// Buka Modal Pilihan Sirkuit (Catalunya / COTA)
function goToCircuit() {
    const key = currentActiveModel || 'redbull';
    const vNameEl = document.getElementById('circuit-vehicle-name');
    if (vNameEl && VEHICLES[key]) {
        vNameEl.innerText = VEHICLES[key].name;
    }
    const modal = document.getElementById('circuit-picker-modal');
    if (modal) {
        modal.classList.add('show');
    } else {
        window.location.href = `./sirkuit.html?model=${encodeURIComponent(key)}&circuit=catalunya`;
    }
}

function closeCircuitPickerModal() {
    const modal = document.getElementById('circuit-picker-modal');
    if (modal) modal.classList.remove('show');
}

function enterCircuit(circuitKey) {
    const key = currentActiveModel || 'redbull';
    const cKey = (circuitKey === 'cota') ? 'cota' : 'catalunya';
    closeCircuitPickerModal();
    window.location.href = `./sirkuit.html?model=${encodeURIComponent(key)}&circuit=${encodeURIComponent(cKey)}`;
}

// ========================================================
// MODAL DAFTAR MARKER & QR DIGITAL (SIMULASI SCAN LANGSUNG)
// ========================================================
let qrCatalogRendered = false;

function renderQrCatalog() {
    const listEl = document.getElementById('qr-catalog-list');
    if (!listEl || qrCatalogRendered) return;

    const qrMeta = {
        redbull: { num: '#1', shortSpec: '1.000+ HP • 355 km/j' },
        ferrari: { num: '#16', shortSpec: '1.000 HP • 350 km/j' },
        mercedes: { num: '#44', shortSpec: '1.000+ HP • 352 km/j' },
        astonmartin: { num: '#14', shortSpec: '1.000 HP • 348 km/j' },
        ducati: { num: '#93', shortSpec: '250+ HP • 350+ km/j' }
    };

    const fragment = document.createDocumentFragment();
    Object.entries(VEHICLES).forEach(([key, data]) => {
        const card = document.createElement('div');
        card.className = `qr-item-card qr-theme-${key}`;
        const accentColor = data.color === '#00594f' ? '#10b981' : (data.color || '#38bdf8');
        card.style.setProperty('--team-accent', accentColor);

        const isMoto = key === 'ducati';
        const meta = qrMeta[key] || { num: 'AR', shortSpec: data.cat };

        card.innerHTML = `
            <div class="qr-item-glow"></div>
            <div class="qr-item-top">
                <div class="qr-item-brand">
                    <span class="qr-item-num">${meta.num}</span>
                    <div>
                        <div class="qr-item-name">${data.name}</div>
                        <div class="qr-item-sub">${data.cat}</div>
                    </div>
                </div>
                <span class="qr-item-tag ${isMoto ? 'motogp' : ''}">${data.tag || 'PATTERN'}</span>
            </div>
            <div class="qr-marker-stage" data-qr-key="${key}">
                <span class="qr-corner tl"></span>
                <span class="qr-corner tr"></span>
                <span class="qr-corner bl"></span>
                <span class="qr-corner br"></span>
                <div class="qr-item-preview">
                    <div class="qr-marker-blackbox">
                        <img src="${data.qr}" alt="QR ${data.name}" loading="lazy" draggable="false">
                        <div class="qr-scan-beam"></div>
                    </div>
                    <div class="qr-marker-footer">
                        <span class="qr-marker-dot"></span>
                        <span>AR MARKER • ${key.toUpperCase()}</span>
                    </div>
                </div>
            </div>
            <div class="qr-item-caption">${meta.shortSpec}</div>
            <div class="qr-drag-hint">👆 Tahan lama QR lalu geser ke kotak scanner</div>
        `;

        const stageEl = card.querySelector('.qr-marker-stage');
        if (stageEl) {
            attachQrLongPressDrag(stageEl, key, data, accentColor);
        }
        fragment.appendChild(card);
    });

    listEl.innerHTML = '';
    listEl.appendChild(fragment);
    qrCatalogRendered = true;
}

// ========================================================
// LONG-PRESS & DRAG QR DIGITAL KE KOTAK SCANNER RETICLE
// ========================================================
let activeQrDrag = null;
const DEFAULT_SCANNER_INSTRUCTION = 'Arahkan Kamera ke QR Code Kendaraan';

function setScannerInstructionText(text, isReady = false) {
    const el = document.querySelector('.scanner-instruction');
    if (!el) return;
    el.innerText = text;
    el.classList.toggle('drag-ready', isReady);
}

function isPointInsideReticle(clientX, clientY) {
    const reticle = document.querySelector('.reticle-container');
    const pad = 34; // Margin toleransi nyaman untuk jari di layar sentuh
    if (reticle) {
        const r = reticle.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
            return (
                clientX >= r.left - pad &&
                clientX <= r.right + pad &&
                clientY >= r.top - pad &&
                clientY <= r.bottom + pad
            );
        }
    }
    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.5;
    return Math.abs(clientX - cx) <= 150 && Math.abs(clientY - cy) <= 150;
}

function createQrDragGhost(key, data, accentColor, x, y) {
    removeQrDragGhost();
    const ghost = document.createElement('div');
    ghost.id = 'qr-drag-ghost';
    ghost.style.setProperty('--team-accent', accentColor);
    ghost.innerHTML = `
        <div class="qr-ghost-card">
            <div class="qr-ghost-blackbox">
                <img src="${data.qr}" alt="QR ${data.name}" draggable="false">
            </div>
            <div class="qr-ghost-label">${data.name}</div>
        </div>
    `;
    ghost.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    document.body.appendChild(ghost);
    return ghost;
}

function removeQrDragGhost() {
    const existing = document.getElementById('qr-drag-ghost');
    if (existing) existing.remove();
}

function attachQrLongPressDrag(stageEl, key, data, accentColor) {
    let holdTimer = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let trackingPointerId = null;

    stageEl.addEventListener('contextmenu', (e) => e.preventDefault());

    const clearHold = () => {
        if (holdTimer) {
            clearTimeout(holdTimer);
            holdTimer = null;
        }
        stageEl.classList.remove('holding');
        trackingPointerId = null;
    };

    stageEl.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        clearHold();
        trackingPointerId = e.pointerId;
        startX = lastX = e.clientX;
        startY = lastY = e.clientY;
        stageEl.classList.add('holding');

        holdTimer = setTimeout(() => {
            holdTimer = null;
            stageEl.classList.remove('holding');
            if (navigator.vibrate) {
                try { navigator.vibrate(25); } catch (err) {}
            }
            const modal = document.getElementById('qr-catalog-modal');
            if (modal) modal.classList.add('dragging-qr');

            const ghost = createQrDragGhost(key, data, accentColor, lastX, lastY);
            const over = isPointInsideReticle(lastX, lastY);
            activeQrDrag = { key, pointerId: trackingPointerId, ghost, over };

            const reticle = document.querySelector('.reticle-container');
            if (reticle) reticle.classList.toggle('locked', over);
            ghost.classList.toggle('over-reticle', over);
            setScannerInstructionText(
                over ? '✅ QR Terdeteksi! Lepaskan untuk Memunculkan 3D' : 'Geser QR ke dalam kotak scanner lalu lepaskan',
                over
            );
        }, 280);
    });

    window.addEventListener('pointermove', (e) => {
        if (trackingPointerId === null || e.pointerId !== trackingPointerId) return;
        lastX = e.clientX;
        lastY = e.clientY;

        if (holdTimer) {
            if (Math.hypot(lastX - startX, lastY - startY) > 10) {
                clearHold(); // Pengguna sedang scroll daftar modal
            }
            return;
        }

        if (activeQrDrag && activeQrDrag.pointerId === e.pointerId) {
            activeQrDrag.ghost.style.transform = `translate3d(${lastX}px, ${lastY}px, 0) translate(-50%, -50%)`;
            const over = isPointInsideReticle(lastX, lastY);
            if (over !== activeQrDrag.over) {
                activeQrDrag.over = over;
                activeQrDrag.ghost.classList.toggle('over-reticle', over);
                const reticle = document.querySelector('.reticle-container');
                if (reticle) reticle.classList.toggle('locked', over);
                setScannerInstructionText(
                    over ? '✅ QR Terdeteksi! Lepaskan untuk Memunculkan 3D' : 'Geser QR ke dalam kotak scanner lalu lepaskan',
                    over
                );
            }
        }
    });

    const finishPointer = (e) => {
        if (trackingPointerId === null || e.pointerId !== trackingPointerId) return;
        if (holdTimer) {
            clearHold();
            return;
        }
        if (activeQrDrag && activeQrDrag.pointerId === e.pointerId) {
            const droppedOver = isPointInsideReticle(e.clientX, e.clientY);
            const dropKey = activeQrDrag.key;
            activeQrDrag = null;
            trackingPointerId = null;

            removeQrDragGhost();
            const reticle = document.querySelector('.reticle-container');
            if (reticle) reticle.classList.remove('locked');
            setScannerInstructionText(DEFAULT_SCANNER_INSTRUCTION, false);

            const modal = document.getElementById('qr-catalog-modal');
            if (modal) modal.classList.remove('dragging-qr');

            if (droppedOver) {
                simulateQrScan(dropKey);
            }
        } else {
            clearHold();
        }
    };

    window.addEventListener('pointerup', finishPointer);
    window.addEventListener('pointercancel', finishPointer);
}

// Cegah scroll halaman saat pengguna sedang menggeser QR di layar sentuh
window.addEventListener('touchmove', (e) => {
    if (activeQrDrag) {
        e.preventDefault();
    }
}, { passive: false });

function openQrCatalogModal() {
    renderQrCatalog();
    const modal = document.getElementById('qr-catalog-modal');
    if (modal) {
        modal.classList.add('show');
    }
}

function closeQrCatalogModal() {
    const modal = document.getElementById('qr-catalog-modal');
    if (modal) {
        modal.classList.remove('show');
    }
}

function simulateQrScan(key) {
    if (!VEHICLES[key]) return;
    unlockAudio();
    closeQrCatalogModal();
    flashReticle();
    switchVehicleTo(key);
}

// Inisialisasi Saat Halaman Dimuat
window.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const rawParam = params.get('model') || params.get('mobil') || params.get('car') || '';
    const matchedKey = resolveModelKey(rawParam);

    // Cek status izin kamera terlebih dahulu:
    // Jika sudah pernah diizinkan (via Permissions API atau localStorage) -> langsung nyalakan kamera tanpa memunculkan layar izin!
    // Jika belum dapat akses kamera -> tampilkan layar izin kamera AR Explorer.
    let permState = 'unknown';
    if (navigator.permissions && navigator.permissions.query) {
        try {
            const status = await navigator.permissions.query({ name: 'camera' });
            permState = status.state;
        } catch (e) {
            permState = 'unknown';
        }
    }

    let storedGranted = false;
    try { storedGranted = localStorage.getItem('webar_camera_granted') === '1'; } catch (e) {}

    const alreadyGranted = (permState === 'granted') || (storedGranted && permState !== 'denied');

    if (alreadyGranted) {
        hideCameraPermissionScreen();
        await startCamera();
    } else {
        showCameraPermissionScreen();
    }

    if (matchedKey) {
        setTimeout(() => {
            switchVehicleTo(matchedKey);
        }, 500);
    } else if (alreadyGranted) {
        // Di tampilan awal sebelum discan, putar theme song F1
        startF1Theme();
    }
});

// Registrasi Service Worker PWA untuk Caching Offline Otomatis
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(() => console.log('✅ Service Worker PWA aktif'))
            .catch(e => console.log('SW registration error:', e));
    });
}
