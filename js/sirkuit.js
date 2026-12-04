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
        // SISTEM ANIMASI RODA BERPUTAR 3D REALISTIS DI SIRKUIT
        // ========================================================
        let spinningWheels = [];

        function setupCircuitWheels(root, carKey) {
            spinningWheels = [];
            try {
                spinningWheels = setupVehicleWheels(root, carKey, {
                    Vec3: THREE.Vector3,
                    GroupCtor: THREE.Group,
                    MeshCtor: THREE.Mesh,
                    GeomCtor: THREE.BufferGeometry,
                    AttrCtor: THREE.Float32BufferAttribute
                });
                console.log('🛞 Roda berputar aktif di sirkuit (' + spinningWheels.length + ' roda)');
            } catch (e) {
                console.warn('Circuit wheel setup skipped:', e);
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
        // 3. TELEMETRY, INTERACTIVE DRIVING CONTROLS & PHYSICS
        // ========================================================
        let trackProgress = 0.0;
        let baseSpeed = 0.00024;
        let currentSpeedKmh = 0;
        let drsActive = false;
        let currentLap = 1;
        let lapStartTime = performance.now();

        // Status Kontrol Kemudi & Kecepatan Pengguna
        let isSteerLeft = false;
        let isSteerRight = false;
        let isGas = false;
        let isBrake = false;

        let lateralOffset = 0.0;          // Offset jalur (-5.2m kiri s/d +5.2m kanan)
        let currentLateralOffset = 0.0;   // Lerp offset aktual
        let steeringVisualAngle = 0.0;    // Rotasi visual bodi mobil saat belok
        let userSpeedMultiplier = 1.0;    // Multiplier akselerasi gas/rem
        let targetUserSpeed = 1.0;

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
                // Kecepatan adaptif sirkuit (Catalunya 14 tikungan / COTA 20 tikungan / Silverstone 18 tikungan)
                let speedFactor = 1.0;
                if (selectedCircuitKey === 'silverstone') {
                    if ((trackProgress > 0.115 && trackProgress < 0.180) ||
                        (trackProgress > 0.305 && trackProgress < 0.385) ||
                        (trackProgress > 0.815 && trackProgress < 0.860) ||
                        (trackProgress > 0.895 && trackProgress < 0.960)) {
                        speedFactor = 0.60; // Pengereman tikungan tajam Silverstone (Village/Loop, Brooklands/Luffield, Stowe, Vale/Club)
                    } else if ((trackProgress >= 0.0 && trackProgress < 0.055) ||
                               (trackProgress > 0.200 && trackProgress < 0.305) ||
                               (trackProgress > 0.415 && trackProgress < 0.500) ||
                               (trackProgress > 0.695 && trackProgress < 0.815)) {
                        speedFactor = 1.42; // Akselerasi penuh trek lurus cepat Silverstone (Wellington & Hangar Straight)
                    } else {
                        speedFactor = 1.08; // Tikungan super cepat (Abbey, Copse, Maggotts-Becketts)
                    }
                } else if (selectedCircuitKey === 'cota') {
                    if ((trackProgress > 0.092 && trackProgress < 0.135) ||
                        (trackProgress > 0.438 && trackProgress < 0.480) ||
                        (trackProgress > 0.648 && trackProgress < 0.690) ||
                        (trackProgress > 0.760 && trackProgress < 0.805) ||
                        (trackProgress > 0.885 && trackProgress < 0.970)) {
                        speedFactor = 0.58; // Pengereman tikungan tajam COTA
                    } else if ((trackProgress >= 0.0 && trackProgress < 0.092) ||
                               (trackProgress > 0.485 && trackProgress < 0.648)) {
                        speedFactor = 1.40; // Akselerasi penuh Main Straight & Back Straight COTA
                    } else {
                        speedFactor = 1.02;
                    }
                } else {
                    // Tikungan tajam & zona pengereman (T1-2: 0.124-0.176, T4: 0.308-0.354, T5: 0.394-0.435, T10-11: 0.688-0.745, T12: 0.766-0.808)
                    if ((trackProgress > 0.124 && trackProgress < 0.176) || 
                        (trackProgress > 0.308 && trackProgress < 0.354) || 
                        (trackProgress > 0.394 && trackProgress < 0.435) || 
                        (trackProgress > 0.688 && trackProgress < 0.745) || 
                        (trackProgress > 0.766 && trackProgress < 0.808)) {
                        speedFactor = 0.60; // Pengereman di tikungan tajam
                    } else if ((trackProgress >= 0.0 && trackProgress < 0.124) || 
                               (trackProgress > 0.590 && trackProgress < 0.688) || 
                               (trackProgress > 0.912 && trackProgress <= 1.0)) {
                        speedFactor = 1.38; // Akselerasi penuh di trek lurus (Main Straight & Back Straight)
                    } else {
                        speedFactor = 1.05;
                    }
                }

                // 1. Logika Kecepatan Berdasarkan Pedal Gas & Rem Pengguna
                if (isGas) {
                    targetUserSpeed = 1.65; // Akselerasi penuh saat tombol GAS ditekan (~320-350 km/h)
                } else if (isBrake) {
                    targetUserSpeed = 0.18; // Pengereman tajam saat tombol REM ditekan (~30-45 km/h)
                } else {
                    targetUserSpeed = 1.0;  // Kecepatan jelajah normal saat pedal dilepas (~200 km/h)
                }
                userSpeedMultiplier += (targetUserSpeed - userSpeedMultiplier) * 0.08;

                let totalSpeedFactor = speedFactor * userSpeedMultiplier;
                if (drsActive) totalSpeedFactor *= 1.45; // Boost DRS

                trackProgress = (trackProgress + baseSpeed * totalSpeedFactor * (delta * 60)) % 1.0;

                // 2. Logika Kemudi Belok Kanan & Kiri (Steering)
                const steerRate = 8.5 * delta; // Kecepatan perpindahan jalur melintang (meter/detik)
                if (isSteerLeft) {
                    lateralOffset = Math.max(-5.2, lateralOffset - steerRate);
                } else if (isSteerRight) {
                    lateralOffset = Math.min(5.2, lateralOffset + steerRate);
                } else {
                    // Auto-centering lembut kembali ke tengah racing line saat tombol dilepas
                    lateralOffset += (0 - lateralOffset) * 0.04;
                }

                currentLateralOffset += (lateralOffset - currentLateralOffset) * 0.22;

                const targetSteerAngle = isSteerRight ? 0.38 : (isSteerLeft ? -0.38 : 0.0);
                steeringVisualAngle += (targetSteerAngle - steeringVisualAngle) * 0.16;

                // Cek putaran Lap
                if (trackProgress < 0.002 && performance.now() - lapStartTime > 5000) {
                    currentLap++;
                    document.getElementById('lap-counter').innerText = currentLap;
                    lapStartTime = performance.now();
                }

                // Hitung Lap Time
                const elapsedLapMs = performance.now() - lapStartTime;
                const lapSec = Math.floor(elapsedLapMs / 1000);
                const lapMs = Math.floor((elapsedLapMs % 1000) / 10);
                document.getElementById('lap-time').innerText = 
                    `${String(lapSec).padStart(2, '0')}:${String(lapMs).padStart(2, '0')}`;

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
                    // MotoGP Lean Angle ekstrem 55°-60° (0.96 - 1.047 rad) saat menikung di sirkuit + kemudi kiri/kanan
                    const lookFurtherPos = trackCurve.getPointAt((trackProgress + 0.009) % 1.0);
                    const tangentAhead = lookFurtherPos.sub(lookAheadPos).normalize();
                    const curveCrossY = tangent.x * tangentAhead.z - tangent.z * tangentAhead.x;
                    const curveLean = Math.max(-0.98, Math.min(0.98, curveCrossY * 9.5)); // hingga ~56° otomatis di tikungan
                    const steerLean = steeringVisualAngle * 1.45; // tambahan kemiringan saat belok manual
                    const targetMotoLean = Math.max(-1.047, Math.min(1.047, curveLean + steerLean)); // maksimal 60° (1.047 rad)
                    motoLeanAngle += (targetMotoLean - motoLeanAngle) * 0.14;

                    if (Math.abs(steeringVisualAngle) > 0.005) {
                        carModel.rotateY(-steeringVisualAngle * 0.35);
                    }
                    if (Math.abs(motoLeanAngle) > 0.003) {
                        carModel.rotateZ(motoLeanAngle);
                    }
                } else if (Math.abs(steeringVisualAngle) > 0.005) {
                    // Animasi visual moncong menoleh (yaw) & suspensi miring (body roll) saat mobil F1 belok
                    carModel.rotateY(-steeringVisualAngle * 0.35);
                    carModel.rotateZ(-steeringVisualAngle * 0.10);
                }

                // Animasi putaran roda 3D sinkron dengan kecepatan mobil (km/h)
                if (spinningWheels.length > 0 && currentSpeedKmh > 1) {
                    const wheelSpinStep = ((currentSpeedKmh / 3.6) / 0.34) * Math.min(delta, 0.05) * 0.35;
                    for (let i = 0; i < spinningWheels.length; i++) {
                        const w = spinningWheels[i];
                        if (w.axisVec && typeof w.pivot.rotateOnAxis === 'function') {
                            w.pivot.rotateOnAxis(w.axisVec, wheelSpinStep * w.dir);
                        } else {
                            w.pivot.rotation[w.axis] += wheelSpinStep * w.dir;
                        }
                    }
                }

                // Update Telemetry Speedometer aktual
                const targetKmh = Math.round(180 * totalSpeedFactor + (Math.sin(performance.now() * 0.005) * 6));
                currentSpeedKmh += (targetKmh - currentSpeedKmh) * 0.12;
                document.getElementById('speedo-number').innerText = Math.max(0, Math.round(currentSpeedKmh));

                // Gear indicator (1 - 8)
                const gear = Math.min(8, Math.max(1, Math.floor(currentSpeedKmh / 42) + 1));
                document.getElementById('gear-indicator').innerText = gear;

                // Update RPM LEDs
                const rpmRatio = (currentSpeedKmh % 45) / 45;
                const dots = document.querySelectorAll('.rpm-dot');
                dots.forEach((dot, idx) => {
                    if (idx / dots.length <= rpmRatio) dot.classList.add('active');
                    else dot.classList.remove('active');
                });

                // Update Audio Pitch Suara Mesin
                if (engineOsc && audioCtx && soundEnabled) {
                    const targetFreq = 160 + (currentSpeedKmh * 3.8);
                    engineOsc.frequency.setTargetAtTime(targetFreq, audioCtx.currentTime, 0.08);
                }
                const engAudio = document.getElementById('car-engine-audio');
                if (engAudio && soundEnabled && !engAudio.paused) {
                    // Modulasi pitch suara mesin asli sesuai kecepatan mobil (0.85x s/d 1.35x)
                    const targetRate = Math.min(1.35, Math.max(0.85, 0.85 + (currentSpeedKmh / 350) * 0.45));
                    engAudio.playbackRate = targetRate;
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
                    // Kamera tepat di atas kokpit helm pembalap
                    const cameraOffset = tangent.clone().multiplyScalar(0.4).add(new THREE.Vector3(0, 1.25, 0));
                    camera.position.copy(actualCarPos).add(cameraOffset);
                    camera.lookAt(actualCarPos.clone().add(tangent.clone().multiplyScalar(20)));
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
