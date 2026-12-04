// Data kendaraan & logika roda 3D dimuat dari js/vehicles.js dan js/wheel_spin.js
        // Data Sirkuit 3D (Barcelona-Catalunya, COTA, & Silverstone)
        const CIRCUITS = {
            'catalunya': {
                name: 'Circuit de Barcelona-Catalunya',
                subtitle: 'Barcelona-Catalunya • Spanish F1 GP',
                flag: '🇪🇸',
                meta: '14 Tikungan • 4,657 km',
                accent: '#eab308',
                src: './assets/models/circuit_de_catalunya.glb',
                scale: 100
            },
            'cota': {
                name: 'Circuit of the Americas (COTA)',
                subtitle: 'Circuit of the Americas • Austin US GP',
                flag: '🇺🇸',
                meta: '20 Tikungan • 5,513 km',
                accent: '#ef4444',
                src: './assets/models/cota.glb',
                scale: 100
            },
            'silverstone': {
                name: 'Silverstone Circuit',
                subtitle: 'Silverstone • British F1 GP',
                flag: '🇬🇧',
                meta: '18 Tikungan • 5,891 km',
                accent: '#38bdf8',
                src: './assets/models/silverstone_layout.glb',
                scale: 1
            }
        };

        // Ambil parameter model & sirkuit dari URL (contoh: ?model=ducati&circuit=cota)
        const urlParams = new URLSearchParams(window.location.search);
        let selectedCarKey = urlParams.get('model') || urlParams.get('mobil') || 'redbull';
        if (!VEHICLES[selectedCarKey]) selectedCarKey = 'redbull';
        const carData = VEHICLES[selectedCarKey];

        let selectedCircuitKey = (urlParams.get('circuit') || urlParams.get('sirkuit') || 'catalunya').toLowerCase();
        if (!CIRCUITS[selectedCircuitKey]) selectedCircuitKey = 'catalunya';
        const circuitData = CIRCUITS[selectedCircuitKey];

        // Update HUD Info & Loader sesuai Sirkuit Aktif
        document.title = `${circuitData.name} - 3D Racing Simulator`;
        document.getElementById('hud-car-name').innerText = carData.name;
        document.getElementById('hud-car-cat').innerText = circuitData.subtitle;
        document.getElementById('hud-car-badge').style.borderColor = carData.color;
        document.getElementById('btn-back').href = `./index.html?model=${selectedCarKey}`;
        const loaderTitleEl = document.getElementById('loader-title');
        if (loaderTitleEl) loaderTitleEl.innerText = `MEMASUKI ${circuitData.name.toUpperCase()}...`;

        function switchCircuitTo(targetKey) {
            if (!CIRCUITS[targetKey] || targetKey === selectedCircuitKey) return;
            window.location.href = `./sirkuit.html?model=${encodeURIComponent(selectedCarKey)}&circuit=${encodeURIComponent(targetKey)}`;
        }

        function openCircuitSwitchModal() {
            const listEl = document.getElementById('circuit-switch-options');
            const modal = document.getElementById('circuit-switch-modal');
            if (!listEl || !modal) return;

            const otherCircuits = Object.entries(CIRCUITS).filter(([k]) => k !== selectedCircuitKey);
            listEl.innerHTML = otherCircuits.map(([k, c]) => `
                <button type="button" class="cswitch-option" style="border-left-color: ${c.accent};" onclick="switchCircuitTo('${k}')">
                    <span class="cswitch-flag">${c.flag}</span>
                    <div class="cswitch-info">
                        <div class="cswitch-name">${c.name}</div>
                        <div class="cswitch-meta">${c.meta}</div>
                    </div>
                    <span class="cswitch-arrow">▶</span>
                </button>
            `).join('');
            modal.classList.add('show');
        }

        function closeCircuitSwitchModal() {
            const modal = document.getElementById('circuit-switch-modal');
            if (modal) modal.classList.remove('show');
        }

        const hudF1Meta = document.getElementById('hud-car-f1-meta');
        if (hudF1Meta) {
            hudF1Meta.style.display = 'none';
        }

        // Di MotoGP (Ducati) tidak ada fitur DRS -> sembunyikan tombol DRS & perbarui hint keyboard
        if (selectedCarKey === 'ducati') {
            const drsBtnEl = document.getElementById('drs-toggle');
            if (drsBtnEl) drsBtnEl.style.display = 'none';
            const driveHintEl = document.querySelector('.drive-hint');
            if (driveHintEl) driveHintEl.innerHTML = '🏍️ <b>Kemudi:</b> W/A/S/D atau Panah Keyboard';
        }

        // Setup Three.js Scene
        const canvas = document.getElementById('webgl-canvas');
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x060913);
        scene.fog = new THREE.FogExp2(0x060913, 0.0006);

        // Pencahayaan Sirkuit Siang Hari (Barcelona Spanish F1 GP Daylight)
        scene.background = new THREE.Color(0x93c5fd);
        scene.fog = new THREE.FogExp2(0x93c5fd, 0.00035);

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
        scene.add(ambientLight);

        const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x475569, 0.75);
        scene.add(hemiLight);

        const sunLight = new THREE.DirectionalLight(0xfffaf0, 1.6);
        sunLight.position.set(300, 500, 250);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;
        sunLight.shadow.camera.near = 10;
        sunLight.shadow.camera.far = 1500;
        const d = 500;
        sunLight.shadow.camera.left = -d;
        sunLight.shadow.camera.right = d;
        sunLight.shadow.camera.top = d;
        sunLight.shadow.camera.bottom = -d;
        scene.add(sunLight);

        const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.5);
        fillLight.position.set(-300, 300, -250);
        scene.add(fillLight);

        // Kamera & Controls
        const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 3500);
        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.maxPolarAngle = Math.PI / 2 - 0.01;
        camera.position.set(185, 12, 181.8);
        controls.target.set(148, 6, 181.8);

        // ========================================================
        // 1. JALUR SIRKUIT BALAP F1 CIRCUIT DE BARCELONA-CATALUNYA
        // ========================================================
        // 183 Koordinat waypoint presisi menyusuri aspal Circuit de Barcelona-Catalunya (~4.7 km loop)
        const activeTrackPoints = (selectedCircuitKey === 'silverstone' && typeof SILVERSTONE_TRACK_POINTS !== 'undefined')
            ? SILVERSTONE_TRACK_POINTS
            : (selectedCircuitKey === 'cota' && typeof COTA_TRACK_POINTS !== 'undefined')
                ? COTA_TRACK_POINTS
                : (typeof CATALUNYA_TRACK_POINTS !== 'undefined' ? CATALUNYA_TRACK_POINTS : []);
        const trackCurve = new THREE.CatmullRomCurve3(activeTrackPoints, true, 'centripetal');

        // ========================================================
        // 1B. 3D DYNAMIC F1 RACING LINE (Visual Ribbon di Atas Aspal)
        // ========================================================
        let racingLineMesh = null;
        let showRacingLine = true;

        function createF1RacingLineMesh() {
            const numSamples = 800;
            const ribbonWidth = 1.35; // Lebar racing line ~1.35 meter
            const vertices = [];
            const colors = [];
            const indices = [];

            // Algoritma warna F1 Racing Line dinamis:
            // - HIJAU: Akselerasi penuh / Gas pol (Straightaway, DRS Zone, Exit)
            // - KUNING: Transisi pengereman bertahap & Apex tikungan
            // - MERAH: Titik pengereman keras (Heavy Braking Zone masuk tikungan)
            function getLineColor(t) {
                if (selectedCircuitKey === 'silverstone') {
                    // Zona Pengereman Keras Silverstone (18 Tikungan sesuai silverstonelayout.jpg):
                    // T3-T4 Village/Loop: 0.115-0.155, T6-T7 Brooklands/Luffield: 0.305-0.338,
                    // T15 Stowe (ujung Hangar Straight): 0.815-0.840, T16-T17 Vale/Club: 0.895-0.928
                    if ((t >= 0.115 && t <= 0.155) ||
                        (t >= 0.305 && t <= 0.338) ||
                        (t >= 0.815 && t <= 0.840) ||
                        (t >= 0.895 && t <= 0.928)) {
                        return new THREE.Color(0xef4444); // Merah pengereman keras
                    }
                    // Zona Apex & Tikungan Cepat (Abbey-Farm, Loop-Aintree, Luffield-Woodcote, Copse, Maggotts-Becketts-Chapel, Stowe, Club)
                    if ((t >= 0.055 && t < 0.115) ||
                        (t > 0.155 && t <= 0.200) ||
                        (t > 0.338 && t <= 0.415) ||
                        (t >= 0.500 && t <= 0.540) ||
                        (t >= 0.585 && t <= 0.695) ||
                        (t > 0.840 && t <= 0.865) ||
                        (t > 0.928 && t <= 0.975)) {
                        return new THREE.Color(0xfacc15); // Kuning apex
                    }
                    return new THREE.Color(0x22c55e); // Hijau akselerasi (Hamilton, Wellington, National, Hangar Straight)
                }

                if (selectedCircuitKey === 'cota') {
                    // Zona Pengereman Keras COTA (20 Tikungan sesuai layoutcota.jpg):
                    // T1 Uphill Hairpin: 0.092-0.115, T11 Hairpin: 0.438-0.460, T12 Back Straight End: 0.648-0.670,
                    // T15 Stadium Hairpin: 0.760-0.782, T19: 0.885-0.902, T20: 0.935-0.955
                    if ((t >= 0.092 && t <= 0.115) ||
                        (t >= 0.438 && t <= 0.460) ||
                        (t >= 0.648 && t <= 0.670) ||
                        (t >= 0.760 && t <= 0.782) ||
                        (t >= 0.885 && t <= 0.902) ||
                        (t >= 0.935 && t <= 0.955)) {
                        return new THREE.Color(0xef4444); // Merah pengereman keras
                    }
                    // Zona Apex / Esses / Stadium (T1 exit, T3-T9 Esses, T11 exit, T12-T18 Stadium, T19-T20 apex)
                    if ((t > 0.115 && t < 0.140) ||
                        (t >= 0.215 && t <= 0.365) ||
                        (t > 0.460 && t < 0.482) ||
                        (t > 0.670 && t < 0.750) ||
                        (t > 0.782 && t < 0.865) ||
                        (t > 0.902 && t < 0.922) ||
                        (t > 0.955 && t < 0.978)) {
                        return new THREE.Color(0xfacc15); // Kuning apex
                    }
                    return new THREE.Color(0x22c55e); // Hijau akselerasi penuh (Main Straight & Back Straight DRS)
                }

                // Zona Pengereman Keras (Braking Zone - Sesuai Layout Resmi 14 Tikungan Barcelona-Catalunya)
                // Turn 1-2 Elf: 0.124 - 0.143
                // Turn 4 Repsol: 0.308 - 0.328
                // Turn 5 Seat Hairpin: 0.394 - 0.412
                // Turn 10 La Caixa: 0.688 - 0.710
                if ((t >= 0.124 && t <= 0.143) ||
                    (t >= 0.308 && t <= 0.328) ||
                    (t >= 0.394 && t <= 0.412) ||
                    (t >= 0.688 && t <= 0.710)) {
                    return new THREE.Color(0xef4444); // Merah pengereman
                }
                // Zona Transisi / Apex Tikungan (T1-2, T4, T5, T7-8, T9 Campsa, T10-11, T12, T13-14)
                if ((t > 0.143 && t < 0.176) ||
                    (t > 0.328 && t < 0.354) ||
                    (t > 0.412 && t < 0.435) ||
                    (t > 0.486 && t < 0.520) ||
                    (t > 0.562 && t < 0.586) ||
                    (t > 0.710 && t < 0.745) ||
                    (t > 0.766 && t < 0.808) ||
                    (t > 0.832 && t < 0.855) ||
                    (t > 0.882 && t < 0.912)) {
                    return new THREE.Color(0xfacc15); // Kuning apex
                }
                // Jalur Akselerasi Penuh / DRS / Flat Out (Main Straight & Back Straight)
                return new THREE.Color(0x22c55e); // Hijau akselerasi
            }

            for (let i = 0; i <= numSamples; i++) {
                const t = i / numSamples;
                const pt = trackCurve.getPointAt(t);
                const tangent = trackCurve.getTangentAt(t).normalize();
                const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

                const halfW = ribbonWidth / 2;
                const pLeft = pt.clone().add(normal.clone().multiplyScalar(halfW));
                const pRight = pt.clone().add(normal.clone().multiplyScalar(-halfW));
                pLeft.y += 0.08;  // Mengambang tipis 8cm di atas aspal agar tidak z-fighting
                pRight.y += 0.08;

                vertices.push(pLeft.x, pLeft.y, pLeft.z);
                vertices.push(pRight.x, pRight.y, pRight.z);

                const col = getLineColor(t);
                colors.push(col.r, col.g, col.b);
                colors.push(col.r, col.g, col.b);

                if (i < numSamples) {
                    const base = i * 2;
                    indices.push(base, base + 1, base + 2);
                    indices.push(base + 1, base + 3, base + 2);
                }
            }

            const geom = new THREE.BufferGeometry();
            geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
            geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
            geom.setIndex(indices);

            const mat = new THREE.MeshBasicMaterial({
                vertexColors: true,
                transparent: true,
                opacity: 0.85,
                side: THREE.DoubleSide,
                depthWrite: false
            });

            racingLineMesh = new THREE.Mesh(geom, mat);
            scene.add(racingLineMesh);
        }

        function toggleRacingLine() {
            showRacingLine = !showRacingLine;
            if (racingLineMesh) {
                racingLineMesh.visible = showRacingLine;
            }
            const btn = document.getElementById('racing-line-btn');
            if (btn) {
                btn.style.opacity = showRacingLine ? '1.0' : '0.5';
                btn.style.background = showRacingLine ? 'rgba(34, 197, 94, 0.3)' : 'rgba(255, 255, 255, 0.1)';
            }
        }

        // Langsung generate 3D F1 Racing Line di sirkuit
        createF1RacingLineMesh();

        // ========================================================
        // 2. LOAD MODEL 3D CIRCUIT DE BARCELONA-CATALUNYA & MOBIL F1
        // ========================================================
        let circuitModel = null;
        let carModel = null;
        let circuitLoaded = false;
        let carLoaded = false;

        const loader = new THREE.GLTFLoader();

        // Dukungan Draco Mesh Compression untuk GLB
        const dracoLoader = new THREE.DRACOLoader();
        dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
        loader.setDRACOLoader(dracoLoader);

        function checkLoadComplete() {
            if (circuitLoaded && carLoaded) {
                const loaderEl = document.getElementById('circuit-loader');
                loaderEl.classList.add('fade-out');
                setTimeout(() => loaderEl.style.display = 'none', 500);

                if (soundEnabled) {
                    playCarEngineAudio();
                }
                startRaceCountdown();
            }
        }

        // 1. Memuat Model 3D Circuit de Barcelona-Catalunya (Skala Penuh 1:1 Nyata ~51.4MB)
        loader.load(circuitData.src, (gltf) => {
            circuitModel = gltf.scene;
            // Skala 100x untuk menyesuaikan koordinat asli FBX Sketchfab ke skala meter dunia nyata
            const cs = circuitData.scale || 100;
            circuitModel.scale.set(cs, cs, cs);
            circuitModel.updateMatrixWorld(true);
            circuitModel.traverse((child) => {
                if (child.isMesh) {
                    child.receiveShadow = true;
                }
            });
            scene.add(circuitModel);
            circuitLoaded = true;
            document.getElementById('loader-status').innerText = `Memuat Kendaraan: ${carData.name}...`;
            checkLoadComplete();
        }, (xhr) => {
            if (xhr.lengthComputable && !circuitLoaded) {
                const p = Math.round((xhr.loaded / xhr.total) * 100);
                document.getElementById('loader-status').innerText = `Memuat ${circuitData.name}... ${p}%`;
            }
        }, (err) => {
            console.warn(`Gagal memuat sirkuit ${circuitData.name}:`, err);
            circuitLoaded = true;
            checkLoadComplete();
        });

        // Fallback mobil balap prosedural
        function createFallbackCar(colorHex) {
            const group = new THREE.Group();
            const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.8, roughness: 0.2 });
            const blackMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });

            const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 4.5), bodyMat);
            body.position.y = 0.35;
            body.castShadow = true;
            group.add(body);

            const nose = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.8, 4), bodyMat);
            nose.rotation.x = Math.PI / 2;
            nose.position.set(0, 0.25, 2.5);
            nose.castShadow = true;
            group.add(nose);

            const fWing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.6), blackMat);
            fWing.position.set(0, 0.15, 3.1);
            fWing.castShadow = true;
            group.add(fWing);

            const rWing = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.7), blackMat);
            rWing.position.set(0, 0.95, -2.1);
            rWing.castShadow = true;
            group.add(rWing);

            const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.45, 16);
            wheelGeo.rotateZ(Math.PI / 2);
            [
                [-1.1, 0.42, 1.6],
                [1.1, 0.42, 1.6],
                [-1.15, 0.45, -1.5],
                [1.15, 0.45, -1.5]
            ].forEach(pos => {
                const w = new THREE.Mesh(wheelGeo, blackMat);
                w.position.set(pos[0], pos[1], pos[2]);
                w.castShadow = true;
                w.userData.isFallbackWheel = true;
                group.add(w);
            });

            return group;
        }

        // ========================================================
        // SISTEM ANIMASI RODA BERPUTAR & WIND TUNNEL 3D DI SIRKUIT
        // ========================================================
        let spinningWheels = [];
        let circuitWindTunnel = null;
        let circuitWindEnabled = false;

        function setupCircuitWheels(root, carKey) {
            spinningWheels = [];
            if (circuitWindTunnel) {
                try { circuitWindTunnel.dispose(); } catch (e) {}
                circuitWindTunnel = null;
            }
            const ctors = {
                Vec3: THREE.Vector3,
                GroupCtor: THREE.Group,
                MeshCtor: THREE.Mesh,
                GeomCtor: THREE.BufferGeometry,
                AttrCtor: THREE.Float32BufferAttribute
            };
            try {
                spinningWheels = setupVehicleWheels(root, carKey, ctors);
                console.log('🛞 Roda berputar aktif di sirkuit (' + spinningWheels.length + ' roda)');
            } catch (e) {
                console.warn('Circuit wheel setup skipped:', e);
            }
            try {
                if (typeof createWindTunnel === 'function') {
                    circuitWindTunnel = createWindTunnel(root, carKey, ctors, {
                        enabled: circuitWindEnabled,
                        speedKmh: 220,
                        drs: drsActive,
                        ribbonScale: 1.55
                    });
                    console.log('💨 Simulasi Wind Tunnel 3D siap di sirkuit!');
                }
            } catch (e) {
                console.warn('Circuit wind tunnel setup skipped:', e);
            }
        }

        function toggleCircuitWind() {
            circuitWindEnabled = !circuitWindEnabled;
            const btn = document.getElementById('wind-tunnel-btn');
            if (btn) {
                if (circuitWindEnabled) {
                    btn.style.background = 'linear-gradient(135deg, #06b6d4, #6366f1)';
                    btn.style.borderColor = 'rgba(165, 243, 252, 0.9)';
                    btn.innerText = '💨 Aero: ON';
                } else {
                    btn.style.background = 'rgba(6, 182, 212, 0.25)';
                    btn.style.borderColor = 'rgba(34, 211, 238, 0.6)';
                    btn.innerText = '💨 Aero';
                }
            }
            if (circuitWindTunnel) {
                circuitWindTunnel.setSpeed(Math.max(200, currentSpeedKmh));
                circuitWindTunnel.setDRS(drsActive && selectedCarKey !== 'ducati');
                circuitWindTunnel.setEnabled(circuitWindEnabled);
                if (circuitWindEnabled) circuitWindTunnel.update(0.016);
            }
        }
        // 2. Memuat Model 3D Mobil Formula 1
        loader.load(carData.src, (gltf) => {
            carModel = gltf.scene;

            // Auto-scale & Adjust Pivot
            const bbox = new THREE.Box3().setFromObject(carModel);
            const size = bbox.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            const targetLength = 5.2; // Panjang mobil F1 ~5.2 meter
            const s = (targetLength / maxDim) * carData.scale;
            carModel.scale.set(s, s, s);

            carModel.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            setupCircuitWheels(carModel, selectedCarKey);

            scene.add(carModel);
            carLoaded = true;
            checkLoadComplete();
        }, (xhr) => {
            if (xhr.lengthComputable && circuitLoaded && !carLoaded) {
                const p = Math.round((xhr.loaded / xhr.total) * 100);
                document.getElementById('loader-status').innerText = `Memuat Mobil: ${carData.name}... ${p}%`;
            }
        }, (err) => {
            console.warn('Gagal memuat mobil utama, menggunakan mobil cadangan:', err);
            carModel = createFallbackCar(carData.color || 0xe10600);
            setupCircuitWheels(carModel, 'fallback');
            scene.add(carModel);
            carLoaded = true;
            checkLoadComplete();
        });

        // ========================================================
        // 3. TELEMETRY, MANUAL DRIVING CONTROLS, COUNTDOWN & LAP HISTORY
        // ========================================================
        const trackTotalLength = Math.max(1000, trackCurve.getLength());
        let trackProgress = 0.0;
        let currentSpeedKmh = 0;
        let drsActive = false;
        let currentLap = 1;
        let lapStartTime = 0;
        let raceState = 'loading'; // 'loading' | 'countdown' | 'racing'
        const lapRecords = [];
        let bestLapMs = Infinity;
        let lapBannerTimer = null;

        function formatLapTime(ms) {
            const safeMs = Math.max(0, ms);
            const mins = Math.floor(safeMs / 60000);
            const secs = Math.floor((safeMs % 60000) / 1000);
            const cs = Math.floor((safeMs % 1000) / 10);
            return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
        }

        function playCountdownBeep(freq, durationSec = 0.16) {
            if (!soundEnabled) return;
            try {
                if (!audioCtx) {
                    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                }
                if (audioCtx.state === 'suspended') audioCtx.resume();
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
                gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationSec);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + durationSec);
            } catch (e) {}
        }

        function startRaceCountdown() {
            raceState = 'countdown';
            trackProgress = 0.0;
            currentSpeedKmh = 0;
            lateralOffset = 0.0;
            currentLateralOffset = 0.0;
            steeringVisualAngle = 0.0;
            motoLeanAngle = 0.0;
            currentLap = 1;
            document.getElementById('lap-counter').innerText = '1';
            document.getElementById('lap-time').innerText = '00:00.00';

            const overlay = document.getElementById('race-countdown-overlay');
            const numEl = document.getElementById('countdown-number');
            const subEl = document.getElementById('countdown-sub');
            const l1 = document.getElementById('start-light-1');
            const l2 = document.getElementById('start-light-2');
            const l3 = document.getElementById('start-light-3');
            if (!overlay || !numEl) {
                raceState = 'racing';
                lapStartTime = performance.now();
                return;
            }

            const setLights = (count, cls) => {
                [l1, l2, l3].forEach((el, idx) => {
                    if (!el) return;
                    el.classList.remove('red', 'green');
                    if (idx < count) el.classList.add(cls);
                });
            };

            const triggerPop = (text, isGo) => {
                numEl.classList.remove('go');
                numEl.style.animation = 'none';
                void numEl.offsetWidth;
                numEl.style.animation = '';
                numEl.innerText = text;
                if (isGo) numEl.classList.add('go');
            };

            overlay.classList.remove('fade-out');
            overlay.classList.add('show');

            setTimeout(() => {
                setLights(1, 'red');
                triggerPop('3', false);
                if (subEl) subEl.innerText = 'BERSIAP DI GARIS START...';
                playCountdownBeep(440, 0.16);
            }, 150);

            setTimeout(() => {
                setLights(2, 'red');
                triggerPop('2', false);
                if (subEl) subEl.innerText = 'SIAPKAN PEDAL GAS...';
                playCountdownBeep(440, 0.16);
            }, 1150);

            setTimeout(() => {
                setLights(3, 'red');
                triggerPop('1', false);
                if (subEl) subEl.innerText = 'SEDIKIT LAGI...';
                playCountdownBeep(440, 0.16);
            }, 2150);

            setTimeout(() => {
                setLights(3, 'green');
                triggerPop('GO!', true);
                if (subEl) subEl.innerText = 'TEKAN GAS (⚡ / W) UNTUK MELAJU!';
                playCountdownBeep(880, 0.32);
                raceState = 'racing';
                lapStartTime = performance.now();
            }, 3150);

            setTimeout(() => {
                overlay.classList.add('fade-out');
                setTimeout(() => overlay.classList.remove('show', 'fade-out'), 380);
            }, 4050);
        }

        function toggleLapHistory() {
            const box = document.getElementById('lap-history-box');
            if (box) box.classList.toggle('open');
        }

        function renderLapHistory() {
            const listEl = document.getElementById('lap-history-list');
            const countEl = document.getElementById('lap-history-count');
            if (countEl) countEl.innerText = String(lapRecords.length);
            if (!listEl) return;

            if (lapRecords.length === 0) {
                listEl.className = 'lap-history-empty';
                listEl.innerText = 'Belum ada lap selesai';
                return;
            }
            listEl.className = '';
            listEl.innerHTML = lapRecords.slice().reverse().map((rec) => {
                const isBest = rec.timeMs === bestLapMs;
                return `
                    <div class="lap-record-row ${isBest ? 'best' : ''}">
                        <span>LAP ${rec.lap}</span>
                        <span>${formatLapTime(rec.timeMs)} ${isBest ? '<span class="lap-best-tag">BEST</span>' : ''}</span>
                    </div>
                `;
            }).join('');
        }

        function showLapBanner(lapNum, timeMs, isBest) {
            const banner = document.getElementById('lap-finish-banner');
            if (!banner) return;
            if (lapBannerTimer) clearTimeout(lapBannerTimer);
            banner.classList.toggle('best-lap', isBest);
            banner.innerText = isBest
                ? `🟣 LAP ${lapNum} FASTEST! • ${formatLapTime(timeMs)}`
                : `🏁 LAP ${lapNum} SELESAI • ${formatLapTime(timeMs)}`;
            banner.classList.add('show');
            lapBannerTimer = setTimeout(() => banner.classList.remove('show'), 2800);
        }

        // Status Kontrol Kemudi & Kecepatan Pengguna
        let isSteerLeft = false;
        let isSteerRight = false;
        let isGas = false;
        let isBrake = false;

        let lateralOffset = 0.0;          // Offset jalur (-5.2m kiri s/d +5.2m kanan)
        let currentLateralOffset = 0.0;   // Lerp offset aktual
        let steeringVisualAngle = 0.0;    // Rotasi visual bodi mobil saat belok

        function setupDrivingControls() {
            function bindControl(btnId, setFlag) {
                const el = document.getElementById(btnId);
                if (!el) return;

                const start = (e) => {
                    e.preventDefault();
                    setFlag(true);
                    el.classList.add('active');
                    if (navigator.vibrate) navigator.vibrate(12);
                    unlockCircuitAudio();
                };

                const stop = (e) => {
                    if (e) e.preventDefault();
                    setFlag(false);
                    el.classList.remove('active');
                };

                el.addEventListener('touchstart', start, { passive: false });
                el.addEventListener('touchend', stop, { passive: false });
                el.addEventListener('touchcancel', stop, { passive: false });

                el.addEventListener('mousedown', start);
                el.addEventListener('mouseup', stop);
                el.addEventListener('mouseleave', stop);
            }

            bindControl('btn-steer-left', (v) => isSteerLeft = v);
            bindControl('btn-steer-right', (v) => isSteerRight = v);
            bindControl('btn-brake', (v) => isBrake = v);
            bindControl('btn-gas', (v) => isGas = v);

            // Dukungan Keyboard Desktop (WASD & Tombol Panah)
            window.addEventListener('keydown', (e) => {
                unlockCircuitAudio();

                if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
                    isSteerLeft = true;
                    document.getElementById('btn-steer-left')?.classList.add('active');
                }
                if (e.code === 'KeyD' || e.code === 'ArrowRight') {
                    isSteerRight = true;
                    document.getElementById('btn-steer-right')?.classList.add('active');
                }
                if (e.code === 'KeyW' || e.code === 'ArrowUp') {
                    isGas = true;
                    document.getElementById('btn-gas')?.classList.add('active');
                }
                if (e.code === 'KeyS' || e.code === 'ArrowDown') {
                    isBrake = true;
                    document.getElementById('btn-brake')?.classList.add('active');
                }
                if (e.code === 'Space' && selectedCarKey !== 'ducati') {
                    toggleDRS();
                }
                if (e.code === 'KeyC') {
                    cycleCamera();
                }
                if (e.code === 'KeyM') {
                    toggleSound();
                }
                if (e.code === 'KeyV') {
                    toggleCircuitWind();
                }
            });

            window.addEventListener('keyup', (e) => {
                if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
                    isSteerLeft = false;
                    document.getElementById('btn-steer-left')?.classList.remove('active');
                }
                if (e.code === 'KeyD' || e.code === 'ArrowRight') {
                    isSteerRight = false;
                    document.getElementById('btn-steer-right')?.classList.remove('active');
                }
                if (e.code === 'KeyW' || e.code === 'ArrowUp') {
                    isGas = false;
                    document.getElementById('btn-gas')?.classList.remove('active');
                }
                if (e.code === 'KeyS' || e.code === 'ArrowDown') {
                    isBrake = false;
                    document.getElementById('btn-brake')?.classList.remove('active');
                }
            });
        }
        setupDrivingControls();

        // Camera Modes: 'chase', 'drone', 'cockpit', 'orbit'
        const CAM_MODES = ['chase', 'drone', 'cockpit', 'orbit'];
        let camIndex = 0;
        let currentCamMode = 'chase';

        function cycleCamera() {
            camIndex = (camIndex + 1) % CAM_MODES.length;
            currentCamMode = CAM_MODES[camIndex];
            const labels = {
                'chase': 'Chase Cam',
                'drone': 'Drone Cam',
                'cockpit': 'Cockpit Cam',
                'orbit': 'Free Orbit'
            };
            document.getElementById('cam-label').innerText = labels[currentCamMode];

            if (currentCamMode === 'orbit') {
                controls.enabled = true;
            } else {
                controls.enabled = false;
            }
        }

        function toggleDRS() {
            if (selectedCarKey === 'ducati') return;
            drsActive = !drsActive;
            const btn = document.getElementById('drs-toggle');
            if (drsActive) {
                btn.style.background = 'linear-gradient(135deg, #e11d48, #f43f5e)';
                btn.innerText = '🔥 DRS AKTIF!';
            } else {
                btn.style.background = 'linear-gradient(135deg, #059669, #10b981)';
                btn.innerText = '⚡ DRS BOOST';
            }
        }

        // Dynamic Engine Audio Pitch Synthesizer
        let audioCtx = null;
        let engineOsc = null;
        let engineGain = null;
        let soundEnabled = true;

        function initEngineAudio() {
            try {
                if (!audioCtx) {
                    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                }
                if (audioCtx.state === 'suspended') audioCtx.resume();

                engineOsc = audioCtx.createOscillator();
                engineGain = audioCtx.createGain();

                engineOsc.type = 'sawtooth';
                engineOsc.frequency.setValueAtTime(140, audioCtx.currentTime);

                const filter = audioCtx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.frequency.setValueAtTime(1200, audioCtx.currentTime);
                filter.Q.setValueAtTime(2.5, audioCtx.currentTime);

                engineGain.gain.setValueAtTime(soundEnabled ? 0.22 : 0, audioCtx.currentTime);

                engineOsc.connect(filter);
                filter.connect(engineGain);
                engineGain.connect(audioCtx.destination);

                engineOsc.start();
            } catch (e) {}
        }

        // Putar Suara Mesin Asli Khusus Mobil yang Dipilih (Tanpa Theme Song F1)
        function playCarEngineAudio() {
            const engAudio = document.getElementById('car-engine-audio');
            if (engAudio && soundEnabled && carData.sound) {
                if (!engAudio.src.endsWith(carData.sound.replace(/^\.\//, ''))) {
                    engAudio.src = carData.sound;
                }
                engAudio.volume = 0.7;
                engAudio.play().catch(() => {});
            }
        }

        function unlockCircuitAudio() {
            if (!carData.sound && !audioCtx) {
                initEngineAudio();
            }
            if (soundEnabled) {
                playCarEngineAudio();
            }
        }

        function toggleSound() {
            soundEnabled = !soundEnabled;
            document.getElementById('sound-btn').innerText = soundEnabled ? '🔊' : '🔇';
            const engAudio = document.getElementById('car-engine-audio');
            if (engAudio) {
                if (soundEnabled) playCarEngineAudio();
                else engAudio.pause();
            }
            if (engineGain && audioCtx) {
                engineGain.gain.setValueAtTime(soundEnabled ? 0.22 : 0, audioCtx.currentTime);
            }
        }

        window.addEventListener('click', unlockCircuitAudio, { once: true });
        window.addEventListener('touchstart', unlockCircuitAudio, { once: true, passive: true });

        // Animasi Loop Balapan
        const clock = new THREE.Clock();
        let motoLeanAngle = 0.0;

        function animate() {
            requestAnimationFrame(animate);

            const delta = clock.getDelta();

            if (carModel) {
                const dt = Math.min(delta, 0.05);
                const prevProgress = trackProgress;

                // 1. Fisika Gas & Rem 100% Manual (Diam di garis start hingga hitungan 3-2-1 GO!)
                if (raceState === 'racing') {
                    const maxSpeedKmh = (selectedCarKey === 'ducati') ? 350 : (drsActive ? 360 : 335);

                    if (isBrake) {
                        // Pengereman kuat (karbon F1 / Brembo MotoGP)
                        currentSpeedKmh = Math.max(0, currentSpeedKmh - 175 * dt);
                    } else if (isGas) {
                        // Akselerasi responsif 0-100 km/jam ~2,6 detik lalu melandai menuju top speed
                        const accelRate = (128 * (1 - currentSpeedKmh / (maxSpeedKmh * 1.12)) + 20) * (drsActive ? 1.16 : 1.0);
                        currentSpeedKmh = Math.min(maxSpeedKmh, currentSpeedKmh + accelRate * dt);
                    } else {
                        // Lepas pedal gas -> melambat alami karena hambatan udara & engine brake hingga 0 km/h
                        const coastDecel = 26 + currentSpeedKmh * 0.14;
                        currentSpeedKmh = Math.max(0, currentSpeedKmh - coastDecel * dt);
                    }

                    // Gerakkan posisi sepanjang lintasan sesuai kecepatan aktual (m/s)
                    const metersPerSec = currentSpeedKmh / 3.6;
                    trackProgress = (trackProgress + (metersPerSec * dt) / trackTotalLength) % 1.0;
                } else {
                    currentSpeedKmh = 0;
                }

                // 2. Logika Kemudi Belok Kanan & Kiri (aktif hanya saat kendaraan melaju)
                const moveRatio = Math.min(1, currentSpeedKmh / 75);
                const steerRate = 9.0 * dt * moveRatio;
                if (raceState === 'racing' && currentSpeedKmh > 3) {
                    if (isSteerLeft) {
                        lateralOffset = Math.max(-5.2, lateralOffset - steerRate);
                    } else if (isSteerRight) {
                        lateralOffset = Math.min(5.2, lateralOffset + steerRate);
                    } else {
                        lateralOffset += (0 - lateralOffset) * (0.03 * moveRatio);
                    }
                }

                currentLateralOffset += (lateralOffset - currentLateralOffset) * 0.22;

                const targetSteerAngle = (raceState === 'racing' && currentSpeedKmh > 3)
                    ? (isSteerRight ? 0.38 : (isSteerLeft ? -0.38 : 0.0))
                    : 0.0;
                steeringVisualAngle += (targetSteerAngle - steeringVisualAngle) * 0.16;

                // Cek selesai 1 Lap penuh (melewati garis start dari ujung akhir trek >0.85 ke awal <0.15)
                if (raceState === 'racing' && prevProgress > 0.85 && trackProgress < 0.15) {
                    const completedMs = performance.now() - lapStartTime;
                    if (completedMs > 8000) {
                        const isBest = completedMs < bestLapMs;
                        if (isBest) bestLapMs = completedMs;
                        lapRecords.push({ lap: currentLap, timeMs: completedMs });
                        renderLapHistory();
                        showLapBanner(currentLap, completedMs, isBest);

                        currentLap++;
                        document.getElementById('lap-counter').innerText = currentLap;
                        lapStartTime = performance.now();
                    }
                }

                // Hitung & tampilkan Lap Time berjalan (format MM:SS.cc)
                if (raceState === 'racing') {
                    const elapsedLapMs = performance.now() - lapStartTime;
                    document.getElementById('lap-time').innerText = formatLapTime(elapsedLapMs);
                } else {
                    document.getElementById('lap-time').innerText = '00:00.00';
                }

                // 3. Posisi & Rotasi Mobil di Sepanjang Jalur Sirkuit dengan Offset Kemudi
                const currentPos = trackCurve.getPointAt(trackProgress);
                const lookAheadProgress = (trackProgress + 0.0012) % 1.0;
                const lookAheadPos = trackCurve.getPointAt(lookAheadProgress);
                const tangent = lookAheadPos.clone().sub(currentPos).normalize();

                // Vektor normal tegak lurus mengarah ke kanan mobil
                const upVec = new THREE.Vector3(0, 1, 0);
                const normalRight = tangent.clone().cross(upVec).normalize();

                // Posisi aktual mobil setelah dibelokkan ke kiri/kanan
                const actualCarPos = currentPos.clone().addScaledVector(normalRight, currentLateralOffset);
                carModel.position.copy(actualCarPos);
                carModel.position.y += carData.yOffset;

                // Arah hadap moncong mobil menyusuri jalur belokan
                const actualLookAheadPos = lookAheadPos.clone().addScaledVector(normalRight, currentLateralOffset);
                carModel.lookAt(actualLookAheadPos.x, actualCarPos.y, actualLookAheadPos.z);

                if (selectedCarKey === 'ducati') {
                    // MotoGP Lean Angle 55°-60° (tegak 0° saat berhenti di garis start, miring ekstrem saat menikung kencang!)
                    const leanSpeedScale = Math.min(1, currentSpeedKmh / 120);
                    const lookFurtherPos = trackCurve.getPointAt((trackProgress + 0.009) % 1.0);
                    const tangentAhead = lookFurtherPos.sub(lookAheadPos).normalize();
                    const curveCrossY = tangent.x * tangentAhead.z - tangent.z * tangentAhead.x;
                    const curveLean = Math.max(-0.98, Math.min(0.98, curveCrossY * 9.5)) * leanSpeedScale;
                    const steerLean = steeringVisualAngle * 1.45 * leanSpeedScale;
                    const targetMotoLean = Math.max(-1.047, Math.min(1.047, curveLean + steerLean));
                    motoLeanAngle += (targetMotoLean - motoLeanAngle) * 0.14;

                    if (Math.abs(steeringVisualAngle) > 0.005) {
                        carModel.rotateY(-steeringVisualAngle * 0.35);
                    }
                    if (Math.abs(motoLeanAngle) > 0.003) {
                        carModel.rotateZ(motoLeanAngle);
                    }
                } else if (Math.abs(steeringVisualAngle) > 0.005) {
                    carModel.rotateY(-steeringVisualAngle * 0.35);
                    carModel.rotateZ(-steeringVisualAngle * 0.10);
                }

                // Animasi putaran roda 3D sinkron dengan kecepatan aktual (berhenti saat 0 km/h)
                if (spinningWheels.length > 0 && currentSpeedKmh > 0.5) {
                    const wheelSpinStep = ((currentSpeedKmh / 3.6) / 0.34) * dt * 0.35;
                    for (let i = 0; i < spinningWheels.length; i++) {
                        const w = spinningWheels[i];
                        if (w.chainTextures) {
                            for (let t = 0; t < w.chainTextures.length; t++) {
                                w.chainTextures[t].offset.x = (w.chainTextures[t].offset.x + wheelSpinStep * w.speedScale) % 1;
                            }
                        } else if (w.axisVec && typeof w.pivot.rotateOnAxis === 'function') {
                            w.pivot.rotateOnAxis(w.axisVec, wheelSpinStep * w.dir);
                        } else {
                            w.pivot.rotation[w.axis] += wheelSpinStep * w.dir;
                        }
                    }
                }

                // Update Simulasi Wind Tunnel 3D dinamis mengikuti kecepatan & DRS
                if (circuitWindTunnel && circuitWindEnabled) {
                    const effectiveWindKmh = Math.max(180, currentSpeedKmh);
                    circuitWindTunnel.setSpeed(effectiveWindKmh);
                    circuitWindTunnel.setDRS(drsActive && selectedCarKey !== 'ducati');
                    circuitWindTunnel.update(dt);
                }

                // Update Telemetry Speedometer, Gear (N / 1-6 MotoGP / 1-8 F1), & RPM LEDs
                document.getElementById('speedo-number').innerText = Math.max(0, Math.round(currentSpeedKmh));
                const maxGears = (selectedCarKey === 'ducati') ? 6 : 8;
                const gear = currentSpeedKmh < 2
                    ? 'N'
                    : Math.min(maxGears, Math.max(1, Math.floor(currentSpeedKmh / (340 / maxGears)) + 1));
                document.getElementById('gear-indicator').innerText = gear;

                const rpmRatio = currentSpeedKmh < 2 ? 0 : ((currentSpeedKmh % 45) / 45);
                const dots = document.querySelectorAll('.rpm-dot');
                dots.forEach((dot, idx) => {
                    if (currentSpeedKmh >= 2 && idx / dots.length <= rpmRatio) dot.classList.add('active');
                    else dot.classList.remove('active');
                });

                // Update Audio Pitch Suara Mesin
                if (engineOsc && audioCtx && soundEnabled) {
                    const targetFreq = 160 + (currentSpeedKmh * 3.8);
                    engineOsc.frequency.setTargetAtTime(targetFreq, audioCtx.currentTime, 0.08);
                }
                const engAudio = document.getElementById('car-engine-audio');
                if (engAudio && soundEnabled && !engAudio.paused) {
                    // Modulasi pitch & volume suara mesin sesuai kecepatan aktual (idle halus saat berhenti, meraung saat digas!)
                    const targetRate = Math.min(1.38, Math.max(0.72, 0.72 + (currentSpeedKmh / 350) * 0.62));
                    const targetVol = isGas ? Math.min(0.82, 0.48 + (currentSpeedKmh / 350) * 0.34) : Math.max(0.24, 0.24 + (currentSpeedKmh / 350) * 0.42);
                    engAudio.playbackRate = targetRate;
                    engAudio.volume += (targetVol - engAudio.volume) * 0.12;
                }

                // ========================================================
                // 4. SISTEM KAMERA INTERAKTIF (CHASE / DRONE / COCKPIT)
                // ========================================================
                if (currentCamMode === 'chase') {
                    // Kamera mengejar di belakang mobil mengikuti kemudi aktual
                    const cameraOffset = tangent.clone().multiplyScalar(-14).add(new THREE.Vector3(0, 4.8, 0));
                    camera.position.copy(actualCarPos).add(cameraOffset);
                    camera.lookAt(actualCarPos.clone().add(new THREE.Vector3(0, 1.4, 0)));
                } else if (currentCamMode === 'drone') {
                    // Kamera helikopter dari atas menyusuri sirkuit
                    const cameraOffset = tangent.clone().multiplyScalar(-26).add(new THREE.Vector3(0, 32, 0));
                    camera.position.copy(actualCarPos).add(cameraOffset);
                    camera.lookAt(actualCarPos);
                } else if (currentCamMode === 'cockpit') {
                    if (selectedCarKey === 'ducati') {
                        // Onboard Helmet Cam MotoGP: lebih tinggi di atas windscreen Ducati agar lintasan terlihat jelas
                        const cameraOffset = tangent.clone().multiplyScalar(0.85).add(new THREE.Vector3(0, 3.35, 0));
                        camera.position.copy(actualCarPos).add(cameraOffset);
                        camera.lookAt(actualCarPos.clone().add(tangent.clone().multiplyScalar(28)).add(new THREE.Vector3(0, 2.55, 0)));
                    } else {
                        // Kamera tepat di atas kokpit helm pembalap F1
                        const cameraOffset = tangent.clone().multiplyScalar(0.4).add(new THREE.Vector3(0, 1.25, 0));
                        camera.position.copy(actualCarPos).add(cameraOffset);
                        camera.lookAt(actualCarPos.clone().add(tangent.clone().multiplyScalar(20)));
                    }
                } else if (currentCamMode === 'orbit') {
                    controls.target.copy(actualCarPos);
                    controls.update();
                }
            }

            renderer.render(scene, camera);
        }

        animate();

        // Responsive Window Resize
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
