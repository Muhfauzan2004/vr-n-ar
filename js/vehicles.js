// Data Kendaraan Terpadu (Digunakan oleh AR Scanner & Simulasi Sirkuit 3D)
const VEHICLES = {
    'redbull': {
        name: 'Red Bull Racing RB19',
        cat: 'Oracle Red Bull • Formula 1',
        color: '#0284c7',
        src: './assets/models/redbull_RB19.glb',
        sound: './assets/audio/redbull_sound.mp3',
        qr: './assets/qr/qr_redbull.png',
        tag: 'FORMULA 1',
        num: '#1',
        shortSpec: '1.000+ HP • 355 km/j',
        scale: 1.0,
        yOffset: 0.05,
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
        num: '#16',
        shortSpec: '1.000 HP • 350 km/j',
        scale: 1.0,
        yOffset: 0.05,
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
        num: '#44',
        shortSpec: '1.000+ HP • 352 km/j',
        scale: 1.0,
        yOffset: 0.05,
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
        num: '#14',
        shortSpec: '1.000 HP • 348 km/j',
        scale: 1.0,
        yOffset: 0.05,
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
        num: '#93',
        shortSpec: '250+ HP • 350+ km/j',
        scale: 1.1,
        yOffset: 0.08,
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

// Normalisasi Semua Alias Parameter & Teks Scan QR
function resolveModelKey(raw) {
    if (!raw) return null;
    const str = raw.toLowerCase().trim();
    if (str.includes('redbull') || str.includes('rb19')) return 'redbull';
    if (str.includes('ferrari') || str.includes('f1-75')) return 'ferrari';
    if (str.includes('mercedes') || str.includes('mercy') || str.includes('w15')) return 'mercedes';
    if (str.includes('astonmartin') || str.includes('aston') || str.includes('amr23')) return 'astonmartin';
    if (str.includes('ducati') || str.includes('desmo')) return 'ducati';
    return null;
}
