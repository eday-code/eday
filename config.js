// ====== SATU-SATUNYA BAGIAN WEBSITE YANG WAJIB KAMU GANTI ======
// Tempel URL Web App Google Apps Script kamu di antara tanda kutip.
// Bentuknya: https://script.google.com/macros/s/XXXXXXXX/exec
const API_URL = "https://script.google.com/macros/s/AKfycbwbgUNi_l4LswjHoOeot4zbWwUHUdF7NQIh8nvsJOUURrRlWuULu9OYqBdjrSL0U_E/exec";

// Fungsi bersama untuk menghubungi server (jangan diubah)
async function panggilServer(data) {
  if (!API_URL.startsWith("https://script.google.com/")) {
    throw new Error("URL Web App belum diisi di config.js.");
  }
  const pengendali = new AbortController();
  const waktuHabis = setTimeout(() => pengendali.abort(), 30000);
  try {
    // Tanpa header khusus, agar tidak terkena blokir CORS
    const respons = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify(data),
      signal: pengendali.signal,
    });
    return await respons.json();
  } catch (e) {
    throw new Error("Gagal terhubung ke server. Periksa internet lalu coba lagi.");
  } finally {
    clearTimeout(waktuHabis);
  }
}
