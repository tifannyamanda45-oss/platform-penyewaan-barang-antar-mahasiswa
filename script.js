/* ==========================================================================
   KampusRent v4 — P2P Rental Mahasiswa + Checklist & Foto Before–After Escrow
   Fitur: Verifikasi Email Kampus (.ac.id/.edu + OTP), Kalender Visual Anti-Bentrok,
   Komisi 5–10%, Escrow Hold, Boost Listing, Checklist & Foto Before–After,
   Klaim Kerusakan & Denda Otomatis (150%/hari), dan Rating Bintang Penyewa.
   ========================================================================== */

const STORAGE_KEY = "kampusrent_proof_v4";
const BOOST_FEE = 15000;
const LATE_MULTIPLIER = 1.5;
const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function svgDataUri(svgContent) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svgContent.trim())}`;
}

// Gambar Produk Bergaya Studio (Offline-Ready & Anti-Broken Link)
const STUDIO_IMAGES = {
  blazer: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380">
      <defs>
        <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e8ecf8"/>
          <stop offset="100%" stop-color="#d7def4"/>
        </linearGradient>
        <linearGradient id="suit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="55%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#020617"/>
        </linearGradient>
        <linearGradient id="lapel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#334155"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
      </defs>
      <rect width="600" height="380" fill="url(#bg1)"/>
      <circle cx="480" cy="70" r="140" fill="#ffffff" opacity="0.45"/>
      <ellipse cx="300" cy="346" rx="145" ry="18" fill="#0f172a" opacity="0.14"/>
      <path d="M300 42 C300 28 318 28 318 42 C318 52 300 54 300 66" fill="none" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
      <path d="M210 102 L300 66 L390 102" fill="none" stroke="#92400e" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M205 102 L262 84 L300 176 L338 84 L395 102 L438 292 L386 302 L368 188 L368 332 L232 332 L232 188 L214 302 L162 292 Z" fill="url(#suit)"/>
      <polygon points="268,86 332,86 300,194" fill="#f8fafc"/>
      <polygon points="293,106 307,106 312,164 300,192 288,164" fill="#312e81"/>
      <polygon points="292,90 308,90 304,108 296,108" fill="#4338ca"/>
      <polygon points="262,84 242,148 262,158 248,176 300,204 268,94" fill="url(#lapel)"/>
      <polygon points="338,84 358,148 338,158 352,176 300,204 332,94" fill="url(#lapel)"/>
      <polygon points="326,154 350,150 347,160 326,162" fill="#e0e7ff"/>
      <rect x="322" y="158" width="32" height="4" rx="2" fill="#475569"/>
      <rect x="248" y="258" width="40" height="5" rx="2.5" fill="#334155"/>
      <rect x="312" y="258" width="40" height="5" rx="2.5" fill="#334155"/>
      <circle cx="300" cy="226" r="5.5" fill="#475569"/>
      <circle cx="300" cy="256" r="5.5" fill="#475569"/>
    </svg>
  `),
  camera: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380">
      <defs>
        <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e0f2fe"/>
          <stop offset="100%" stop-color="#e0e7ff"/>
        </linearGradient>
        <linearGradient id="camBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#334155"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <radialGradient id="glass" cx="38%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#818cf8"/>
          <stop offset="35%" stop-color="#1e1b4b"/>
          <stop offset="75%" stop-color="#020617"/>
          <stop offset="100%" stop-color="#312e81"/>
        </radialGradient>
      </defs>
      <rect width="600" height="380" fill="url(#bg2)"/>
      <circle cx="130" cy="80" r="130" fill="#ffffff" opacity="0.5"/>
      <ellipse cx="300" cy="316" rx="165" ry="20" fill="#0f172a" opacity="0.16"/>
      <rect x="192" y="102" width="44" height="18" rx="4" fill="#475569"/>
      <rect x="366" y="96" width="38" height="24" rx="5" fill="#64748b"/>
      <rect x="412" y="104" width="26" height="16" rx="4" fill="#94a3b8"/>
      <rect x="242" y="92" width="110" height="30" rx="8" fill="#1e293b"/>
      <rect x="148" y="116" width="304" height="186" rx="22" fill="url(#camBody)"/>
      <path d="M148 136 Q148 116 172 116 L204 116 L204 302 L172 302 Q148 302 148 282 Z" fill="#020617" opacity="0.65"/>
      <rect x="166" y="138" width="22" height="8" rx="4" fill="#f59e0b"/>
      <circle cx="424" cy="146" r="7" fill="#e2e8f0"/>
      <text x="168" y="170" font-family="sans-serif" font-size="13" font-weight="700" fill="#cbd5e1" letter-spacing="2">ALPHA</text>
      <circle cx="318" cy="212" r="82" fill="#475569"/>
      <circle cx="318" cy="212" r="74" fill="#0f172a"/>
      <circle cx="318" cy="212" r="64" fill="#1e293b" stroke="#64748b" stroke-width="2" stroke-dasharray="6 4"/>
      <circle cx="318" cy="212" r="52" fill="#020617"/>
      <circle cx="318" cy="212" r="42" fill="url(#glass)"/>
      <ellipse cx="302" cy="196" rx="14" ry="8" transform="rotate(-32 302 196)" fill="#ffffff" opacity="0.45"/>
      <circle cx="334" cy="228" r="6" fill="#38bdf8" opacity="0.5"/>
    </svg>
  `),
  tripod: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380">
      <defs>
        <linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f1f5f9"/>
          <stop offset="100%" stop-color="#e2e8f0"/>
        </linearGradient>
      </defs>
      <rect width="600" height="380" fill="url(#bg3)"/>
      <circle cx="460" cy="95" r="130" fill="#ffffff" opacity="0.55"/>
      <ellipse cx="300" cy="342" rx="150" ry="14" fill="#0f172a" opacity="0.14"/>
      <rect x="266" y="42" width="68" height="44" rx="8" fill="#0f172a"/>
      <rect x="274" y="50" width="52" height="28" rx="4" fill="#38bdf8" opacity="0.35"/>
      <rect x="284" y="86" width="32" height="26" rx="5" fill="#334155"/>
      <line x1="316" y1="98" x2="368" y2="86" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>
      <rect x="274" y="114" width="52" height="24" rx="7" fill="#0f172a"/>
      <rect x="292" y="138" width="16" height="104" rx="4" fill="#475569"/>
      <line x1="286" y1="136" x2="178" y2="338" stroke="#0f172a" stroke-width="14" stroke-linecap="round"/>
      <line x1="314" y1="136" x2="422" y2="338" stroke="#0f172a" stroke-width="14" stroke-linecap="round"/>
      <line x1="300" y1="138" x2="300" y2="342" stroke="#334155" stroke-width="12" stroke-linecap="round"/>
      <rect x="220" y="220" width="24" height="12" rx="3" transform="rotate(-62 232 226)" fill="#4f46e5"/>
      <rect x="356" y="220" width="24" height="12" rx="3" transform="rotate(62 368 226)" fill="#4f46e5"/>
      <rect x="290" y="232" width="20" height="10" rx="3" fill="#4f46e5"/>
      <line x1="242" y1="224" x2="300" y2="206" stroke="#64748b" stroke-width="6"/>
      <line x1="358" y1="224" x2="300" y2="206" stroke="#64748b" stroke-width="6"/>
    </svg>
  `),
  calc: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380">
      <defs>
        <linearGradient id="bg4" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ede9fe"/>
          <stop offset="100%" stop-color="#e0e7ff"/>
        </linearGradient>
        <linearGradient id="calcBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="600" height="380" fill="url(#bg4)"/>
      <circle cx="140" cy="300" r="120" fill="#ffffff" opacity="0.45"/>
      <ellipse cx="300" cy="348" rx="115" ry="15" fill="#0f172a" opacity="0.16"/>
      <rect x="205" y="34" width="190" height="308" rx="20" fill="url(#calcBody)"/>
      <rect x="213" y="42" width="174" height="292" rx="14" fill="none" stroke="#475569" stroke-width="1.5"/>
      <text x="226" y="64" font-family="sans-serif" font-size="13" font-weight="800" fill="#f8fafc" letter-spacing="1.5">CASIO</text>
      <rect x="316" y="51" width="56" height="16" rx="3" fill="#451a03" stroke="#78350f"/>
      <rect x="224" y="76" width="152" height="58" rx="7" fill="#cbd5e1"/>
      <text x="234" y="102" font-family="monospace" font-size="14" font-weight="700" fill="#0f172a">∫(2x+1)dx</text>
      <text x="322" y="124" font-family="monospace" font-size="16" font-weight="800" fill="#0f172a">= 12.5</text>
      <ellipse cx="300" cy="166" rx="26" ry="18" fill="#94a3b8"/>
      <ellipse cx="300" cy="166" rx="14" ry="9" fill="#cbd5e1"/>
      <circle cx="238" cy="158" r="9" fill="#f59e0b"/>
      <circle cx="262" cy="158" r="9" fill="#e11d48"/>
      <circle cx="338" cy="158" r="9" fill="#475569"/>
      <circle cx="362" cy="158" r="9" fill="#475569"/>
      <g fill="#334155">
        <rect x="224" y="196" width="24" height="16" rx="4"/>
        <rect x="256" y="196" width="24" height="16" rx="4"/>
        <rect x="288" y="196" width="24" height="16" rx="4"/>
        <rect x="320" y="196" width="24" height="16" rx="4"/>
        <rect x="352" y="196" width="24" height="16" rx="4"/>
      </g>
      <g fill="#f8fafc">
        <rect x="224" y="224" width="26" height="22" rx="5"/>
        <rect x="257" y="224" width="26" height="22" rx="5"/>
        <rect x="290" y="224" width="26" height="22" rx="5"/>
        <rect x="224" y="254" width="26" height="22" rx="5"/>
        <rect x="257" y="254" width="26" height="22" rx="5"/>
        <rect x="290" y="254" width="26" height="22" rx="5"/>
        <rect x="224" y="284" width="26" height="22" rx="5"/>
        <rect x="257" y="284" width="26" height="22" rx="5"/>
        <rect x="290" y="284" width="26" height="22" rx="5"/>
      </g>
      <g fill="#4f46e5">
        <rect x="324" y="224" width="23" height="22" rx="5"/>
        <rect x="353" y="224" width="23" height="22" rx="5"/>
        <rect x="324" y="254" width="23" height="22" rx="5"/>
        <rect x="353" y="254" width="23" height="22" rx="5"/>
        <rect x="324" y="284" width="52" height="22" rx="5" fill="#f59e0b"/>
      </g>
    </svg>
  `),
  costume: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380">
      <defs>
        <linearGradient id="bg5" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef3c7"/>
          <stop offset="100%" stop-color="#fce7f3"/>
        </linearGradient>
        <linearGradient id="batik" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#431407"/>
          <stop offset="50%" stop-color="#7c2d12"/>
          <stop offset="100%" stop-color="#1e1b4b"/>
        </linearGradient>
        <pattern id="motif" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="13" cy="13" r="6" fill="none" stroke="#f59e0b" stroke-width="1.6" opacity="0.72"/>
          <path d="M13 3 L16 13 L13 23 L10 13 Z" fill="#fbbf24" opacity="0.45"/>
        </pattern>
      </defs>
      <rect width="600" height="380" fill="url(#bg5)"/>
      <circle cx="470" cy="80" r="130" fill="#ffffff" opacity="0.45"/>
      <ellipse cx="300" cy="346" rx="135" ry="16" fill="#431407" opacity="0.14"/>
      <path d="M300 44 C300 30 318 30 318 44 C318 54 300 56 300 68" fill="none" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
      <path d="M212 104 L300 68 L388 104" fill="none" stroke="#b45309" stroke-width="9" stroke-linecap="round"/>
      <path d="M208 104 L268 86 L300 112 L332 86 L392 104 L436 286 L386 296 L368 184 L368 330 L232 330 L232 184 L214 296 L164 286 Z" fill="url(#batik)"/>
      <path d="M208 104 L268 86 L300 112 L332 86 L392 104 L436 286 L386 296 L368 184 L368 330 L232 330 L232 184 L214 296 L164 286 Z" fill="url(#motif)"/>
      <rect x="292" y="106" width="16" height="224" fill="#1e1b4b" opacity="0.9"/>
      <path d="M268 86 L300 116 L332 86 L318 78 L300 96 L282 78 Z" fill="#f59e0b"/>
      <circle cx="300" cy="144" r="3.5" fill="#fde68a"/>
      <circle cx="300" cy="182" r="3.5" fill="#fde68a"/>
      <circle cx="300" cy="220" r="3.5" fill="#fde68a"/>
      <circle cx="300" cy="258" r="3.5" fill="#fde68a"/>
    </svg>
  `),
  projector: svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380">
      <defs>
        <linearGradient id="bg6" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e0e7ff"/>
          <stop offset="100%" stop-color="#dbeafe"/>
        </linearGradient>
        <linearGradient id="beam" x1="0" y1="0.5" x2="1" y2="0.5">
          <stop offset="0%" stop-color="#6366f1" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="projBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#e2e8f0"/>
        </linearGradient>
      </defs>
      <rect width="600" height="380" fill="url(#bg6)"/>
      <polygon points="396,196 595,112 595,280" fill="url(#beam)"/>
      <ellipse cx="290" cy="292" rx="170" ry="20" fill="#0f172a" opacity="0.16"/>
      <rect x="166" y="266" width="28" height="14" rx="5" fill="#334155"/>
      <rect x="386" y="266" width="28" height="14" rx="5" fill="#334155"/>
      <rect x="132" y="138" width="316" height="132" rx="24" fill="url(#projBody)" stroke="#cbd5e1" stroke-width="2"/>
      <rect x="132" y="156" width="316" height="82" fill="#0f172a"/>
      <g stroke="#334155" stroke-width="5" stroke-linecap="round">
        <line x1="164" y1="174" x2="164" y2="220"/>
        <line x1="180" y1="174" x2="180" y2="220"/>
        <line x1="196" y1="174" x2="196" y2="220"/>
        <line x1="212" y1="174" x2="212" y2="220"/>
        <line x1="228" y1="174" x2="228" y2="220"/>
      </g>
      <circle cx="268" cy="197" r="6" fill="#38bdf8"/>
      <text x="284" y="202" font-family="sans-serif" font-size="12" font-weight="700" fill="#94a3b8" letter-spacing="1.5">FULL HD</text>
      <circle cx="384" cy="197" r="36" fill="#334155" stroke="#64748b" stroke-width="3"/>
      <circle cx="384" cy="197" r="24" fill="#1e1b4b"/>
      <circle cx="384" cy="197" r="15" fill="#4f46e5"/>
      <circle cx="378" cy="191" r="5" fill="#ffffff" opacity="0.65"/>
      <circle cx="210" cy="146" r="4" fill="#64748b"/>
      <circle cx="228" cy="146" r="4" fill="#64748b"/>
      <circle cx="246" cy="146" r="4" fill="#4f46e5"/>
    </svg>
  `),
};

function defaultImageByCategory(cat) {
  if (cat === "Akademik") return STUDIO_IMAGES.blazer;
  if (cat === "Elektronik") return STUDIO_IMAGES.camera;
  return STUDIO_IMAGES.costume;
}

function defaultChecklistByCategory(cat) {
  if (cat === "Akademik") {
    return ["Kondisi bersih & bebas noda", "Tidak ada bagian rusak/robek", "Kelengkapan sesuai deskripsi"];
  }
  if (cat === "Elektronik") {
    return ["Bodi & layar/lensa bebas baret", "Aksesoris & kabel/charger lengkap", "Dites menyala & berfungsi normal"];
  }
  return ["Kain bersih & wangi", "Kancing/resleting berfungsi baik", "Set kelengkapan utuh"];
}

// Kompresi Foto Upload
function compressUploadedImage(file, maxWidth = 680, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Helper Tanggal & Format
function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDays(offset) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return toISODate(d);
}

function nowTimestamp() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()} • ${hh}:${min} WIB`;
}

