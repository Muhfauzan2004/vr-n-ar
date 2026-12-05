// Sistem Pemisahan & Animasi Roda 3D Terpadu (AR Model Viewer & Three.js Sirkuit)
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
    pivot.updateMatrixWorld(true);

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


// Fungsi terpadu untuk menyiapkan 4 roda berputar (dipakai bersama oleh AR Viewer & Sirkuit 3D)
function setupVehicleWheels(root, carKey, ctors, onRenderHint) {
    if (root && typeof root.updateMatrixWorld === 'function') {
        root.updateMatrixWorld(true);
    }
    const { Vec3, GroupCtor, MeshCtor, GeomCtor, AttrCtor } = ctors;
    const pivots = [];

    if (carKey === 'ferrari') {
        // Ke-4 node WHEEL_LF/RF/LR/RR Ferrari sudah memiliki origin tepat di (0,0,0) as rodanya sendiri!
        // Putar langsung pada node aslinya agar terbebas dari distorsi matrix attach() pada HUB_RF di Three.js r128.
        root.traverse((c) => {
            if (c.name && /^WHEEL_(LF|RF|LR|RR)/i.test(c.name)) {
                pivots.push({ pivot: c, axis: 'x', dir: 1 });
            }
        });
    } else if (carKey === 'ducati') {
        const wheelMeshes = [];
        const extraSpinMeshes = []; // Part9_Mat (Velg) & Part6_Mat (Cakram + Gerigi)
        const chainMeshes = [];     // Part5_Mat (Rantai Emas - UV scrolling!)
        const paddockObjs = [];
        root.traverse((c) => {
            if ((c.name && /Part10/i.test(c.name)) ||
                (c.isMesh && c.material && c.material.name && /Part10/i.test(c.material.name))) {
                paddockObjs.push(c);
            } else if (c.isMesh && c.material && c.material.name === 'Part8_Mat') {
                wheelMeshes.push(c);
            } else if (c.isMesh && c.material && (c.material.name === 'Part9_Mat' || c.material.name === 'Part6_Mat')) {
                extraSpinMeshes.push(c);
            } else if (c.isMesh && c.material && c.material.name === 'Part5_Mat') {
                chainMeshes.push(c);
            }
        });
        paddockObjs.forEach((p) => {
            p.visible = false;
            p.castShadow = false;
            p.receiveShadow = false;
            if (p.parent) p.parent.remove(p);
        });

        const wheelEntries = [];
        wheelMeshes.forEach((wm) => {
            // Hapus roda kecil paddock stand belakang yang terpisah dari ban utama (Part8_Mat)
            // Menggunakan Connected Components (Union-Find) agar 100% hanya menyisakan komponen ban terbesar!
            const geom = wm.geometry;
            if (geom && geom.attributes && geom.attributes.position) {
                wm.updateMatrixWorld(true);
                const pos = geom.attributes.position;
                const norm = geom.attributes.normal;
                const uv = geom.attributes.uv;
                const index = geom.index;
                const triCount = index ? Math.floor(index.count / 3) : Math.floor(pos.count / 3);

                if (triCount > 0) {
                    const vTmp = new Vec3();
                    let minX = Infinity, maxX = -Infinity;
                    let minY = Infinity, maxY = -Infinity;
                    let minZ = Infinity, maxZ = -Infinity;
                    for (let i = 0; i < pos.count; i++) {
                        vTmp.fromBufferAttribute(pos, i).applyMatrix4(wm.matrixWorld);
                        if (vTmp.x < minX) minX = vTmp.x; if (vTmp.x > maxX) maxX = vTmp.x;
                        if (vTmp.y < minY) minY = vTmp.y; if (vTmp.y > maxY) maxY = vTmp.y;
                        if (vTmp.z < minZ) minZ = vTmp.z; if (vTmp.z > maxZ) maxZ = vTmp.z;
                    }
                    const span = Math.max(1e-5, maxX - minX, maxY - minY, maxZ - minZ);
                    const snap = 2500 / span; // ~0.4mm relatif terhadap ukuran ban

                    const parent = new Int32Array(pos.count);
                    for (let i = 0; i < pos.count; i++) parent[i] = i;
                    function find(a) {
                        while (parent[a] !== a) {
                            parent[a] = parent[parent[a]];
                            a = parent[a];
                        }
                        return a;
                    }
                    function union(a, b) {
                        const ra = find(a), rb = find(b);
                        if (ra !== rb) parent[rb] = ra;
                    }

                    // Gabungkan vertex yang posisinya sama (menghandle mesh non-indexed / UV seam)
                    const posMap = new Map();
                    for (let i = 0; i < pos.count; i++) {
                        vTmp.fromBufferAttribute(pos, i).applyMatrix4(wm.matrixWorld);
                        const key = `${Math.round(vTmp.x * snap)}_${Math.round(vTmp.y * snap)}_${Math.round(vTmp.z * snap)}`;
                        const first = posMap.get(key);
                        if (first !== undefined) {
                            union(first, i);
                        } else {
                            posMap.set(key, i);
                        }
                    }

                    // Gabungkan 3 vertex dalam tiap segitiga
                    for (let t = 0; t < triCount; t++) {
                        const i0 = index ? index.getX(t * 3) : t * 3;
                        const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
                        const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;
                        union(i0, i1);
                        union(i0, i2);
                    }

                    // Hitung bounding box setiap komponen & pilih komponen dengan volume/diagonal terbesar (ban utama)
                    const compBounds = new Map();
                    for (let t = 0; t < triCount; t++) {
                        const i0 = index ? index.getX(t * 3) : t * 3;
                        const rootId = find(i0);
                        let cb = compBounds.get(rootId);
                        if (!cb) {
                            cb = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity, minZ: Infinity, maxZ: -Infinity, tris: 0 };
                            compBounds.set(rootId, cb);
                        }
                        cb.tris++;
                        const inds = [
                            i0,
                            index ? index.getX(t * 3 + 1) : t * 3 + 1,
                            index ? index.getX(t * 3 + 2) : t * 3 + 2
                        ];
                        for (let k = 0; k < 3; k++) {
                            vTmp.fromBufferAttribute(pos, inds[k]).applyMatrix4(wm.matrixWorld);
                            if (vTmp.x < cb.minX) cb.minX = vTmp.x; if (vTmp.x > cb.maxX) cb.maxX = vTmp.x;
                            if (vTmp.y < cb.minY) cb.minY = vTmp.y; if (vTmp.y > cb.maxY) cb.maxY = vTmp.y;
                            if (vTmp.z < cb.minZ) cb.minZ = vTmp.z; if (vTmp.z > cb.maxZ) cb.maxZ = vTmp.z;
                        }
                    }

                    if (compBounds.size > 1) {
                        let bestRoot = -1;
                        let bestScore = -1;
                        compBounds.forEach((cb, rId) => {
                            const dx = cb.maxX - cb.minX;
                            const dy = cb.maxY - cb.minY;
                            const dz = cb.maxZ - cb.minZ;
                            const diagSq = dx * dx + dy * dy + dz * dz;
                            if (diagSq > bestScore) {
                                bestScore = diagSq;
                                bestRoot = rId;
                            }
                        });

                        const keptPos = [];
                        const keptNorm = [];
                        const keptUv = [];
                        const na = new Vec3();
                        let dropped = 0;
                        for (let t = 0; t < triCount; t++) {
                            const i0 = index ? index.getX(t * 3) : t * 3;
                            if (find(i0) === bestRoot) {
                                const inds = [
                                    i0,
                                    index ? index.getX(t * 3 + 1) : t * 3 + 1,
                                    index ? index.getX(t * 3 + 2) : t * 3 + 2
                                ];
                                for (let k = 0; k < 3; k++) {
                                    const idx = inds[k];
                                    keptPos.push(pos.getX(idx), pos.getY(idx), pos.getZ(idx));
                                    if (norm) {
                                        na.fromBufferAttribute(norm, idx);
                                        keptNorm.push(na.x, na.y, na.z);
                                    }
                                    if (uv) {
                                        keptUv.push(uv.getX(idx), uv.getY(idx));
                                    }
                                }
                            } else {
                                dropped++;
                            }
                        }

                        if (dropped > 0 && keptPos.length > 0) {
                            const cleanGeom = new GeomCtor();
                            cleanGeom.setAttribute('position', new AttrCtor(new Float32Array(keptPos), 3));
                            if (keptNorm.length > 0) {
                                cleanGeom.setAttribute('normal', new AttrCtor(new Float32Array(keptNorm), 3));
                            } else {
                                cleanGeom.computeVertexNormals();
                            }
                            if (keptUv.length > 0) {
                                cleanGeom.setAttribute('uv', new AttrCtor(new Float32Array(keptUv), 2));
                            }
                            wm.geometry = cleanGeom;
                        }
                    }
                }
            }

            const res = repivotARObject(wm, wm.parent, Vec3, GroupCtor);
            if (res) {
                res.pivot.updateMatrixWorld(true);
                const worldCenter = new Vec3(
                    (res.box.min.x + res.box.max.x) * 0.5,
                    (res.box.min.y + res.box.max.y) * 0.5,
                    (res.box.min.z + res.box.max.z) * 0.5
                );
                const worldRadius = Math.max(
                    (res.box.max.y - res.box.min.y) * 0.5,
                    (res.box.max.z - res.box.min.z) * 0.5,
                    (res.box.max.x - res.box.min.x) * 0.5
                );
                wheelEntries.push({
                    pivot: res.pivot,
                    worldCenter,
                    worldRadius,
                    invWorld: res.pivot.matrixWorld.clone().invert()
                });
                pivots.push({ pivot: res.pivot, axis: 'x', dir: 1 });
            }
        });

        // Pisahkan Velg (Part9_Mat) & Cakram/Gerigi roda (Part6_Mat) yang berada DI DALAM radius roda saja!
        // Gir depan kecil di mesin (yang di luar radius roda) dibiarkan tetap di poros mesin agar tidak melayang keluar!
        if (wheelEntries.length >= 2 && extraSpinMeshes.length > 0) {
            const v0 = new Vec3(), v1 = new Vec3(), v2 = new Vec3();
            const n0 = new Vec3();
            const cWorld = new Vec3();

            extraSpinMeshes.forEach((mesh) => {
                const geom = mesh.geometry;
                if (!geom || !geom.attributes || !geom.attributes.position) return;
                mesh.updateMatrixWorld(true);
                const pos = geom.attributes.position;
                const norm = geom.attributes.normal;
                const uv = geom.attributes.uv;
                const idx = geom.index;
                const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);

                const meshToPivots = wheelEntries.map((we) => we.invWorld.clone().multiply(mesh.matrixWorld));
                const buckets = wheelEntries.map(() => ({ pos: [], norm: [], uv: [], hasNorm: !!norm, hasUv: !!uv }));
                const stayIdx = [];

                for (let t = 0; t < triCount; t++) {
                    const i0 = idx ? idx.getX(t * 3) : t * 3;
                    const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
                    const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

                    v0.fromBufferAttribute(pos, i0).applyMatrix4(mesh.matrixWorld);
                    v1.fromBufferAttribute(pos, i1).applyMatrix4(mesh.matrixWorld);
                    v2.fromBufferAttribute(pos, i2).applyMatrix4(mesh.matrixWorld);
                    cWorld.set(
                        (v0.x + v1.x + v2.x) / 3,
                        (v0.y + v1.y + v2.y) / 3,
                        (v0.z + v1.z + v2.z) / 3
                    );

                    // Hanya masukkan ke pivot roda jika segitiga berada di dalam 88% radius roda tersebut!
                    let bestIdx = -1;
                    let bestDistSq = Infinity;
                    for (let wi = 0; wi < wheelEntries.length; wi++) {
                        const we = wheelEntries[wi];
                        const dx = cWorld.x - we.worldCenter.x;
                        const dy = cWorld.y - we.worldCenter.y;
                        const dz = cWorld.z - we.worldCenter.z;
                        const d2 = dx * dx + dy * dy + dz * dz;
                        const maxR = we.worldRadius * 0.88;
                        if (d2 <= maxR * maxR && d2 < bestDistSq) {
                            bestDistSq = d2;
                            bestIdx = wi;
                        }
                    }

                    if (bestIdx >= 0) {
                        const m2p = meshToPivots[bestIdx];
                        const b = buckets[bestIdx];
                        const inds = [i0, i1, i2];
                        for (let k = 0; k < 3; k++) {
                            v0.fromBufferAttribute(pos, inds[k]).applyMatrix4(m2p);
                            b.pos.push(v0.x, v0.y, v0.z);
                            if (norm) {
                                n0.fromBufferAttribute(norm, inds[k]).transformDirection(m2p);
                                b.norm.push(n0.x, n0.y, n0.z);
                            }
                            if (uv) {
                                b.uv.push(uv.getX(inds[k]), uv.getY(inds[k]));
                            }
                        }
                    } else {
                        stayIdx.push(i0, i1, i2);
                    }
                }

                let attachedAny = false;
                for (let wi = 0; wi < wheelEntries.length; wi++) {
                    const b = buckets[wi];
                    if (b.pos.length === 0) continue;
                    const g = new GeomCtor();
                    g.setAttribute('position', new AttrCtor(new Float32Array(b.pos), 3));
                    if (b.hasNorm && b.norm.length > 0) {
                        g.setAttribute('normal', new AttrCtor(new Float32Array(b.norm), 3));
                    } else {
                        g.computeVertexNormals();
                    }
                    if (b.hasUv && b.uv.length > 0) {
                        g.setAttribute('uv', new AttrCtor(new Float32Array(b.uv), 2));
                    }
                    const partMesh = new MeshCtor(g, mesh.material);
                    partMesh.castShadow = true;
                    partMesh.receiveShadow = true;
                    wheelEntries[wi].pivot.add(partMesh);
                    attachedAny = true;
                }
                if (attachedAny) {
                    if (stayIdx.length > 0) {
                        // Sisakan gir depan kecil tetap diam di posisi aslinya di dalam mesin
                        // (jangan di-repivot dengan buffer posisi lama agar tidak mengorbit keluar fairing)
                        geom.setIndex(stayIdx);
                    } else {
                        mesh.visible = false;
                        mesh.castShadow = false;
                        mesh.receiveShadow = false;
                    }
                }
            });
        }

        // Animasi Rantai Emas (Part5_Mat): UV membentang sepanjang sumbu U (-25..+32) -> scroll halus tanpa henti!
        const chainTextures = [];
        chainMeshes.forEach((cm) => {
            const mat = cm.material;
            if (!mat) return;
            [mat.map, mat.normalMap].forEach((tex) => {
                if (tex && !chainTextures.includes(tex)) {
                    tex.wrapS = 1000; // THREE.RepeatWrapping
                    tex.wrapT = 1000;
                    tex.needsUpdate = true;
                    chainTextures.push(tex);
                }
            });
        });
        if (chainTextures.length > 0) {
            pivots.push({ chainTextures, speedScale: 1.8 });
        }

        if (typeof onRenderHint === 'function') onRenderHint();
    } else {
        const fallbackWheels = [];
        root.traverse((c) => { if (c.userData && c.userData.isFallbackWheel) fallbackWheels.push(c); });
        if (fallbackWheels.length > 0) {
            fallbackWheels.forEach((fw) => pivots.push({ pivot: fw, axis: 'x', dir: 1 }));
        } else {
            const baked = extractBakedWheelsGeneric(root, Vec3, GroupCtor, MeshCtor, GeomCtor, AttrCtor);
            pivots.push(...baked);
        }
    }
    return pivots;
}
