const form = document.getElementById("formPesan");
const nama = document.getElementById("nama");
const pesan = document.getElementById("pesan");
const tombol = document.getElementById("tombol");
const toast = document.getElementById("toast");
const hitung = document.getElementById("hitung");

// ID unik per pesan, supaya kirim ulang tidak menghasilkan baris ganda
const buatId = () => Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
let idKirim = buatId();
let timerToast;

function tampilToast(teks, gagal) {
  clearTimeout(timerToast);
  toast.textContent = teks;
  toast.className = "toast tampil" + (gagal ? " gagal" : "");
  timerToast = setTimeout(() => toast.classList.remove("tampil"), 4000);
}

function periksa(input, idGalat, teks) {
  const kosong = input.value.trim() === "";
  document.getElementById(idGalat).textContent = kosong ? teks : "";
  input.classList.toggle("salah", kosong);
  input.setAttribute("aria-invalid", kosong);
  return !kosong;
}

pesan.addEventListener("input", () => (hitung.textContent = pesan.value.length + "/1000"));

[[nama, "galatNama"], [pesan, "galatPesan"]].forEach(([input, id]) => {
  input.addEventListener("input", () => {
    input.classList.remove("salah");
    document.getElementById(id).textContent = "";
    idKirim = buatId();
  });
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const namaOk = periksa(nama, "galatNama", "Nama tidak boleh kosong.");
  const pesanOk = periksa(pesan, "galatPesan", "Pesan tidak boleh kosong.");
  if (!namaOk || !pesanOk) {
    (namaOk ? pesan : nama).focus();
    return;
  }

  tombol.disabled = true;
  tombol.textContent = "Mengirim...";
  try {
    const hasil = await panggilServer({
      action: "kirim",
      nama: nama.value.trim(),
      pesan: pesan.value.trim(),
      website: document.getElementById("website").value,
      id: idKirim,
    });
    if (!hasil.ok) throw new Error(hasil.error);
    form.reset();
    hitung.textContent = "0/1000";
    idKirim = buatId();
    tampilToast("✓ Pesan berhasil dikirim. Terima kasih!");
  } catch (err) {
    tampilToast(err.message, true);
  } finally {
    tombol.disabled = false;
    tombol.textContent = "Kirim Pesan";
  }
});