function parseLocal(iso) {
  return new Date(`${iso}T00:00:00`);
}

function daysBetween(startIso, endIso) {
  return Math.round((parseLocal(endIso) - parseLocal(startIso)) / 86400000);
}

function rupiah(num) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// State Awal dengan Checklist Spesifik Setiap Barang
function buildInitialState() {
  return {
    user: {
      isVerified: false,
      name: "",
      email: "",
      renterRatings: [5, 4.8],
    },
    boostRevenue: BOOST_FEE * 2,
    items: [
      {
        id: "itm-1",
        name: "Blazer Sidang Slimfit Obsidian (M/L)",
        category: "Akademik",
        image: STUDIO_IMAGES.blazer,
        pricePerDay: 35000,
        deposit: 50000,
        owner: "nadia@binus.ac.id",
        desc: "Potongan rapi, baru di-steam & laundry wangi. Ideal untuk sidang skripsi, sempro, dan pitching lomba.",
        checklist: ["Kain bersih tanpa noda/robek", "Semua kancing utuh", "Termasuk hanger & cover jas"],
        isBoosted: true,
        bookedRanges: [{ start: addDays(2), end: addDays(3) }],
      },
      {
        id: "itm-2",
        name: "Kamera Mirrorless Sony A6000 + Kit Lens",
        category: "Elektronik",
        image: STUDIO_IMAGES.camera,
        pricePerDay: 120000,
        deposit: 200000,
        owner: "dimas@ui.ac.id",
        desc: "Termasuk 2 baterai, charger, SD card 64GB, dan tas kamera. Siap untuk dokumentasi kepanitiaan.",
        checklist: ["Bodi & kaca lensa bebas baret", "2 baterai + charger + SD card 64GB lengkap", "Shutter & fokus berfungsi normal"],
        isBoosted: true,
        bookedRanges: [{ start: addDays(4), end: addDays(6) }],
      },
      {
        id: "itm-3",
        name: "Tripod Aluminium 170cm + Phone Holder",
        category: "Elektronik",
        image: STUDIO_IMAGES.tripod,
        pricePerDay: 25000,
        deposit: 40000,
        owner: "bagas@itb.ac.id",
        desc: "Stabil untuk kamera mirrorless maupun smartphone. Cocok buat tugas video presentasi atau live UKM.",
        checklist: ["3 kaki & pengunci flip kokoh", "Holder HP + sekrup mount ada", "Tas sarung tripod lengkap"],
        isBoosted: false,
        bookedRanges: [],
      },
      {
        id: "itm-4",
        name: "Kalkulator Scientific Casio FX-991EX",
        category: "Akademik",
        image: STUDIO_IMAGES.calc,
        pricePerDay: 15000,
        deposit: 30000,
        owner: "clara@ugm.ac.id",
        desc: "Mendukung matriks, integral, dan distribusi statistik. Penyelamat saat UTS/UAS tanpa beli baru.",
        checklist: ["Layar LCD tajam & bebas dead pixel", "Semua tombol empuk & responsif", "Tutup hardcase geser lengkap"],
        isBoosted: false,
        bookedRanges: [{ start: addDays(1), end: addDays(1) }],
      },
      {
        id: "itm-5",
        name: "Set Kostum Acara & Batik Formal Panitia",
        category: "Event",
        image: STUDIO_IMAGES.costume,
        pricePerDay: 40000,
        deposit: 60000,
        owner: "farah@unair.ac.id",
        desc: "Siap pakai untuk MC, panitia seminar nasional, atau malam inaugurasi. Bersih dan wangi.",
        checklist: ["Bebas noda makanan/tinta", "Jahitan & kancing rapi", "Sudah disetrika & wangi"],
        isBoosted: false,
        bookedRanges: [],
      },
      {
        id: "itm-6",
        name: "Proyektor Mini Portable Full HD + HDMI",
        category: "Elektronik",
        image: STUDIO_IMAGES.projector,
        pricePerDay: 85000,
        deposit: 150000,
        owner: "kevin@its.ac.id",
        desc: "Tajam di ruang kelas atau kamar kos, support HDMI & Type-C. Praktis buat latihan presentasi kelompok.",
        checklist: ["Lensa bersih & cahaya terang normal", "Kabel power, HDMI, & remote lengkap", "Tas pelindung proyektor ada"],
        isBoosted: false,
        bookedRanges: [],
      },
    ],
    transactions: [],
  };
}

