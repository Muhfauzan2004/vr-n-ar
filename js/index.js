// Data kendaraan & logika roda 3D dimuat dari js/vehicles.js dan js/wheel_spin.js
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
// ANIMASI RODA BERPUTAR & WIND TUNNEL 3D PADA MODEL AR (<model-viewer>)
// ========================================================
let arWheelPivots = [];
let arWheelScene = null;
let arWheelRaf = null;
let arWheelLastTime = 0;
let arWindTunnel = null;
let arWindEnabled = false;
let arWindSpeedKmh = 260;
let arWindDrs = false;

function updateARWindUI() {
    const btn = document.getElementById('ar-wind-btn');
    const panel = document.getElementById('ar-wind-panel');
    const drsBtn = document.getElementById('ar-wind-drs-btn');
    const speedVal = document.getElementById('ar-wind-speed-val');
    const slider = document.getElementById('ar-wind-slider');

    if (btn) {
        btn.classList.toggle('active', arWindEnabled);
        btn.innerText = arWindEnabled ? '💨 Wind: ON' : '💨 Wind Tunnel';
    }
    if (panel) {
        panel.classList.toggle('show', arWindEnabled && Boolean(currentActiveModel));
    }
    if (speedVal) speedVal.innerText = `${Math.round(arWindSpeedKmh)} km/j`;
    if (slider) slider.value = String(Math.round(arWindSpeedKmh));
    if (drsBtn) {
        if (currentActiveModel === 'ducati') {
            drsBtn.style.display = 'none';
            arWindDrs = false;
        } else {
            drsBtn.style.display = 'inline-block';
            drsBtn.classList.toggle('active', arWindDrs);
            drsBtn.innerText = arWindDrs ? '🔥 DRS: ON' : 'DRS: OFF';
        }
    }
}

function toggleARWindTunnel() {
    if (!currentActiveModel) return;
    arWindEnabled = !arWindEnabled;
    if (!arWindTunnel) {
        setupARWheelSpin();
    }
    if (arWindTunnel) {
        arWindTunnel.setSpeed(arWindSpeedKmh);
        arWindTunnel.setDRS(arWindDrs && currentActiveModel !== 'ducati');
        arWindTunnel.setEnabled(arWindEnabled);
    }
    if (arWheelScene && typeof arWheelScene.queueRender === 'function') {
        arWheelScene.queueRender();
    }
    updateARWindUI();
    showToast(
        arWindEnabled ? 'Wind Tunnel 3D Aktif 💨' : 'Wind Tunnel 3D Dimatikan',
        arWindEnabled ? '💨' : '🛑'
    );
}

function setARWindSpeed(val) {
    arWindSpeedKmh = Math.max(80, Math.min(350, Number(val) || 260));
    if (arWindTunnel) arWindTunnel.setSpeed(arWindSpeedKmh);
    const speedVal = document.getElementById('ar-wind-speed-val');
    if (speedVal) speedVal.innerText = `${Math.round(arWindSpeedKmh)} km/j`;
}

function toggleARWindDRS() {
    if (currentActiveModel === 'ducati') return;
    arWindDrs = !arWindDrs;
    if (arWindTunnel) arWindTunnel.setDRS(arWindDrs);
    updateARWindUI();
}

function stopARWheelSpin() {
    if (arWheelRaf) {
        cancelAnimationFrame(arWheelRaf);
        arWheelRaf = null;
    }
    if (arWindTunnel) {
        try { arWindTunnel.dispose(); } catch (e) {}
        arWindTunnel = null;
    }
    arWheelPivots = [];
    arWheelScene = null;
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
        root.traverse((c) => {
            if (!c.isMesh || !c.geometry || !c.geometry.attributes || !c.geometry.attributes.position) return;
            if (!sampleMesh) {
                sampleMesh = c;
            } else if (sampleMesh.geometry.attributes.position.isInterleavedBufferAttribute &&
                       !c.geometry.attributes.position.isInterleavedBufferAttribute) {
                sampleMesh = c;
            }
        });
        if (!sampleMesh) return;

        const ctors = {
            Vec3: sampleMesh.position.constructor,
            GroupCtor: root.constructor,
            MeshCtor: sampleMesh.constructor,
            GeomCtor: sampleMesh.geometry.constructor,
            AttrCtor: sampleMesh.geometry.attributes.position.constructor,
            sampleMat: sampleMesh.material
        };

        const pivots = setupVehicleWheels(root, currentActiveModel, ctors, () => {
            if (typeof mvScene.queueRender === 'function') mvScene.queueRender();
        });

        // Inisialisasi Simulasi Wind Tunnel 3D untuk model AR aktif
        if (typeof createWindTunnel === 'function') {
            arWindTunnel = createWindTunnel(root, currentActiveModel, ctors, {
                enabled: arWindEnabled,
                speedKmh: arWindSpeedKmh,
                drs: arWindDrs && currentActiveModel !== 'ducati'
            });
            updateARWindUI();
        }

        if (pivots.length > 0 || arWindTunnel) {
            arWheelPivots = pivots;
            arWheelScene = mvScene;
            arWheelLastTime = performance.now();
            const spinLoop = (now) => {
                if (!arWheelScene || (arWheelPivots.length === 0 && !arWindTunnel)) return;
                const dt = Math.min(0.05, (now - arWheelLastTime) / 1000);
                arWheelLastTime = now;
                const windWheelMul = arWindEnabled ? (0.45 + (arWindSpeedKmh / 260) * 1.05) : 1.0;
                const spinStep = dt * 11.5 * windWheelMul;
                for (let i = 0; i < arWheelPivots.length; i++) {
                    const w = arWheelPivots[i];
                    if (w.chainTextures) {
                        for (let t = 0; t < w.chainTextures.length; t++) {
                            w.chainTextures[t].offset.x = (w.chainTextures[t].offset.x + spinStep * w.speedScale) % 1;
                        }
                    } else if (w.axisVec && typeof w.pivot.rotateOnAxis === 'function') {
                        w.pivot.rotateOnAxis(w.axisVec, spinStep * w.dir);
                    } else {
                        w.pivot.rotation[w.axis] += spinStep * w.dir;
                    }
                }
                if (arWindTunnel && arWindEnabled) {
                    arWindTunnel.update(dt);
                }
                if (typeof arWheelScene.queueRender === 'function') {
                    arWheelScene.queueRender();
                }
                arWheelRaf = requestAnimationFrame(spinLoop);
            };
            arWheelRaf = requestAnimationFrame(spinLoop);
            console.log('🛞 Animasi roda (' + pivots.length + ') & Wind Tunnel 3D siap di AR Viewer!');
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
    const modalOpen = document.getElementById('qr-catalog-modal')?.classList.contains('show') ||
        document.getElementById('circuit-picker-modal')?.classList.contains('show');
    // Tetap aktif scan QR meski model 3D sedang tampil (interval lebih santai 260ms) agar bisa langsung ganti model tanpa lag
    const scanIntervalMs = currentActiveModel ? 260 : 140;

    if (!modalOpen && !isTransitioning && !isProcessingFrame &&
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
    arWindEnabled = false;
    arWindDrs = false;
    currentActiveModel = null;
    updateARWindUI();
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
    const validCircuits = ['catalunya', 'cota', 'silverstone'];
    const cKey = validCircuits.includes(circuitKey) ? circuitKey : 'catalunya';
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
