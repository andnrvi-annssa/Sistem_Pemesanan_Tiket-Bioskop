/* Sistem Pemesanan Tiket Bioskop - versi web (logika sejalan dengan program C) */
const FILMS = [
  { judul: "3726 MDPL", harga: 55000, poster: "assets/poster1.jpg" },
  { judul: "Ayah Ini Arahnya ke Mana", harga: 35000, poster: "assets/poster2.jpg" },
  { judul: "Datang Akan Pergi", harga: 60000, poster: "assets/poster3.jpg" },
  { judul: "Jangan Buang Ibu", harga: 50000, poster: "assets/poster4.jpg" },
  { judul: "Na Willa", harga: 40000, poster: "assets/poster5.jpg" },
  { judul: "Seporsi Mie Ayam Sebelum Mati", harga: 45000, poster: "assets/poster6.jpg" }
];
const JAM = ["10:30", "13:00", "16:30", "19:30"];
const KEY = "tiketBioskopDemo";
const rp = n => "Rp " + n.toLocaleString("id-ID");
const $ = id => document.getElementById(id);

let data = [];
let nomor = 1;
let hitId = null;

/* ---------- penyimpanan (localStorage, opsional) ---------- */
function simpan() {
  try { localStorage.setItem(KEY, JSON.stringify({ data, nomor })); } catch (e) {}
}
function muat() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.data)) { data = s.data; nomor = s.nomor; return; }
  } catch (e) {}
  data = [];
  buatData("Sari", 2, 3, 4);
  buatData("Budi", 4, 1, 1);
  buatData("Rina", 0, 2, 3);
}
function buatData(nama, f, j, jml) {
  data.push({
    id: "BK" + String(nomor++).padStart(3, "0"),
    nama, film: FILMS[f].judul, jam: JAM[j],
    jumlah: jml, harga: FILMS[f].harga, total: jml * FILMS[f].harga
  });
}

/* ---------- ALGORITMA ---------- */
/* BUBBLE SORT: urut total harga kecil -> besar, menukar seluruh objek */
function bubbleSort(arr) {
  let banding = 0, tukar = 0;
  for (let i = 0; i < arr.length - 1; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      banding++;
      if (arr[j].total > arr[j + 1].total) {
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        tukar++;
      }
    }
  }
  return { banding, tukar };
}
/* LINEAR SEARCH: periksa dari data pertama; kembalikan indeks atau -1 */
function linearSearch(arr, id) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i].id === id) return i;
  }
  return -1;
}