let state = loadState();
let selectedCategory = "all";
let activeItemId = null;
let swapPhotoItemId = null;
let uploadedFormPhoto = "";
let generatedOtp = null;
let calendarClickStep = 0;

// Draft sementara per transaksi (agar checkbox & foto Before/After tidak hilang)
const txDrafts = {};
const tempRatings = {};
let activeProofUpload = null; // { txId, phase: "before" | "after" }

function getDraft(tx) {
  if (!txDrafts[tx.id]) {
    const len = (tx.checklist || []).length;
    txDrafts[tx.id] = {
      beforeChecks: Array(len).fill(false),
      beforePhoto: "",
      beforeNote: "",
      afterChecks: Array(len).fill(false),
      afterPhoto: "",
      returnDate: tx.endDate,
      conditionStatus: "AMAN", // "AMAN" | "RUSAK"
      damageFee: 0,
      damageNote: "",
    };
  }
  return txDrafts[tx.id];
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : buildInitialState();
  } catch {
    return buildInitialState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    toast("Penyimpanan browser penuh. Gunakan foto berukuran lebih kecil.");
  }
}

// Logika Bisnis & Settlement (Denda Telat + Klaim Kerusakan)
function getCommissionRate(days) {
  return days >= 3 ? 0.05 : 0.1;
}

function getConflictRange(bookedRanges, startIso, endIso) {
  return bookedRanges.find((r) => startIso <= r.end && endIso >= r.start);
}

function isDateBooked(bookedRanges, iso) {
  return bookedRanges.some((r) => iso >= r.start && iso <= r.end);
}

function computeSettlement(tx, actualReturnIso, damageFee = 0) {
  const safeDamage = Math.max(0, Number(damageFee) || 0);
  const lateDays = Math.max(0, daysBetween(tx.endDate, actualReturnIso));
  const finePerDay = Math.round(tx.pricePerDay * LATE_MULTIPLIER);
  const totalFine = lateDays * finePerDay;
  const totalDeduction = totalFine + safeDamage;
  const depositRefund = Math.max(0, tx.deposit - totalDeduction);
  const extraDebt = Math.max(0, totalDeduction - tx.deposit);
  const ownerPayout = tx.subtotal + totalDeduction;

  return {
    lateDays,
    finePerDay,
    totalFine,
    damageFee: safeDamage,
    totalDeduction,
    depositRefund,
    extraDebt,
    ownerPayout,
  };
}

function averageRating() {
  const list = state.user.renterRatings;
  if (!list || !list.length) return "Belum ada";
  return (list.reduce((a, b) => a + b, 0) / list.length).toFixed(1);
}

function toast(msg) {
  const stack = document.getElementById("toastContainer");
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = msg;
  stack.appendChild(node);
  setTimeout(() => node.remove(), 3500);
}

// Render Header
function renderHeader() {
  const chip = document.getElementById("userStatusBadge");
  const text = document.getElementById("userStatusText");
  const btn = document.getElementById("btnOpenVerify");
  const txBadge = document.getElementById("txCountBadge");

  if (state.user.isVerified) {
    chip.className = "account-chip verified";
    text.textContent = `${state.user.email} • ★ ${averageRating()}`;
    btn.textContent = "Terverifikasi";
    btn.disabled = true;
  } else {
    chip.className = "account-chip unverified";
    text.textContent = "Belum Verifikasi";
    btn.textContent = "Verifikasi .ac.id";
    btn.disabled = false;
  }

  const activeCount = state.transactions.filter((t) => t.status !== "COMPLETED").length;
  if (activeCount > 0) {
    txBadge.textContent = activeCount;
    txBadge.classList.remove("hidden");
  } else {
    txBadge.classList.add("hidden");
  }
}

