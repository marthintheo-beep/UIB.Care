
const GEDUNG = [
    "Rektorat",
    "Perpustakaan",
    "Gedung A",
    "Gedung B",
    "Gedung R",
    "Laboratorium",
    "Auditorium",
    "Kantin",
    "Masjid / Musala",
    "Asrama",
    "Area Parkir",
    "Lapangan / Olahraga",
    "Toilet Umum",
    "Taman / Luar Gedung"
];

const JENIS = [
    "Atap bocor / plafon rusak",
    "Lampu mati / listrik",
    "AC / kipas rusak",
    "Kursi / meja rusak",
    "Pintu / jendela rusak",
    "Toilet / saluran air",
    "Kebersihan / sampah",
    "Proyektor / alat elektronik",
    "Jalan / lantai retak",
    "Jaringan Wi-Fi",
    "Lainnya"
];

const $ = id => document.getElementById(id);

let data = [];
let foto = "";

try {
    data = JSON.parse(localStorage.getItem("laporan") || "[]");
} catch (e) {
    data = [];
}

// MENYIMPAN DATA
function simpan() {
    try {
        localStorage.setItem("laporan", JSON.stringify(data));
        return true;
    } catch (e) {
        return false;
    }
}

// MENGISI PILIHAN SELECT
function opts(el, arr, first) {
    el.innerHTML =
        (first ? `<option value="">${first}</option>` : "") +
        arr.map(a => `<option>${a}</option>`).join("");
}

opts($("gedung"), GEDUNG);
opts($("jenis"), JENIS);
opts($("fg"), GEDUNG, "Semua gedung");

// MENGAMANKAN TEKS
const esc = s => String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
}[c]));

// NOTIFIKASI
function toast(m) {
    const t = $("toast");

    t.textContent = m;
    t.hidden = false;

    setTimeout(() => {
        t.hidden = true;
    }, 2200);
}

// PINDAH TAB
function tab(n) {
    $("v1").hidden = n != 1;
    $("v2").hidden = n != 2;

    $("t1").className = n == 1 ? "on" : "";
    $("t2").className = n == 2 ? "on" : "";

    if (n == 2) render();
}

$("t1").onclick = () => tab(1);
$("t2").onclick = () => tab(2);

// UPLOAD FOTO
$("drop").onclick = () => $("file").click();

$("file").onchange = e => {
    const f = e.target.files[0];

    if (!f) return;

    const r = new FileReader();

    r.onload = () => {
        const im = new Image();

        im.onload = () => {
            const m = 900;
            const s = Math.min(1, m / Math.max(im.width, im.height));

            const c = document.createElement("canvas");

            c.width = im.width * s;
            c.height = im.height * s;

            c.getContext("2d").drawImage(
                im,
                0,
                0,
                c.width,
                c.height
            );

            foto = c.toDataURL("image/jpeg", 0.7);

            $("prev").innerHTML = `
                <img src="${foto}" alt="Pratinjau">
                Ketuk untuk ganti foto
            `;
        };

        im.src = r.result;
    };

    r.readAsDataURL(f);
};

// KIRIM LAPORAN
$("kirim").onclick = () => {
    const nama = $("nama").value.trim();
    const lokasi = $("lokasi").value.trim();
    const desk = $("desk").value.trim();

    if (!nama || !lokasi || !desk) {
        return toast("Lengkapi nama, lokasi, dan deskripsi");
    }

    if (!foto) {
        return toast("Foto kerusakan wajib diunggah");
    }

    data.unshift({
        id: Date.now(),
        nama,
        gedung: $("gedung").value,
        lokasi,
        jenis: $("jenis").value,
        urgensi: $("urgensi").value,
        desk,
        foto,
        status: "Baru",
        waktu: new Date().toISOString()
    });

    if (!simpan()) {
        data.shift();
        return toast("Penyimpanan penuh, hapus laporan lama");
    }

    foto = "";

    $("prev").textContent =
        "📷 Ketuk untuk ambil / pilih foto";

    ["nama", "lokasi", "desk"].forEach(i => {
        $(i).value = "";
    });

    $("file").value = "";

    toast("Laporan terkirim ✓");

    tab(2);
};

// MENAMPILKAN LAPORAN
function render() {
    const fs = $("fs").value;
    const fg = $("fg").value;

    $("sB").textContent =
        data.filter(d => d.status == "Baru").length;

    $("sP").textContent =
        data.filter(d => d.status == "Diproses").length;

    $("sS").textContent =
        data.filter(d => d.status == "Selesai").length;

    const l = data.filter(d =>
        (!fs || d.status == fs) &&
        (!fg || d.gedung == fg)
    );

    $("list").innerHTML = l.length
        ? l.map(d => `
            <div class="card">
                <div class="item">

                    <img src="${d.foto}" alt="Foto kerusakan">

                    <div>
                        <h3>${esc(d.jenis)}</h3>

                        <div class="meta">
                            📍 ${esc(d.gedung)} — ${esc(d.lokasi)}
                        </div>

                        <div class="meta">
                            👤 ${esc(d.nama)} ·
                            ${new Date(d.waktu).toLocaleString("id-ID", {
                                dateStyle: "medium",
                                timeStyle: "short"
                            })}
                        </div>

                        <div style="margin-top:4px">
                            <span class="tag ${d.status}">
                                ${d.status}
                            </span>

                            <span class="tag meta">
                                ${esc(d.urgensi)}
                            </span>
                        </div>
                    </div>

                </div>

                <p style="margin:10px 0 0">
                    ${esc(d.desk)}
                </p>

                <div class="act">
                    <button class="btn sm"
                        onclick="ubah(${d.id}, 'Baru')">
                        Baru
                    </button>

                    <button class="btn sm"
                        onclick="ubah(${d.id}, 'Diproses')">
                        Diproses
                    </button>

                    <button class="btn sm"
                        onclick="ubah(${d.id}, 'Selesai')">
                        Selesai
                    </button>

                    <button class="btn sm"
                        onclick="hapus(${d.id})">
                        Hapus
                    </button>
                </div>

            </div>
        `).join("")
        : `<div class="empty">Belum ada laporan.</div>`;
}

// UBAH STATUS
function ubah(id, s) {
    const d = data.find(x => x.id == id);

    if (d) {
        d.status = s;
        simpan();
        render();
    }
}

// HAPUS LAPORAN
function hapus(id) {
    if (confirm("Hapus laporan ini?")) {
        data = data.filter(x => x.id != id);

        simpan();
        render();
    }
}

// FILTER LAPORAN
$("fs").onchange = render;
$("fg").onchange = render;