/* ---------- tampilan ---------- */
function toast(pesan, gagal) {
  const t = $("toast");
  t.textContent = pesan;
  t.className = "toast show" + (gagal ? " err" : "");
  clearTimeout(toast.w);
  toast.w = setTimeout(() => (t.className = "toast"), 3200);
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function renderKatalog() {
  $("filmGrid").innerHTML = FILMS.map((f, i) => `
    <article class="card">
      <img src="${f.poster}" alt="Poster film ${esc(f.judul)}" loading="lazy">
      <div class="info">
        <h3>${esc(f.judul)}</h3>
        <small>Jadwal: ${JAM.join(", ")}</small>
        <span class="price">${rp(f.harga)} <small>(simulasi)</small></span>
        <button class="btn" data-film="${i}">Pesan tiket</button>
      </div>
    </article>`).join("");
  $("film").innerHTML = FILMS.map((f, i) => `<option value="${i}">${esc(f.judul)} - ${rp(f.harga)}</option>`).join("");
  $("jam").innerHTML = JAM.map((j, i) => `<option value="${i}">${j}</option>`).join("");
}
function hitung() {
  const f = FILMS[+$("film").value];
  const jml = parseInt($("jumlah").value, 10);
  const valid = jml >= 1 && jml <= 10;
  const total = valid ? f.harga * jml : 0;
  $("ringkasan").innerHTML = `<dt>Film</dt><dd>${esc(f.judul)}</dd><dt>Jam</dt><dd>${JAM[+$("jam").value]}</dd><dt>Tiket</dt><dd>${valid ? jml + " x " + rp(f.harga) : "-"}</dd>`;
  $("totalHarga").textContent = rp(total);
}
function renderTabel() {
  $("tbody").innerHTML = data.length ? data.map(d => `
    <tr class="${d.id === hitId ? "hit" : ""}">
      <td>${d.id}</td><td>${esc(d.nama)}</td><td>${esc(d.film)}</td><td>${d.jam}</td><td>${d.jumlah}</td><td>${rp(d.total)}</td>
      <td><button class="link" data-detail="${d.id}">Detail</button><button data-hapus="${d.id}">Hapus</button></td>
    </tr>`).join("") : `<tr><td colspan="7">Belum ada pemesanan. Pilih film di katalog untuk memesan.</td></tr>`;
  $("statBooking").textContent = data.length;
  $("statTiket").textContent = data.reduce((s, d) => s + d.jumlah, 0);
  $("statTotal").textContent = rp(data.reduce((s, d) => s + d.total, 0));
}
function tampilDetail(d) {
  const el = $("detail");
  el.hidden = false;
  el.innerHTML = `<h3>${d.id}</h3><p>${esc(d.nama)} memesan <strong>${esc(d.film)}</strong> pukul ${d.jam}.<br>${d.jumlah} tiket x ${rp(d.harga)} = <strong>${rp(d.total)}</strong></p>`;
}

/* ---------- aksi ---------- */
function pesan() {
  const nama = $("nama").value.trim();
  const jml = parseInt($("jumlah").value, 10);
  if (!nama) return toast("Isi nama pemesan terlebih dahulu.", true);
  if (!(jml >= 1 && jml <= 10)) return toast("Jumlah tiket harus 1 sampai 10.", true);
  if (data.length >= 100) return toast("Data penuh (maksimal 100 pemesanan).", true);
  buatData(nama, +$("film").value, +$("jam").value, jml);
  const baru = data[data.length - 1];
  hitId = baru.id; simpan(); renderTabel(); tampilDetail(baru);
  $("algoInfo").textContent = "Pemesanan baru ditambahkan di baris terakhir.";
  $("nama").value = ""; hitung();
  toast("Pemesanan berhasil. ID Booking: " + baru.id);
  $("dashboard").scrollIntoView();
}
function urutkan() {
  if (data.length < 2) return toast("Minimal 2 data untuk diurutkan.", true);
  hitId = null;
  const r = bubbleSort(data);
  simpan(); renderTabel();
  $("algoInfo").textContent = `Bubble Sort selesai: ${r.banding} perbandingan, ${r.tukar} pertukaran. Urutan total harga kecil ke besar.`;
  toast("Data berhasil diurutkan.");
}
function cari(e) {
  e.preventDefault();
  const kunci = $("cari").value.trim().toUpperCase();
  if (!kunci) return toast("Masukkan ID Booking, mis. BK001.", true);
  const idx = linearSearch(data, kunci);
  if (idx === -1) {
    hitId = null; renderTabel(); $("detail").hidden = true;
    $("algoInfo").textContent = `Linear Search memeriksa ${data.length} data: ${kunci} tidak ditemukan.`;
    return toast("Data dengan ID " + kunci + " tidak tersedia.", true);
  }
  hitId = data[idx].id; renderTabel(); tampilDetail(data[idx]);
  $("algoInfo").textContent = `Linear Search menemukan ${kunci} pada pemeriksaan ke-${idx + 1}.`;
  toast("Data ditemukan: " + kunci);
}
function reset() {
  try { localStorage.removeItem(KEY); } catch (e) {}
  nomor = 1; hitId = null; muat(); renderTabel();
  $("detail").hidden = true; $("algoInfo").textContent = "Data dikembalikan ke contoh awal.";
  toast("Data demo direset.");
}

document.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.film !== undefined) { $("film").value = t.dataset.film; hitung(); $("pesan").scrollIntoView(); $("nama").focus({ preventScroll: true }); }
  if (t.dataset.detail) { const d = data.find(x => x.id === t.dataset.detail); if (d) tampilDetail(d); }
  if (t.dataset.hapus) { data = data.filter(x => x.id !== t.dataset.hapus); hitId = null; simpan(); renderTabel(); $("detail").hidden = true; toast("Pemesanan dihapus."); }
});
["film", "jam", "jumlah"].forEach(id => $(id).addEventListener("input", hitung));
$("btnPesan").addEventListener("click", pesan);
$("btnSort").addEventListener("click", urutkan);
$("formCari").addEventListener("submit", cari);
$("btnReset").addEventListener("click", reset);

muat(); renderKatalog(); hitung(); renderTabel();
