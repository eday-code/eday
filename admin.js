const $ = (id) => document.getElementById(id);
let token = sessionStorage.getItem("token") || "";
let semuaPesan = [];

function tampilLogin(teks = "") {
  token = "";
  semuaPesan = [];
  sessionStorage.removeItem("token");
  $("daftar").replaceChildren();
  $("dashboard").hidden = true;
  $("layarLogin").hidden = false;
  $("galatLogin").textContent = teks;
}

// Panggilan yang butuh login. Server yang memutuskan boleh atau tidak.
async function panggilAdmin(data) {
  const hasil = await panggilServer({ ...data, token });
  if (!hasil.ok) {
    if (hasil.kode === "SESI") tampilLogin("Sesi berakhir, silakan masuk lagi.");
    throw new Error(hasil.error);
  }
  return hasil;
}

function buat(tag, teks, kelas) {
  const el = document.createElement(tag);
  if (teks !== undefined) el.textContent = teks; // textContent = aman dari XSS
  if (kelas) el.className = kelas;
  return el;
}

function tampilkan() {
  const kata = $("cari").value.trim().toLowerCase();
  const cocok = semuaPesan.filter((p) =>
    (p.nama + "\n" + p.pesan).toLowerCase().includes(kata)
  );
  $("jumlah").textContent = cocok.length + " dari " + semuaPesan.length + " pesan";
  $("daftar").replaceChildren(
    ...cocok.map((p) => {
      const item = buat("article", undefined, "item");
      const waktu = new Date(p.waktu).toLocaleString("id-ID", {
        dateStyle: "full",
        timeStyle: "short",
      });
      const tombol = buat("button", "Hapus", "hapus");
      tombol.type = "button";
      tombol.addEventListener("click", () => hapus(p, tombol));
      item.append(buat("h2", p.nama), buat("time", waktu), buat("p", p.pesan), tombol);
      return item;
    })
  );
}

async function muat() {
  $("layarLogin").hidden = true;
  $("dashboard").hidden = false;
  $("jumlah").textContent = "Memuat...";
  try {
    semuaPesan = (await panggilAdmin({ action: "daftar" })).data;
    tampilkan();
  } catch (e) {
    $("jumlah").textContent = e.message;
  }
}

async function hapus(p, tombol) {
  if (!confirm("Hapus pesan dari " + p.nama + "?")) return;
  tombol.disabled = true;
  try {
    await panggilAdmin({ action: "hapus", id: p.id });
    semuaPesan = semuaPesan.filter((x) => x.id !== p.id);
    tampilkan();
  } catch (e) {
    alert(e.message);
    tombol.disabled = false;
  }
}

$("formLogin").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("tombolMasuk").disabled = true;
  $("galatLogin").textContent = "";
  try {
    const hasil = await panggilServer({ action: "login", sandi: $("sandi").value });
    if (!hasil.ok) throw new Error(hasil.error);
    token = hasil.token;
    sessionStorage.setItem("token", token);
    $("sandi").value = "";
    await muat();
  } catch (err) {
    $("galatLogin").textContent = err.message;
  } finally {
    $("tombolMasuk").disabled = false;
  }
});

$("cari").addEventListener("input", tampilkan);
$("muatUlang").addEventListener("click", muat);
$("keluar").addEventListener("click", async () => {
  try { await panggilServer({ action: "logout", token }); } catch (e) { /* tetap keluar */ }
  tampilLogin();
});

if (token) muat();