// Render Katalog
function renderCatalog() {
  const grid = document.getElementById("catalogGrid");
  const q = document.getElementById("searchInput").value.trim().toLowerCase();

  const items = state.items
    .filter((item) => {
      const catOk = selectedCategory === "all" || item.category === selectedCategory;
      const textOk =
        item.name.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.owner.toLowerCase().includes(q);
      return catOk && textOk;
    })
    .sort((a, b) => Number(b.isBoosted) - Number(a.isBoosted));

  if (!items.length) {
    grid.innerHTML = `<div class="empty-box">Tidak ada barang yang cocok dengan pencarianmu.</div>`;
    return;
  }

  grid.innerHTML = items
    .map((item) => {
      const imgSrc = item.image || defaultImageByCategory(item.category);
      const initial = item.owner.charAt(0).toUpperCase();
      const availLabel =
        item.bookedRanges.length > 0
          ? `${item.bookedRanges.length} jadwal terisi`
          : "Tersedia penuh";

      return `
        <article class="item-card ${item.isBoosted ? "boosted" : ""}">
          <div class="item-media">
            <img class="item-photo" src="${imgSrc}" alt="${escapeHtml(item.name)}" loading="lazy" />
            <div class="media-gradient"></div>
            <div class="media-top">
              <span class="cover-pill">${escapeHtml(item.category)}</span>
              ${item.isBoosted ? `<span class="boost-badge">★ UNGGULAN</span>` : ""}
            </div>
            <div class="media-bottom">
              <span class="avail-tag">${availLabel}</span>
              <button type="button" class="btn-swap-photo" data-id="${item.id}" title="Upload foto asli dari perangkatmu">
                Ganti Foto
              </button>
            </div>
          </div>

          <div class="item-body">
            <div>
              <h3 class="item-title">${escapeHtml(item.name)}</h3>
              <p class="item-desc">${escapeHtml(item.desc)}</p>
              <div class="owner-line">
                <span class="owner-avatar">${escapeHtml(initial)}</span>
                <span>${escapeHtml(item.owner)}</span>
              </div>
            </div>

            <div class="item-footer">
              <div class="price-cluster">
                <span class="price-now">${rupiah(item.pricePerDay)} <small>/hari</small></span>
                <span class="deposit-chip">Deposit ${rupiah(item.deposit)}</span>
              </div>
              <div class="card-btn-row">
                <button class="btn btn-primary btn-open-rent" data-id="${item.id}">
                  Cek Kalender &amp; Sewa
                </button>
                ${
                  !item.isBoosted
                    ? `<button class="btn btn-gold btn-sm btn-boost-now" data-id="${item.id}" title="Boost ke posisi teratas (+Rp15.000)">Boost</button>`
                    : ""
                }
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

// Helper teks live preview denda + klaim kerusakan
function buildSettlementPreviewHtml(calc) {
  const hasDeduction = calc.totalDeduction > 0;
  return `
    ${
      calc.lateDays > 0
        ? `<strong>Terlambat ${calc.lateDays} hari</strong> — Denda (${rupiah(calc.finePerDay)}/hari): <strong>${rupiah(calc.totalFine)}</strong>`
        : `Pengembalian tepat waktu (0 hari telat)`
    }
    ${calc.damageFee > 0 ? ` • <strong>Klaim Kerusakan: ${rupiah(calc.damageFee)}</strong>` : ""}
    <br />
    Dana Cair ke Pemilik: <strong>${rupiah(calc.ownerPayout)}</strong> •
    Deposit Kembali ke Penyewa: <strong>${rupiah(calc.depositRefund)}</strong>
    ${calc.extraDebt > 0 ? ` • <strong>Tagihan Tambahan Penyewa: ${rupiah(calc.extraDebt)}</strong>` : ""}
    ${!hasDeduction ? " (Potongan Rp0)" : ""}
  `;
}

// Render Dashboard Transaksi + Checklist & Foto Before-After
function renderTransactions() {
  const list = document.getElementById("transactionList");
  const held = state.transactions
    .filter((t) => t.status !== "COMPLETED")
    .reduce((sum, t) => sum + t.totalEscrow, 0);
  const commissionSum = state.transactions.reduce((sum, t) => sum + t.commission, 0);

  document.getElementById("statEscrowHeld").textContent = rupiah(held);
  document.getElementById("statPlatformRevenue").textContent = rupiah(
    commissionSum + state.boostRevenue
  );
  document.getElementById("statRenterRating").textContent = `★ ${averageRating()} / 5.0`;

  if (!state.transactions.length) {
    list.innerHTML = `
      <div class="empty-box">
        Belum ada transaksi aktif. Pilih barang di tab <strong>Jelajah</strong> untuk mencoba kalender anti-bentrok, Escrow Hold, <strong>Checklist &amp; Foto Before–After</strong>, denda otomatis, dan rating penyewa.
      </div>
    `;
    return;
  }

  const badgeText = {
    ESCROW_HELD: "Tahap 1: Menunggu Bukti Before",
    IN_USE: "Tahap 2: Sedang Disewa",
    COMPLETED: "Selesai & Bukti Escrow Sah",
  };

  list.innerHTML = state.transactions
    .slice()
    .reverse()
    .map((tx) => {
      const s1 = tx.status === "ESCROW_HELD" ? "current" : "done";
      const s2 = tx.status === "IN_USE" ? "current" : tx.status === "COMPLETED" ? "done" : "";
      const s3 = tx.status === "COMPLETED" ? "done" : "";
      const thumbSrc = tx.itemImage || STUDIO_IMAGES.blazer;
      const checklist = tx.checklist || defaultChecklistByCategory("Akademik");
      const draft = getDraft(tx);

      let bodyAction = "";

      // TAHAP 1: SERAH TERIMA (CHECKLIST + FOTO BEFORE)
      if (tx.status === "ESCROW_HELD") {
        const checkedCount = draft.beforeChecks.filter(Boolean).length;
        const allChecked = checkedCount === checklist.length;
        const readyBefore = allChecked && Boolean(draft.beforePhoto);

        bodyAction = `
          <div class="proof-panel">
            <div class="proof-head">
              <h4>Serah Terima Barang — Checklist &amp; Foto BEFORE</h4>
              <span class="proof-chip">${checkedCount}/${checklist.length} dicek • ${draft.beforePhoto ? "Foto Siap" : "Wajib Foto"}</span>
            </div>

            <div class="checklist-box">
              ${checklist
                .map(
                  (label, idx) => `
                  <label class="check-row ${draft.beforeChecks[idx] ? "checked" : ""}">
                    <input type="checkbox" class="chk-proof" data-tx="${tx.id}" data-phase="before" data-idx="${idx}" ${draft.beforeChecks[idx] ? "checked" : ""} />
                    <span>${escapeHtml(label)}</span>
                  </label>
                `
                )
                .join("")}
            </div>

            <div class="proof-upload-row">
              ${
                draft.beforePhoto
                  ? `<img class="proof-thumb-preview" src="${draft.beforePhoto}" alt="Foto Before" />`
                  : `<div class="proof-thumb-empty">Belum ada Foto Before</div>`
              }
              <div class="proof-upload-actions">
                <div class="proof-btn-group">
                  <button type="button" class="btn btn-dark btn-sm btn-upload-proof" data-tx="${tx.id}" data-phase="before">
                    Upload Foto Before
                  </button>
                  <button type="button" class="btn btn-ghost btn-sm btn-demo-proof" data-tx="${tx.id}" data-phase="before">
                    Pakai Foto Demo
                  </button>
                </div>
                <small>Foto kondisi awal dikunci bersama timestamp sebagai pembanding saat barang kembali.</small>
              </div>
            </div>

            <div class="field">
              <label>Catatan Kondisi Awal (Opsional)</label>
              <input
                type="text"
                class="field-input input-before-note"
                data-tx="${tx.id}"
                value="${escapeHtml(draft.beforeNote)}"
                placeholder="Contoh: Semua mulus, baterai penuh 100%, serah terima di Lobi Utama"
              />
            </div>

            <button class="btn btn-primary btn-handover" data-tx="${tx.id}" ${readyBefore ? "" : "disabled"}>
              Simpan Bukti Before &amp; Mulai Masa Sewa
            </button>
          </div>
        `;
      }

      // TAHAP 2: PENGEMBALIAN (BANDINGKAN BEFORE vs UPLOAD AFTER + DENDA + KLAIM KERUSAKAN)
      else if (tx.status === "IN_USE") {
        const calc = computeSettlement(
          tx,
          draft.returnDate,
          draft.conditionStatus === "RUSAK" ? draft.damageFee : 0
        );
        const afterCheckedCount = draft.afterChecks.filter(Boolean).length;
        const readyAfter = Boolean(draft.afterPhoto);

        bodyAction = `
          <div class="proof-panel">
            <div class="proof-head">
              <h4>Pengembalian &amp; Verifikasi AFTER vs. BEFORE</h4>
              <span class="proof-chip ${draft.conditionStatus === "RUSAK" ? "chip-warn" : ""}">
                ${draft.conditionStatus === "RUSAK" ? "Mode Klaim Kerusakan" : "Cek Kelengkapan & Kondisi"}
              </span>
            </div>

            <!-- Perbandingan Langsung Foto Before (Terkunci) vs Upload Foto After -->
            <div class="compare-grid">
              <div class="compare-card">
                <div class="compare-img-wrap">
                  <img src="${tx.beforeProof.photo}" alt="Bukti Before" />
                  <span class="compare-tag tag-before">BEFORE (Terkunci)</span>
                </div>
                <div class="compare-meta">
                  <strong>Serah Terima: ${tx.beforeProof.timestamp}</strong>
                  <span>Catatan: ${escapeHtml(tx.beforeProof.note || "Semua checklist terpenuhi tanpa catatan khusus.")}</span>
                </div>
              </div>

              <div class="compare-card">
                <div class="compare-img-wrap">
                  ${
                    draft.afterPhoto
                      ? `<img src="${draft.afterPhoto}" alt="Bukti After" /><span class="compare-tag ${draft.conditionStatus === "RUSAK" ? "tag-issue" : "tag-after"}">AFTER (Terunggah)</span>`
                      : `<div style="height:100%;display:grid;place-items:center;color:#64748b;font-size:0.82rem;font-weight:600;padding:12px;text-align:center;">Upload Foto After di bawah untuk dibandingkan dengan Before</div>`
                  }
                </div>
                <div class="compare-meta">
                  <div class="proof-btn-group">
                    <button type="button" class="btn btn-dark btn-sm btn-upload-proof" data-tx="${tx.id}" data-phase="after">
                      ${draft.afterPhoto ? "Ganti Foto After" : "Upload Foto After"}
                    </button>
                    <button type="button" class="btn btn-ghost btn-sm btn-demo-proof" data-tx="${tx.id}" data-phase="after">
                      Pakai Foto Demo
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Checklist Ulang Pengembalian -->
            <div>
              <strong style="font-size:0.82rem;display:block;margin-bottom:8px;">
                Checklist Kondisi Saat Kembali (${afterCheckedCount}/${checklist.length} utuh):
              </strong>
              <div class="checklist-box">
                ${checklist
                  .map(
                    (label, idx) => `
                    <label class="check-row ${draft.afterChecks[idx] ? "checked" : ""}">
                      <input type="checkbox" class="chk-proof" data-tx="${tx.id}" data-phase="after" data-idx="${idx}" ${draft.afterChecks[idx] ? "checked" : ""} />
                      <span>${escapeHtml(label)}</span>
                    </label>
                  `
                  )
                  .join("")}
              </div>
            </div>

            <!-- Pilihan Kondisi Akhir (Aman vs Klaim Kerusakan) -->
            <div class="condition-grid">
              <label class="cond-option ${draft.conditionStatus === "AMAN" ? "active-ok" : ""}">
                <input type="radio" name="cond-${tx.id}" class="radio-cond" data-tx="${tx.id}" value="AMAN" ${draft.conditionStatus === "AMAN" ? "checked" : ""} />
                <span>Aman &amp; Sesuai Bukti Before</span>
              </label>
              <label class="cond-option ${draft.conditionStatus === "RUSAK" ? "active-issue" : ""}">
                <input type="radio" name="cond-${tx.id}" class="radio-cond" data-tx="${tx.id}" value="RUSAK" ${draft.conditionStatus === "RUSAK" ? "checked" : ""} />
                <span>Ada Kerusakan / Kekurangan</span>
              </label>
            </div>

            ${
              draft.conditionStatus === "RUSAK"
                ? `<div class="damage-claim-box">
                     <div class="field">
                       <label>Potongan Ganti Rugi (Rp)</label>
                       <input type="number" class="field-input input-damage-fee" data-tx="${tx.id}" min="0" step="5000" value="${draft.damageFee}" placeholder="25000" />
                     </div>
                     <div class="field">
                       <label>Deskripsi Kerusakan (Berdasarkan Bukti After)</label>
                       <input type="text" class="field-input input-damage-note" data-tx="${tx.id}" value="${escapeHtml(draft.damageNote)}" placeholder="Contoh: Noda tinta di lengan / tutup lensa hilang" />
                     </div>
                   </div>`
                : ""
            }

            <!-- Tanggal Kembali Aktual + Live Settlement -->
            <div class="return-row">
              <div class="field" style="flex: 1 1 240px;">
                <label>Tanggal Pengembalian Aktual (majukan tanggal untuk tes denda)</label>
                <input
                  type="date"
                  class="field-input input-return-date"
                  data-tx="${tx.id}"
                  min="${tx.startDate}"
                  value="${draft.returnDate}"
                />
              </div>
              <button class="btn btn-primary btn-finalize" data-tx="${tx.id}" ${readyAfter ? "" : "disabled"}>
                Verifikasi After &amp; Cairkan Escrow
              </button>
            </div>

            <div class="fine-preview ${calc.totalDeduction > 0 ? "is-late" : ""}" id="preview-${tx.id}">
              ${buildSettlementPreviewHtml(calc)}
            </div>
          </div>
        `;
      }

      // TAHAP 3: SELESAI (ARSIP PERBANDINGAN BEFORE VS AFTER + RATING PENYEWA)
      else {
        const chosenScore = tempRatings[tx.id] || 5;
        const hasIssue = tx.afterProof && tx.afterProof.conditionStatus === "RUSAK";

        bodyAction = `
          <div class="proof-panel">
            <div class="proof-head">
              <h4>Arsip Bukti Kondisi Before vs. After (Escrow Verified)</h4>
              <span class="proof-chip ${hasIssue ? "chip-warn" : ""}">
                ${hasIssue ? "Selesai dengan Klaim Kerusakan" : "Kondisi Aman & Sesuai"}
              </span>
            </div>

            <div class="compare-grid">
              <div class="compare-card">
                <div class="compare-img-wrap">
                  <img src="${tx.beforeProof.photo}" alt="Foto Before" />
                  <span class="compare-tag tag-before">BEFORE</span>
                </div>
                <div class="compare-meta">
                  <strong>${tx.beforeProof.timestamp}</strong>
                  <span>Checklist: ${tx.beforeProof.checkedCount}/${checklist.length} lengkap</span>
                  <span>Catatan: ${escapeHtml(tx.beforeProof.note || "Kondisi awal mulus")}</span>
                </div>
              </div>

              <div class="compare-card">
                <div class="compare-img-wrap">
                  <img src="${tx.afterProof.photo}" alt="Foto After" />
                  <span class="compare-tag ${hasIssue ? "tag-issue" : "tag-after"}">AFTER</span>
                </div>
                <div class="compare-meta">
                  <strong>${tx.afterProof.timestamp}</strong>
                  <span>Checklist: ${tx.afterProof.checkedCount}/${checklist.length} utuh</span>
                  <span>Catatan: ${escapeHtml(tx.afterProof.note || "Kembali sesuai kondisi awal")}</span>
                </div>
              </div>
            </div>

            <div class="fine-preview ${tx.lateFee + tx.damageFee > 0 ? "is-late" : ""}">
              Dikembalikan pada <strong>${tx.actualReturnDate}</strong> (${tx.lateDays} hari telat) •
              Denda Telat: <strong>${rupiah(tx.lateFee)}</strong> •
              Klaim Kerusakan: <strong>${rupiah(tx.damageFee || 0)}</strong><br />
              Dana Cair ke Pemilik: <strong>${rupiah(tx.ownerPayout)}</strong> •
              Deposit Kembali ke Penyewa: <strong>${rupiah(tx.depositRefund)}</strong>
              ${tx.extraDebt > 0 ? ` • <strong>Tagihan Tambahan Penyewa: ${rupiah(tx.extraDebt)}</strong>` : ""}
            </div>
          </div>

          ${
            tx.ratingGiven
              ? `<div class="rating-box">
                   <strong>Rating Penyewa:</strong> ★ ${tx.ratingGiven.score}/5 — "${escapeHtml(tx.ratingGiven.comment)}"
                 </div>`
              : `<div class="rating-box">
                   <strong>Nilai Penyewa (${escapeHtml(tx.renterEmail)})</strong>
                   <div class="star-picker" data-tx="${tx.id}">
                     ${[1, 2, 3, 4, 5]
                       .map(
                         (n) =>
                           `<button type="button" class="star-btn ${n <= chosenScore ? "active" : ""}" data-tx="${tx.id}" data-star="${n}" aria-label="${n} bintang">★</button>`
                       )
                       .join("")}
                   </div>
                   <form class="rating-inline-form" data-tx="${tx.id}">
                     <input type="text" class="field-input input-rating-note" required placeholder="Tulis catatan perawatan barang &amp; ketepatan waktu..." />
                     <button type="submit" class="btn btn-primary btn-sm">Simpan Rating</button>
                   </form>
                 </div>`
          }
        `;
      }

      return `
        <article class="tx-card">
          <div class="tx-top">
            <div class="tx-item-lead">
              <img class="tx-thumb" src="${thumbSrc}" alt="${escapeHtml(tx.itemName)}" />
              <div>
                <h3 class="tx-title">${escapeHtml(tx.itemName)}</h3>
                <p class="tx-sub">${tx.id} • Penyewa: ${escapeHtml(tx.renterEmail)}</p>
              </div>
            </div>
            <span class="tx-badge ${tx.status}">${badgeText[tx.status]}</span>
          </div>

          <div class="escrow-stepper">
            <div class="step-node ${s1}">1. Escrow &amp; Bukti Before</div>
            <div class="step-node ${s2}">2. Dipakai &amp; Cek After</div>
            <div class="step-node ${s3}">3. Arsip Bukti &amp; Cair</div>
          </div>

          <div class="tx-meta-grid">
            <div><span>Periode Sewa</span><strong>${tx.startDate} → ${tx.endDate} (${tx.days} hari)</strong></div>
            <div><span>Sewa + Komisi (${Math.round(tx.commissionRate * 100)}%)</span><strong>${rupiah(tx.subtotal)} + ${rupiah(tx.commission)}</strong></div>
            <div><span>Deposit Keamanan</span><strong>${rupiah(tx.deposit)}</strong></div>
            <div><span>Total Escrow</span><strong>${rupiah(tx.totalEscrow)}</strong></div>
          </div>

          ${bodyAction}
        </article>
      `;
    })
    .join("");
}

// Live Update Settlement Box tanpa kehilangan fokus ketik
function refreshSettlementPreview(txId) {
  const tx = state.transactions.find((t) => t.id === txId);
  if (!tx) return;
  const draft = getDraft(tx);
  const calc = computeSettlement(
    tx,
    draft.returnDate,
    draft.conditionStatus === "RUSAK" ? draft.damageFee : 0
  );
  const box = document.getElementById(`preview-${txId}`);
  if (box) {
    box.classList.toggle("is-late", calc.totalDeduction > 0);
    box.innerHTML = buildSettlementPreviewHtml(calc);
  }
}

// Visual Kalender 21 Hari di Modal Sewa
function renderVisualCalendar(item, startIso, endIso) {
  const grid = document.getElementById("visualCalendarGrid");
  const cells = [];

  for (let i = 0; i < 21; i++) {
    const iso = addDays(i);
    const dObj = parseLocal(iso);
    const dow = DAY_NAMES[dObj.getDay()];
    const dayNum = dObj.getDate();

    const booked = isDateBooked(item.bookedRanges, iso);
    const inRange = !booked && startIso && endIso && iso >= startIso && iso <= endIso;

    const classes = ["cal-day"];
    if (booked) classes.push("is-booked");
    else if (inRange) classes.push("is-selected");

    cells.push(`
      <button
        type="button"
        class="${classes.join(" ")}"
        data-date="${iso}"
        ${booked ? "disabled" : ""}
        title="${iso}${booked ? " (Sudah dibooking)" : " (Tersedia)"}"
      >
        <span class="cal-dow">${dow}</span>
        <span class="cal-num">${dayNum}</span>
      </button>
    `);
  }

  grid.innerHTML = cells.join("");
}

// Modal Verifikasi Kampus
function openVerifyModal() {
  document.getElementById("verifyModal").classList.remove("hidden");
  document.getElementById("verifyError").classList.add("hidden");
}

function closeVerifyModal() {
  document.getElementById("verifyModal").classList.add("hidden");
}

function sendOtp() {
  const name = document.getElementById("studentNameInput").value.trim();
  const email = document.getElementById("campusEmailInput").value.trim().toLowerCase();
  const err = document.getElementById("verifyError");
  const campusPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(ac\.id|edu|edu\.[a-z]{2})$/i;

  if (!name) {
    err.textContent = "Nama lengkap mahasiswa wajib diisi.";
    err.classList.remove("hidden");
    return;
  }
  if (!campusPattern.test(email)) {
    err.textContent = "Domain email tidak valid. Gunakan email kampus resmi (.ac.id atau .edu).";
    err.classList.remove("hidden");
    return;
  }

  err.classList.add("hidden");
  generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
  document.getElementById("otpHint").textContent =
    `Simulasi Inbox Kampus (${email}) — Kode OTP kamu: ${generatedOtp}`;
  document.getElementById("otpStep").classList.remove("hidden");
  toast("Kode OTP 6 digit telah dikirim!");
}

function submitVerify(e) {
  e.preventDefault();
  const name = document.getElementById("studentNameInput").value.trim();
  const email = document.getElementById("campusEmailInput").value.trim().toLowerCase();
  const otp = document.getElementById("otpInput").value.trim();
  const err = document.getElementById("verifyError");

  if (!generatedOtp || otp !== generatedOtp) {
    err.textContent = "Kode OTP salah. Pastikan 6 digit sesuai simulasi di atas.";
    err.classList.remove("hidden");
    return;
  }

  state.user.isVerified = true;
  state.user.name = name;
  state.user.email = email;
  saveState();
  renderHeader();
  closeVerifyModal();
  toast(`Selamat datang, ${name}! Akun kampus aktif.`);
}

// Modal Sewa
function openRentModal(itemId) {
  if (!state.user.isVerified) {
    toast("Verifikasi email kampus dulu untuk mulai menyewa.");
    openVerifyModal();
    return;
  }

  const item = state.items.find((i) => i.id === itemId);
  if (!item) return;

  activeItemId = itemId;
  calendarClickStep = 0;

  document.getElementById("rentItemThumb").src = item.image || defaultImageByCategory(item.category);
  document.getElementById("rentItemTitle").textContent = item.name;
  document.getElementById("rentItemMeta").textContent =
    `${rupiah(item.pricePerDay)}/hari • Deposit ${rupiah(item.deposit)} • Pemilik: ${item.owner}`;

  const today = addDays(0);
  const startInput = document.getElementById("rentStartDate");
  const endInput = document.getElementById("rentEndDate");
  startInput.min = today;
  endInput.min = today;
  startInput.value = today;
  endInput.value = today;

  updateRentSummary();
  document.getElementById("rentModal").classList.remove("hidden");
}

function closeRentModal() {
  document.getElementById("rentModal").classList.add("hidden");
  activeItemId = null;
}

function updateRentSummary() {
  const item = state.items.find((i) => i.id === activeItemId);
  if (!item) return;

  const startIso = document.getElementById("rentStartDate").value;
  const endIso = document.getElementById("rentEndDate").value;
  const alertEl = document.getElementById("dateConflictAlert");
  const btn = document.getElementById("btnConfirmRent");

  renderVisualCalendar(item, startIso, endIso);

  if (!startIso || !endIso) {
    btn.disabled = true;
    return;
  }

  const today = addDays(0);
  if (startIso < today) {
    alertEl.textContent = "Tanggal mulai tidak boleh di masa lalu.";
    alertEl.classList.remove("hidden");
    btn.disabled = true;
    return;
  }

  if (endIso < startIso) {
    alertEl.textContent = "Tanggal kembali harus sama atau setelah tanggal mulai.";
    alertEl.classList.remove("hidden");
    btn.disabled = true;
    return;
  }

  const conflict = getConflictRange(item.bookedRanges, startIso, endIso);
  if (conflict) {
    alertEl.textContent = `Jadwal bentrok! Barang sudah dipesan pada ${conflict.start} s/d ${conflict.end}.`;
    alertEl.classList.remove("hidden");
    btn.disabled = true;
    return;
  }

  alertEl.classList.add("hidden");
  const days = daysBetween(startIso, endIso) + 1;
  const subtotal = days * item.pricePerDay;
  const rate = getCommissionRate(days);
  const commission = Math.round(subtotal * rate);
  const totalEscrow = subtotal + commission + item.deposit;

  document.getElementById("sumDays").textContent = `${days} hari`;
  document.getElementById("sumSubtotal").textContent = rupiah(subtotal);
  document.getElementById("sumCommissionLabel").textContent = `Komisi Platform (${Math.round(rate * 100)}%)`;
  document.getElementById("sumCommission").textContent = rupiah(commission);
  document.getElementById("sumDeposit").textContent = rupiah(item.deposit);
  document.getElementById("sumTotalEscrow").textContent = rupiah(totalEscrow);
  btn.disabled = false;
}

function confirmRent() {
  const item = state.items.find((i) => i.id === activeItemId);
  if (!item) return;

  const startIso = document.getElementById("rentStartDate").value;
  const endIso = document.getElementById("rentEndDate").value;
  if (getConflictRange(item.bookedRanges, startIso, endIso)) {
    updateRentSummary();
    return;
  }

  const days = daysBetween(startIso, endIso) + 1;
  const subtotal = days * item.pricePerDay;
  const rate = getCommissionRate(days);
  const commission = Math.round(subtotal * rate);
  const totalEscrow = subtotal + commission + item.deposit;

  item.bookedRanges.push({ start: startIso, end: endIso });
  state.transactions.push({
    id: `KR-${Date.now().toString().slice(-6)}`,
    itemId: item.id,
    itemName: item.name,
    itemImage: item.image || defaultImageByCategory(item.category),
    checklist: item.checklist || defaultChecklistByCategory(item.category),
    ownerEmail: item.owner,
    renterEmail: state.user.email,
    startDate: startIso,
    endDate: endIso,
    days,
    pricePerDay: item.pricePerDay,
    subtotal,
    commissionRate: rate,
    commission,
    deposit: item.deposit,
    totalEscrow,
    status: "ESCROW_HELD",
    beforeProof: null,
    afterProof: null,
    actualReturnDate: null,
    lateDays: 0,
    lateFee: 0,
    damageFee: 0,
    depositRefund: 0,
    extraDebt: 0,
    ownerPayout: 0,
    ratingGiven: null,
  });

  saveState();
  closeRentModal();
  renderHeader();
  renderCatalog();
  renderTransactions();
  switchTab("transactions");
  toast("Dana ditahan di Escrow! Lengkapi Checklist & Foto Before saat serah terima.");
}

// Form Tambah Barang
function resetUploadPreview() {
  uploadedFormPhoto = "";
  document.getElementById("itemPhotoInput").value = "";
  document.getElementById("uploadPreviewImg").src = "";
  document.getElementById("uploadPreviewWrap").classList.add("hidden");
  document.getElementById("uploadPlaceholder").classList.remove("hidden");
}

function handleAddItem(e) {
  e.preventDefault();
  if (!state.user.isVerified) {
    toast("Verifikasi email kampus dulu sebelum menyewakan barang.");
    openVerifyModal();
    return;
  }

  const name = document.getElementById("itemName").value.trim();
  const category = document.getElementById("itemCategory").value;
  const pricePerDay = Number(document.getElementById("itemPrice").value);
  const deposit = Number(document.getElementById("itemDeposit").value);
  const desc = document.getElementById("itemDesc").value.trim();
  const checklistRaw = document.getElementById("itemChecklist").value.trim();
  const isBoosted = document.getElementById("itemBoost").checked;

  const customChecklist = checklistRaw
    ? checklistRaw.split(",").map((s) => s.trim()).filter(Boolean)
    : defaultChecklistByCategory(category);

  state.items.unshift({
    id: `itm-${Date.now()}`,
    name,
    category,
    image: uploadedFormPhoto || defaultImageByCategory(category),
    checklist: customChecklist,
    pricePerDay,
    deposit,
    owner: state.user.email,
    desc,
    isBoosted,
    bookedRanges: [],
  });

  if (isBoosted) state.boostRevenue += BOOST_FEE;

  saveState();
  e.target.reset();
  resetUploadPreview();
  renderCatalog();
  renderTransactions();
  switchTab("catalog");
  toast(
    isBoosted
      ? "Barang tayang di posisi teratas dengan Boost Listing!"
      : "Barang & checklist berhasil ditambahkan ke katalog!"
  );
}

// Navigasi Tab
function switchTab(tab) {
  document.querySelectorAll(".nav-pill").forEach((el) => {
    el.classList.toggle("active", el.dataset.tab === tab);
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `section-${tab}`);
  });
}

// Event Listeners
function init() {
  renderHeader();
  renderCatalog();
  renderTransactions();

  // Tabs
  document.querySelectorAll(".nav-pill").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Category Chips & Search
  document.getElementById("categoryChips").addEventListener("click", (e) => {
    const chip = e.target.closest(".cat-chip");
    if (!chip) return;
    selectedCategory = chip.dataset.category;
    document.querySelectorAll(".cat-chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    renderCatalog();
  });

  document.getElementById("searchInput").addEventListener("input", renderCatalog);

  // Reset Demo
  document.getElementById("btnResetDemo").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    Object.keys(txDrafts).forEach((k) => delete txDrafts[k]);
    state = buildInitialState();
    saveState();
    resetUploadPreview();
    renderHeader();
    renderCatalog();
    renderTransactions();
    toast("Data simulasi telah di-reset.");
  });

  // Upload Foto di Form "+ Sewakan"
  const dropzone = document.getElementById("uploadDropzone");
  const photoInput = document.getElementById("itemPhotoInput");

  dropzone.addEventListener("click", (e) => {
    if (e.target.closest("#btnRemoveUpload")) return;
    photoInput.click();
  });

  photoInput.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("File harus berupa gambar (JPG/PNG/WebP).");
      return;
    }
    try {
      uploadedFormPhoto = await compressUploadedImage(file);
      document.getElementById("uploadPreviewImg").src = uploadedFormPhoto;
      document.getElementById("uploadPlaceholder").classList.add("hidden");
      document.getElementById("uploadPreviewWrap").classList.remove("hidden");
      toast("Foto barang berhasil diunggah.");
    } catch {
      toast("Gagal membaca gambar.");
    }
  });

  document.getElementById("btnRemoveUpload").addEventListener("click", (e) => {
    e.stopPropagation();
    resetUploadPreview();
  });

  // Ganti Foto Cepat di Kartu Katalog
  const quickPhotoInput = document.getElementById("quickPhotoInput");
  quickPhotoInput.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file || !swapPhotoItemId) return;
    try {
      const compressed = await compressUploadedImage(file);
      const item = state.items.find((i) => i.id === swapPhotoItemId);
      if (item) {
        item.image = compressed;
        saveState();
        renderCatalog();
        toast(`Foto "${item.name}" diperbarui!`);
      }
    } catch {
      toast("Gagal memproses foto.");
    } finally {
      quickPhotoInput.value = "";
      swapPhotoItemId = null;
    }
  });

  // Upload Foto Bukti Before / After
  const proofInput = document.getElementById("proofPhotoInput");
  proofInput.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file || !activeProofUpload) return;
    const { txId, phase } = activeProofUpload;
    const tx = state.transactions.find((t) => t.id === txId);
    if (!tx) return;

    try {
      const compressed = await compressUploadedImage(file, 600, 0.76);
      const draft = getDraft(tx);
      if (phase === "before") {
        draft.beforePhoto = compressed;
        toast("Foto BEFORE berhasil diunggah!");
      } else {
        draft.afterPhoto = compressed;
        toast("Foto AFTER berhasil diunggah!");
      }
      renderTransactions();
    } catch {
      toast("Gagal memuat foto bukti.");
    } finally {
      proofInput.value = "";
      activeProofUpload = null;
    }
  });

  // Catalog Clicks
  document.getElementById("catalogGrid").addEventListener("click", (e) => {
    const swapBtn = e.target.closest(".btn-swap-photo");
    if (swapBtn) {
      swapPhotoItemId = swapBtn.dataset.id;
      quickPhotoInput.click();
      return;
    }
    const rentBtn = e.target.closest(".btn-open-rent");
    if (rentBtn) {
      openRentModal(rentBtn.dataset.id);
      return;
    }
    const boostBtn = e.target.closest(".btn-boost-now");
    if (boostBtn) {
      const item = state.items.find((i) => i.id === boostBtn.dataset.id);
      if (item && !item.isBoosted) {
        item.isBoosted = true;
        state.boostRevenue += BOOST_FEE;
        saveState();
        renderCatalog();
        renderTransactions();
        toast(`"${item.name}" berhasil di-Boost (+${rupiah(BOOST_FEE)})!`);
      }
    }
  });

  // Verify Modal
  document.getElementById("btnOpenVerify").addEventListener("click", openVerifyModal);
  document.getElementById("btnCloseVerify").addEventListener("click", closeVerifyModal);
  document.getElementById("btnSendOtp").addEventListener("click", sendOtp);
  document.getElementById("verifyForm").addEventListener("submit", submitVerify);

  // Rent Modal & Interactive Calendar
  document.getElementById("btnCloseRent").addEventListener("click", closeRentModal);
  document.getElementById("rentStartDate").addEventListener("change", updateRentSummary);
  document.getElementById("rentEndDate").addEventListener("change", updateRentSummary);
  document.getElementById("btnConfirmRent").addEventListener("click", confirmRent);

  document.getElementById("visualCalendarGrid").addEventListener("click", (e) => {
    const dayBtn = e.target.closest(".cal-day");
    if (!dayBtn || dayBtn.disabled) return;
    const picked = dayBtn.dataset.date;
    const startInput = document.getElementById("rentStartDate");
    const endInput = document.getElementById("rentEndDate");

    if (calendarClickStep === 0 || picked < startInput.value) {
      startInput.value = picked;
      endInput.value = picked;
      calendarClickStep = 1;
    } else {
      endInput.value = picked;
      calendarClickStep = 0;
    }
    updateRentSummary();
  });

  ["verifyModal", "rentModal"].forEach((id) => {
    document.getElementById(id).addEventListener("click", (e) => {
      if (e.target.id === id) e.target.classList.add("hidden");
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeVerifyModal();
      closeRentModal();
    }
  });

  // Add Item Form
  document.getElementById("addItemForm").addEventListener("submit", handleAddItem);

  // ======================================================
  // TRANSACTION INTERACTIONS (BEFORE-AFTER, DENDA, RATING)
  // ======================================================
  const txStack = document.getElementById("transactionList");

  // Input teks & angka (update draft tanpa re-render agar ketikan mulus)
  txStack.addEventListener("input", (e) => {
    const beforeNote = e.target.closest(".input-before-note");
    if (beforeNote) {
      const tx = state.transactions.find((t) => t.id === beforeNote.dataset.tx);
      if (tx) getDraft(tx).beforeNote = beforeNote.value;
      return;
    }

    const damageNote = e.target.closest(".input-damage-note");
    if (damageNote) {
      const tx = state.transactions.find((t) => t.id === damageNote.dataset.tx);
      if (tx) getDraft(tx).damageNote = damageNote.value;
      return;
    }

    const damageFee = e.target.closest(".input-damage-fee");
    if (damageFee) {
      const tx = state.transactions.find((t) => t.id === damageFee.dataset.tx);
      if (tx) {
        getDraft(tx).damageFee = Math.max(0, Number(damageFee.value) || 0);
        refreshSettlementPreview(tx.id);
      }
    }
  });

  // Checkbox, Radio Kondisi, dan Tanggal Kembali
  txStack.addEventListener("change", (e) => {
    const chk = e.target.closest(".chk-proof");
    if (chk) {
      const tx = state.transactions.find((t) => t.id === chk.dataset.tx);
      if (!tx) return;
      const draft = getDraft(tx);
      const idx = Number(chk.dataset.idx);
      if (chk.dataset.phase === "before") {
        draft.beforeChecks[idx] = chk.checked;
      } else {
        draft.afterChecks[idx] = chk.checked;
      }
      renderTransactions();
      return;
    }

    const radio = e.target.closest(".radio-cond");
    if (radio) {
      const tx = state.transactions.find((t) => t.id === radio.dataset.tx);
      if (!tx) return;
      const draft = getDraft(tx);
      draft.conditionStatus = radio.value;
      if (radio.value === "AMAN") {
        draft.damageFee = 0;
        draft.damageNote = "";
      } else if (draft.damageFee === 0) {
        draft.damageFee = Math.min(tx.deposit, 25000);
      }
      renderTransactions();
      return;
    }

    const dateInput = e.target.closest(".input-return-date");
    if (dateInput && dateInput.value) {
      const tx = state.transactions.find((t) => t.id === dateInput.dataset.tx);
      if (!tx) return;
      getDraft(tx).returnDate = dateInput.value;
      refreshSettlementPreview(tx.id);
    }
  });

  // Tombol Upload Bukti, Foto Demo, Serah Terima, Finalisasi, & Bintang
  txStack.addEventListener("click", (e) => {
    const uploadBtn = e.target.closest(".btn-upload-proof");
    if (uploadBtn) {
      activeProofUpload = { txId: uploadBtn.dataset.tx, phase: uploadBtn.dataset.phase };
      proofInput.click();
      return;
    }

    const demoBtn = e.target.closest(".btn-demo-proof");
    if (demoBtn) {
      const tx = state.transactions.find((t) => t.id === demoBtn.dataset.tx);
      if (!tx) return;
      const draft = getDraft(tx);
      if (demoBtn.dataset.phase === "before") {
        draft.beforePhoto = tx.itemImage || STUDIO_IMAGES.blazer;
        toast("Foto demo BEFORE dipasang.");
      } else {
        draft.afterPhoto = tx.itemImage || STUDIO_IMAGES.blazer;
        toast("Foto demo AFTER dipasang.");
      }
      renderTransactions();
      return;
    }

    const handover = e.target.closest(".btn-handover");
    if (handover) {
      const tx = state.transactions.find((t) => t.id === handover.dataset.tx);
      if (!tx) return;
      const draft = getDraft(tx);
      const checkedCount = draft.beforeChecks.filter(Boolean).length;
      if (checkedCount < (tx.checklist || []).length || !draft.beforePhoto) {
        toast("Lengkapi semua checklist & foto Before terlebih dahulu.");
        return;
      }

      tx.beforeProof = {
        photo: draft.beforePhoto,
        checkedCount,
        note: draft.beforeNote.trim(),
        timestamp: nowTimestamp(),
      };
      tx.status = "IN_USE";
      saveState();
      renderHeader();
      renderTransactions();
      toast("Bukti BEFORE terkunci! Masa sewa resmi dimulai.");
      return;
    }

    const finalize = e.target.closest(".btn-finalize");
    if (finalize) {
      const tx = state.transactions.find((t) => t.id === finalize.dataset.tx);
      if (!tx) return;
      const draft = getDraft(tx);
      if (!draft.afterPhoto) {
        toast("Upload foto AFTER dulu sebagai bukti pengembalian Escrow.");
        return;
      }

      const appliedDamage = draft.conditionStatus === "RUSAK" ? draft.damageFee : 0;
      const calc = computeSettlement(tx, draft.returnDate, appliedDamage);
      const afterCheckedCount = draft.afterChecks.filter(Boolean).length;

      tx.afterProof = {
        photo: draft.afterPhoto,
        checkedCount: afterCheckedCount,
        conditionStatus: draft.conditionStatus,
        note:
          draft.conditionStatus === "RUSAK"
            ? draft.damageNote.trim() || "Terdapat kerusakan/kekurangan saat pengembalian"
            : "Barang kembali utuh sesuai kondisi Before",
        timestamp: nowTimestamp(),
      };
      tx.status = "COMPLETED";
      tx.actualReturnDate = draft.returnDate;
      tx.lateDays = calc.lateDays;
      tx.lateFee = calc.totalFine;
      tx.damageFee = calc.damageFee;
      tx.depositRefund = calc.depositRefund;
      tx.extraDebt = calc.extraDebt;
      tx.ownerPayout = calc.ownerPayout;

      delete txDrafts[tx.id];
      saveState();
      renderHeader();
      renderTransactions();

      toast(
        calc.totalDeduction > 0
          ? `Escrow selesai! Potongan total ${rupiah(calc.totalDeduction)} diterapkan secara transparan.`
          : "Bukti Before–After cocok! Escrow cair ke pemilik & deposit kembali penuh."
      );
      return;
    }

    const starBtn = e.target.closest(".star-btn");
    if (starBtn) {
      const txId = starBtn.dataset.tx;
      const star = Number(starBtn.dataset.star);
      tempRatings[txId] = star;
      const picker = starBtn.closest(".star-picker");
      picker.querySelectorAll(".star-btn").forEach((b) => {
        b.classList.toggle("active", Number(b.dataset.star) <= star);
      });
    }
  });

  // Simpan Rating Penyewa
  txStack.addEventListener("submit", (e) => {
    const form = e.target.closest(".rating-inline-form");
    if (!form) return;
    e.preventDefault();

    const txId = form.dataset.tx;
    const tx = state.transactions.find((t) => t.id === txId);
    if (!tx) return;

    const score = tempRatings[txId] || 5;
    const comment = form.querySelector(".input-rating-note").value.trim();

    tx.ratingGiven = { score, comment };
    state.user.renterRatings.push(score);

    saveState();
    renderHeader();
    renderTransactions();
    toast(`Rating penyewa ★ ${score}/5 berhasil disimpan!`);
  });
}

document.addEventListener("DOMContentLoaded", init);