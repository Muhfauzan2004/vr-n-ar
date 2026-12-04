// =========================================================================
// SIMULASI WIND TUNNEL 3D REAL-TIME (AR <model-viewer> & THREE.JS SIRKUIT)
// Menggunakan 1 Batched Triangle-Strip Ribbon Mesh (60 FPS, Mobile-Friendly)
// =========================================================================

(function (global) {
    'use strict';

    /**
     * Membuat sistem Wind Tunnel 3D yang menempel pada root model kendaraan.
     * Bekerja di <model-viewer> (tanpa global THREE) maupun Three.js Sirkuit.
     *
     * @param {Object} root        - Object3D / Group kendaraan (mvScene.model atau carModel)
     * @param {string} vehicleKey  - 'redbull' | 'ferrari' | 'mercedes' | 'astonmartin' | 'ducati'
     * @param {Object} ctors       - { Vec3, GroupCtor, MeshCtor, GeomCtor, AttrCtor, MatCtor?, sampleMat? }
     * @param {Object} [opts]      - { enabled: false, speedKmh: 260, drs: false }
     */
    function createWindTunnel(root, vehicleKey, ctors, opts) {
        if (!root || !ctors || !ctors.Vec3 || !ctors.GroupCtor || !ctors.MeshCtor || !ctors.GeomCtor || !ctors.AttrCtor) {
            return null;
        }

        const Vec3 = ctors.Vec3;
        const GroupCtor = ctors.GroupCtor;
        const MeshCtor = ctors.MeshCtor;
        const GeomCtor = ctors.GeomCtor;
        const AttrCtor = ctors.AttrCtor;
        const isMoto = (vehicleKey === 'ducati');

        // 1. Ukur bounding box & bangun Height-Field kontur bodi asli di ruang lokal `root`
        root.updateMatrixWorld(true);
        const invRoot = root.matrixWorld.clone().invert();
        const tmpV = new Vec3();

        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;
        let minZ = Infinity, maxZ = -Infinity;

        const meshList = [];
        root.traverse((obj) => {
            if (!obj.isMesh || !obj.visible || obj.userData && obj.userData.isWindTunnel) return;
            const pos = obj.geometry && obj.geometry.attributes && obj.geometry.attributes.position;
            if (!pos || pos.count === 0) return;
            obj.updateMatrixWorld(true);
            const relMat = invRoot.clone().multiply(obj.matrixWorld);
            meshList.push({ pos, relMat });

            const step = Math.max(1, Math.floor(pos.count / 900));
            for (let i = 0; i < pos.count; i += step) {
                tmpV.fromBufferAttribute(pos, i).applyMatrix4(relMat);
                if (!Number.isFinite(tmpV.x) || !Number.isFinite(tmpV.y) || !Number.isFinite(tmpV.z)) continue;
                if (tmpV.x < minX) minX = tmpV.x;
                if (tmpV.x > maxX) maxX = tmpV.x;
                if (tmpV.y < minY) minY = tmpV.y;
                if (tmpV.y > maxY) maxY = tmpV.y;
                if (tmpV.z < minZ) minZ = tmpV.z;
                if (tmpV.z > maxZ) maxZ = tmpV.z;
            }
        });

        if (!Number.isFinite(minX) || maxZ <= minZ || maxY <= minY) {
            return null;
        }

        const sizeX = Math.max(1e-4, maxX - minX);
        const sizeY = Math.max(1e-4, maxY - minY);
        const sizeZ = Math.max(1e-4, maxZ - minZ);
        const cx = (minX + maxX) * 0.5;
        const cz = (minZ + maxZ) * 0.5;

        // Bangun Height-Field 2D (NX x NZ) untuk permukaan atas bodi mobil
        const NX = 22;
        const NZ = 44;
        const heightGrid = new Float32Array(NX * NZ);
        heightGrid.fill(minY);
        const hasBodyGrid = new Uint8Array(NX * NZ);

        for (let m = 0; m < meshList.length; m++) {
            const { pos, relMat } = meshList[m];
            const step = Math.max(1, Math.floor(pos.count / 1600));
            for (let i = 0; i < pos.count; i += step) {
                tmpV.fromBufferAttribute(pos, i).applyMatrix4(relMat);
                const ux = (tmpV.x - minX) / sizeX;
                const uz = (tmpV.z - minZ) / sizeZ;
                const gx = Math.max(0, Math.min(NX - 1, Math.floor(ux * NX)));
                const gz = Math.max(0, Math.min(NZ - 1, Math.floor(uz * NZ)));
                const idx = gz * NX + gx;
                if (tmpV.y > heightGrid[idx]) {
                    heightGrid[idx] = tmpV.y;
                }
                hasBodyGrid[idx] = 1;
            }
        }

        // Haluskan height-field dengan 2 pass 3x3 max-blend agar aliran udara melengkung mulus
        const smoothGrid = new Float32Array(NX * NZ);
        for (let pass = 0; pass < 2; pass++) {
            const src = (pass === 0) ? heightGrid : smoothGrid;
            const dst = (pass === 0) ? smoothGrid : heightGrid;
            for (let gz = 0; gz < NZ; gz++) {
                for (let gx = 0; gx < NX; gx++) {
                    let sum = 0;
                    let wSum = 0;
                    for (let dz = -1; dz <= 1; dz++) {
                        const nz = gz + dz;
                        if (nz < 0 || nz >= NZ) continue;
                        for (let dx = -1; dx <= 1; dx++) {
                            const nx = gx + dx;
                            if (nx < 0 || nx >= NX) continue;
                            const w = (dx === 0 && dz === 0) ? 4 : 1;
                            sum += src[nz * NX + nx] * w;
                            wSum += w;
                        }
                    }
                    dst[gz * NX + gx] = sum / wSum;
                }
            }
        }

        function sampleSurfaceY(x, z) {
            const ux = (x - minX) / sizeX;
            const uz = (z - minZ) / sizeZ;
            if (ux < -0.05 || ux > 1.05 || uz < -0.04 || uz > 1.04) {
                return { y: minY, hit: false };
            }
            const fx = Math.max(0, Math.min(NX - 1.001, ux * (NX - 1)));
            const fz = Math.max(0, Math.min(NZ - 1.001, uz * (NZ - 1)));
            const x0 = Math.floor(fx), z0 = Math.floor(fz);
            const tx = fx - x0, tz = fz - z0;
            const i00 = z0 * NX + x0;
            const i10 = i00 + 1;
            const i01 = i00 + NX;
            const i11 = i01 + 1;
            const y0 = heightGrid[i00] * (1 - tx) + heightGrid[i10] * tx;
            const y1 = heightGrid[i01] * (1 - tx) + heightGrid[i11] * tx;
            const hit = (hasBodyGrid[i00] | hasBodyGrid[i10] | hasBodyGrid[i01] | hasBodyGrid[i11]) > 0;
            return { y: y0 * (1 - tz) + y1 * tz, hit };
        }

        // 2. Definisi Garis Aliran Angin (Streamlines + Pusaran Vortex)
        // Arah mobil: +Z = moncong depan, -Z = buritan belakang.
        // Angin mengalir dari +Z (depan) -> -Z (belakang).
        const zStart = maxZ + sizeZ * 0.34;
        const zEnd = minZ - sizeZ * 0.58;
        const zSpan = zStart - zEnd;

        const ribbons = [];

        // Layer A: Main Streamlines (mengikuti kontur bodi: front wing -> nose -> halo/fairing -> sidepod -> rear wing)
        const lanesX = isMoto
            ? [-0.52, -0.32, -0.15, 0.0, 0.15, 0.32, 0.52]
            : [-0.54, -0.38, -0.24, -0.11, 0.0, 0.11, 0.24, 0.38, 0.54];
        const layersY = isMoto
            ? [0.16, 0.44, 0.72]
            : [0.14, 0.38, 0.66];

        let seed = 1;
        function pseudoRand() {
            seed = (seed * 16807) % 2147483647;
            return (seed - 1) / 2147483646;
        }

        const ctorsScale = (opts && typeof opts.ribbonScale === 'number') ? opts.ribbonScale : 1.0;

        for (let ly = 0; ly < layersY.length; ly++) {
            for (let lx = 0; lx < lanesX.length; lx++) {
                const xNorm = lanesX[lx];
                const yNorm = layersY[ly];
                // Kurangi kepadatan di sudut paling atas-luar agar tetap bersih dan terbaca
                if (ly === 2 && Math.abs(xNorm) > 0.45) continue;

                ribbons.push({
                    type: 'stream',
                    baseX: cx + xNorm * sizeX,
                    xNorm: xNorm,
                    baseY: minY + yNorm * sizeY,
                    yNorm: yNorm,
                    phase: pseudoRand(),
                    lengthFrac: 0.32 + pseudoRand() * 0.14,
                    speedMul: 0.90 + pseudoRand() * 0.22,
                    width: sizeY * (0.034 + (ly === 0 ? 0.008 : 0)) * ctorsScale,
                    vortexSign: xNorm >= 0 ? 1 : -1,
                    vortexStrength: (Math.abs(xNorm) > 0.28 ? 0.90 : 0.50)
                });
            }
        }

        // Layer B: Wingtip & Wheel-Wake Spiraling Vortices (putaran angin spiral di belakang sayap & roda)
        const vortexConfigs = isMoto
            ? [
                { xNorm: -0.36, yNorm: 0.55, sign: -1, rad: 0.11, speedMul: 1.05 },
                { xNorm:  0.36, yNorm: 0.55, sign:  1, rad: 0.11, speedMul: 1.05 },
                { xNorm: -0.22, yNorm: 0.24, sign:  1, rad: 0.09, speedMul: 0.96 },
                { xNorm:  0.22, yNorm: 0.24, sign: -1, rad: 0.09, speedMul: 0.96 }
            ]
            : [
                // Upper Rear Wingtip Vortices (kiri & kanan)
                { xNorm: -0.34, yNorm: 0.78, sign: -1, rad: 0.15, speedMul: 1.08 },
                { xNorm:  0.34, yNorm: 0.78, sign:  1, rad: 0.15, speedMul: 1.08 },
                // Lower Front-Wing / Wheel Wake Outwash Spirals
                { xNorm: -0.52, yNorm: 0.22, sign:  1, rad: 0.13, speedMul: 0.98 },
                { xNorm:  0.52, yNorm: 0.22, sign: -1, rad: 0.13, speedMul: 0.98 },
                // Diffuser Counter-Rotating Vortices
                { xNorm: -0.18, yNorm: 0.18, sign: -1, rad: 0.11, speedMul: 1.02 },
                { xNorm:  0.18, yNorm: 0.18, sign:  1, rad: 0.11, speedMul: 1.02 }
            ];

        for (let vi = 0; vi < vortexConfigs.length; vi++) {
            const vc = vortexConfigs[vi];
            // 2 filamen per vortex (fase berlawanan 0.5) agar spiral putarannya terlihat sangat jelas
            for (let k = 0; k < 2; k++) {
                ribbons.push({
                    type: 'vortex',
                    baseX: cx + vc.xNorm * sizeX,
                    xNorm: vc.xNorm,
                    baseY: minY + vc.yNorm * sizeY,
                    yNorm: vc.yNorm,
                    phase: (vi * 0.17 + k * 0.5) % 1.0,
                    lengthFrac: 0.40,
                    speedMul: vc.speedMul,
                    width: sizeY * 0.042 * ctorsScale,
                    vortexSign: vc.sign,
                    vortexRadius: sizeY * vc.rad,
                    angleOffset: k * Math.PI
                });
            }
        }

        // 3. Alokasi 1 BufferGeometry tunggal untuk semua pita angin (super ringan di GPU)
        const SEGMENTS = 36; // titik sepanjang tiap pita agar lengkungan & spiral vortex sangat halus
        const VERTS_PER_RIBBON = (SEGMENTS + 1) * 2;
        const TRIS_PER_RIBBON = SEGMENTS * 2;
        const totalVerts = ribbons.length * VERTS_PER_RIBBON;
        const totalIndices = ribbons.length * TRIS_PER_RIBBON * 3;

        const positions = new Float32Array(totalVerts * 3);
        const normals = new Float32Array(totalVerts * 3);
        const colors = new Float32Array(totalVerts * 3);
        const indices = new Uint32Array(totalIndices);

        // Isi normal (0, 1, 0) agar MeshStandardMaterial di <model-viewer> (WebGL2) tidak menghasilkan NaN!
        for (let i = 0; i < totalVerts; i++) {
            normals[i * 3] = 0;
            normals[i * 3 + 1] = 1;
            normals[i * 3 + 2] = 0;
        }

        let idxPtr = 0;
        for (let r = 0; r < ribbons.length; r++) {
            const vBase = r * VERTS_PER_RIBBON;
            for (let s = 0; s < SEGMENTS; s++) {
                const a = vBase + s * 2;
                const b = a + 1;
                const c = a + 2;
                const d = a + 3;
                indices[idxPtr++] = a;
                indices[idxPtr++] = b;
                indices[idxPtr++] = c;
                indices[idxPtr++] = b;
                indices[idxPtr++] = d;
                indices[idxPtr++] = c;
            }
        }

        const geom = new GeomCtor();
        const posAttr = new AttrCtor(positions, 3);
        const normAttr = new AttrCtor(normals, 3);
        const colAttr = new AttrCtor(colors, 3);
        if (typeof posAttr.setUsage === 'function') posAttr.setUsage(35048); // DYNAMIC_DRAW
        if (typeof colAttr.setUsage === 'function') colAttr.setUsage(35048);
        geom.setAttribute('position', posAttr);
        geom.setAttribute('normal', normAttr);
        geom.setAttribute('color', colAttr);
        geom.setIndex(Array.from(indices));

        // 4. Material yang kompatibel & tajam di Three.js Sirkuit DAN <model-viewer> AR
        const isThreeGlobal = (typeof global.THREE !== 'undefined' && global.THREE.MeshBasicMaterial);
        let mat = null;
        if (isThreeGlobal) {
            mat = new global.THREE.MeshBasicMaterial({
                vertexColors: true,
                transparent: true,
                opacity: 0.90,
                side: global.THREE.DoubleSide,
                depthWrite: false,
                toneMapped: false
            });
        } else {
            const rawSample = Array.isArray(ctors.sampleMat) ? ctors.sampleMat[0] : ctors.sampleMat;
            if (rawSample && typeof rawSample.constructor === 'function') {
                try {
                    mat = new rawSample.constructor({
                        vertexColors: true,
                        color: 0xffffff,
                        emissive: 0x000000,
                        roughness: 1.0,
                        metalness: 0.0,
                        transparent: true,
                        opacity: 0.92,
                        side: 2, // DoubleSide
                        depthWrite: false,
                        toneMapped: false
                    });
                } catch (e) {
                    mat = rawSample.clone();
                    mat.map = null;
                    mat.normalMap = null;
                    mat.roughnessMap = null;
                    mat.metalnessMap = null;
                    mat.aoMap = null;
                    mat.emissiveMap = null;
                    mat.alphaMap = null;
                    mat.vertexColors = true;
                    if (mat.color && typeof mat.color.setRGB === 'function') mat.color.setRGB(1, 1, 1);
                    if (mat.emissive && typeof mat.emissive.setRGB === 'function') mat.emissive.setRGB(0, 0, 0);
                    if ('roughness' in mat) mat.roughness = 1.0;
                    if ('metalness' in mat) mat.metalness = 0.0;
                    if ('alphaTest' in mat) mat.alphaTest = 0;
                    if ('toneMapped' in mat) mat.toneMapped = false;
                    mat.transparent = true;
                    mat.opacity = 0.92;
                    mat.side = 2; // DoubleSide
                    mat.depthWrite = false;
                    mat.blending = 1; // NormalBlending
                    mat.needsUpdate = true;
                }
            } else {
                return null;
            }
        }

        const windGroup = new GroupCtor();
        windGroup.name = '__WindTunnel3D__';
        windGroup.userData = windGroup.userData || {};
        windGroup.userData.isWindTunnel = true;

        const ribbonMesh = new MeshCtor(geom, mat);
        ribbonMesh.name = '__WindTunnelRibbons__';
        ribbonMesh.castShadow = false;
        ribbonMesh.receiveShadow = false;
        ribbonMesh.frustumCulled = false;
        ribbonMesh.userData = ribbonMesh.userData || {};
        ribbonMesh.userData.isWindTunnel = true;
        windGroup.add(ribbonMesh);

        // State simulasi
        const state = {
            enabled: Boolean(opts && opts.enabled),
            speedKmh: (opts && typeof opts.speedKmh === 'number') ? opts.speedKmh : 260,
            drs: Boolean(opts && opts.drs),
            time: 0
        };
        windGroup.visible = state.enabled;
        root.add(windGroup);

        // Helper warna CFD (0.0 = biru/cyan lancar, 0.4 = hijau, 0.68 = kuning, 1.0 = merah/oranye downforce tinggi, wake = ungu/magenta)
        // Di <model-viewer> (Three.js r152+), atribut vertex color dibaca sebagai Linear-sRGB sehingga perlu konversi gamma agar saturasi tetap tajam!
        function writeAeroColor(outArr, offset, pressure, isWake, drsOn) {
            let r, g, b;
            if (isWake) {
                // Pusaran belakang: gradasi ungu neon -> magenta terang
                const t = Math.max(0, Math.min(1, pressure));
                r = 0.56 + 0.42 * t;
                g = 0.12 + 0.08 * (1 - t);
                b = 1.00 - 0.12 * t;
            } else {
                const p = Math.max(0, Math.min(1, pressure));
                if (p < 0.30) {
                    const k = p / 0.30;
                    // Biru Cyan Terang (#00d4ff) -> Tosca/Hijau (#00e676)
                    r = 0.0;
                    g = 0.82 + 0.13 * k;
                    b = 1.00 - 0.55 * k;
                } else if (p < 0.60) {
                    const k = (p - 0.30) / 0.30;
                    // Hijau Cerah (#00e676) -> Kuning Emas (#ffea00)
                    r = k;
                    g = 0.95 - 0.05 * k;
                    b = 0.45 * (1 - k);
                } else if (p < 0.82) {
                    const k = (p - 0.60) / 0.22;
                    // Kuning Emas (#ffea00) -> Oranye Panas (#ff6d00)
                    r = 1.0;
                    g = 0.90 - 0.48 * k;
                    b = 0.0;
                } else {
                    const k = (p - 0.82) / 0.18;
                    // Oranye Panas -> Merah Racing Downforce (#ff1744)
                    r = 1.0;
                    g = 0.42 * (1 - k);
                    b = 0.18 * k;
                }
                if (drsOn && p > 0.5) {
                    // Saat DRS terbuka, drag berkurang -> warna bergeser lebih dingin/hijau-cyan
                    r *= 0.65;
                    g = Math.min(1, g + 0.22);
                    b = Math.min(1, b + 0.35);
                }
            }
            if (!isThreeGlobal) {
                // Konversi sRGB -> Linear agar di <model-viewer> (r160+) warna merah/kuning/ungu tidak pucat!
                r = r * r;
                g = g * g;
                b = b * b;
            }
            outArr[offset] = r;
            outArr[offset + 1] = g;
            outArr[offset + 2] = b;
        }

        // Evaluasi posisi 3D suatu titik sepanjang streamline pada fraksi u (0 = depan moncong, 1 = jauh di belakang)
        function evalFlowPoint(rb, u, drsOn, timeSec) {
            const z = zStart - u * zSpan;
            let x = rb.baseX;
            let y = rb.baseY;
            let pressure = 0.05;
            let isWake = false;

            // Zona posisi relatif terhadap bodi mobil (0 = moncong maxZ, 1 = ekor minZ)
            const bodyT = (maxZ - z) / sizeZ;

            if (bodyT >= -0.06 && bodyT <= 1.06) {
                // Di sekitar / di atas bodi kendaraan -> baca kontur height-field asli!
                const surf = sampleSurfaceY(x, z);
                const clearance = sizeY * (rb.type === 'vortex' ? 0.06 : 0.075);

                if (surf.hit && y < surf.y + clearance) {
                    const lift = (surf.y + clearance) - y;
                    y = surf.y + clearance;
                    // Defleksi menyamping (outwash) saat melewati sidepod / fairing
                    const sidePush = (rb.xNorm >= 0 ? 1 : -1) * Math.min(sizeX * 0.14, lift * 0.42);
                    x += sidePush;
                    pressure = Math.min(1.0, 0.45 + (lift / (sizeY * 0.38)) * 0.55);
                } else if (surf.hit) {
                    // Sedikit terangkat oleh efek tekanan di atas bodi
                    const prox = Math.max(0, 1 - (y - surf.y) / (sizeY * 0.65));
                    y += prox * sizeY * 0.09;
                    pressure = Math.min(0.90, 0.25 + prox * 0.62);
                }

                // Zona Front Wing & Nose (bodyT 0.0 .. 0.24) -> kompresi udara depan (Kuning -> Oranye)
                if (bodyT >= 0.0 && bodyT <= 0.24) {
                    const fwPeak = Math.sin((bodyT / 0.24) * Math.PI);
                    pressure = Math.max(pressure, 0.42 + fwPeak * 0.42);
                }

                // Zona Halo / Kokpit / Sidepod (bodyT 0.34 .. 0.72) -> percepatan aliran (Hijau -> Kuning/Oranye)
                if (bodyT >= 0.34 && bodyT <= 0.72) {
                    const midPeak = Math.sin(((bodyT - 0.34) / 0.38) * Math.PI);
                    pressure = Math.max(pressure, 0.38 + midPeak * 0.48);
                }

                // Efek sayap belakang (Rear Wing Upwash) di zona bodyT 0.76..1.05 -> Puncak Downforce (Merah/Oranye!)
                if (!isMoto && bodyT > 0.76 && Math.abs(rb.xNorm) < 0.46) {
                    const rwK = Math.min(1, (bodyT - 0.76) / 0.24);
                    // Saat DRS terbuka, upwash & tekanan di rear wing berkurang drastis (drag lebih rendah)
                    const upwashScale = drsOn ? 0.05 : 0.16;
                    y += rwK * sizeY * upwashScale;
                    pressure = Math.max(pressure, drsOn ? 0.32 : (0.72 + 0.28 * rwK));
                } else if (isMoto && bodyT > 0.74) {
                    const tailK = Math.min(1, (bodyT - 0.74) / 0.26);
                    pressure = Math.max(pressure, 0.55 + 0.38 * tailK);
                }
            } else if (bodyT > 1.06) {
                // Zona Wake & Vortex di belakang kendaraan -> Ungu / Magenta!
                isWake = true;
                const wakeT = bodyT - 1.06; // 0 .. ~0.58
                const surfRear = sampleSurfaceY(rb.baseX, minZ + sizeZ * 0.05);
                const rearBaseY = Math.max(rb.baseY, surfRear.hit ? surfRear.y + sizeY * 0.06 : rb.baseY);

                // Upwash dari diffuser & sayap belakang
                const upwashMul = drsOn ? 0.14 : (isMoto ? 0.18 : 0.34);
                y = rearBaseY + wakeT * sizeY * upwashMul;

                if (rb.type === 'vortex') {
                    // Putaran spiral 3D (Wingtip / Wheel-Wake Vortex) yang sangat jelas terlihat!
                    const drsTighten = drsOn ? 0.55 : 1.0;
                    const spiralRad = rb.vortexRadius * drsTighten * (0.35 + Math.min(1.4, wakeT * 2.2));
                    const theta = rb.angleOffset + rb.vortexSign * (wakeT * 18.0 - timeSec * 9.5);
                    x += Math.cos(theta) * spiralRad;
                    y += Math.sin(theta) * spiralRad;
                    pressure = drsOn ? 0.30 : 0.95;
                } else {
                    // Turbulensi halus pada streamline biasa di belakang mobil
                    const swirlRad = sizeY * (drsOn ? 0.03 : 0.065) * rb.vortexStrength * Math.min(1.2, wakeT * 2.4);
                    const theta = rb.vortexSign * (wakeT * 12.5 - timeSec * 7.0) + rb.phase * 6.28;
                    x += Math.cos(theta) * swirlRad;
                    y += Math.sin(theta) * swirlRad;
                    pressure = drsOn ? 0.25 : 0.70;
                }
            }

            // Jangan sampai angin menembus aspal di bawah ban
            if (y < minY + sizeY * 0.03) y = minY + sizeY * 0.03;

            return { x, y, z, pressure, isWake };
        }

        // 5. Update loop setiap frame
        function update(dt) {
            if (!state.enabled) return;

            const safeDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
            const speedNorm = Math.max(0, Math.min(1.3, state.speedKmh / 260));

            // Jika kecepatan sangat rendah (misal berhenti di garis start sirkuit), sembunyikan perlahan
            if (speedNorm < 0.04) {
                windGroup.visible = false;
                return;
            }
            windGroup.visible = true;

            const opacityTarget = Math.min(0.86, 0.22 + speedNorm * 0.64);
            mat.opacity = opacityTarget;

            const drsBoost = (state.drs && !isMoto) ? 1.28 : 1.0;
            const flowSpeed = (0.55 + speedNorm * 1.15) * drsBoost;
            state.time += safeDt * flowSpeed;

            let vPtr = 0;
            let cPtr = 0;

            for (let r = 0; r < ribbons.length; r++) {
                const rb = ribbons[r];
                const headU = (rb.phase + state.time * rb.speedMul) % (1.0 + rb.lengthFrac);

                for (let s = 0; s <= SEGMENTS; s++) {
                    const frac = s / SEGMENTS; // 0 = kepala pita, 1 = ekor pita
                    const rawU = headU - frac * rb.lengthFrac;
                    const u = Math.max(0, Math.min(1, rawU));

                    // Fade & taper mulus di ujung kepala, ujung ekor, dan batas masuk/keluar tunnel
                    const edgeFade = Math.sin(u * Math.PI);
                    const ribbonFade = Math.sin(frac * Math.PI);
                    const inBounds = (rawU >= 0 && rawU <= 1) ? 1.0 : 0.0;
                    const alpha = Math.max(0, edgeFade * ribbonFade * inBounds);

                    const pt = evalFlowPoint(rb, u, state.drs && !isMoto, state.time);
                    const halfW = rb.width * (0.15 + 0.85 * ribbonFade) * edgeFade * inBounds;

                    // Orientasi pita miring 45° (hybrid horizontal + vertikal) agar terlihat jelas dari atas, samping, maupun depan!
                    const wx = halfW * 0.707;
                    const wy = halfW * 0.707;

                    positions[vPtr++] = pt.x - wx;
                    positions[vPtr++] = pt.y - wy;
                    positions[vPtr++] = pt.z;

                    positions[vPtr++] = pt.x + wx;
                    positions[vPtr++] = pt.y + wy;
                    positions[vPtr++] = pt.z;

                    writeAeroColor(colors, cPtr, pt.pressure, pt.isWake, state.drs && !isMoto);
                    cPtr += 3;
                    writeAeroColor(colors, cPtr, pt.pressure, pt.isWake, state.drs && !isMoto);
                    cPtr += 3;
                }
            }

            posAttr.needsUpdate = true;
            colAttr.needsUpdate = true;
        }

        // Inisialisasi 1 frame awal agar buffer siap
        update(0.016);

        return {
            group: windGroup,
            setEnabled(val) {
                state.enabled = Boolean(val);
                windGroup.visible = state.enabled && state.speedKmh > 10;
                if (state.enabled) update(0.016);
            },
            isEnabled() {
                return state.enabled;
            },
            setSpeed(kmh) {
                state.speedKmh = Math.max(0, Number(kmh) || 0);
            },
            getSpeed() {
                return state.speedKmh;
            },
            setDRS(val) {
                state.drs = Boolean(val);
            },
            isDRS() {
                return state.drs;
            },
            update: update,
            dispose() {
                if (windGroup.parent) windGroup.parent.remove(windGroup);
                if (typeof geom.dispose === 'function') geom.dispose();
                if (typeof mat.dispose === 'function') mat.dispose();
            }
        };
    }

    global.createWindTunnel = createWindTunnel;
})(window);
