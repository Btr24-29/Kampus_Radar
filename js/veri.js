// =========================================================
// 1. LOCALSTORAGE (TARAYICI HAFIZASI) ANAHTAR İSİMLERİ
// =========================================================
const KAMPANYA_KEY = "kampus_pinler";      // Haritadaki mekanları tutar
const FAVORILER_KEY = "kampus_favoriler";  // Favoriye eklenen mekanların ID'lerini tutar
const KULLANICI_KEY = "kampus_kullanici";  // Kayıt olan kullanıcının bilgilerini tutar

// =========================================================
// 2. KULLANICI VE GİRİŞ HAKKI BAŞLANGIÇ DEĞERLERİ
// =========================================================
// Giriş ekranında 3 kez yanlış şifre girilirse hesabı kilitlemek için sayaç
let kalanGirisHakki = 3;

// =========================================================
// 3. PİNLER
// =========================================================

// Hafızada kayıtlı pinler varsa onları al, yoksa diziye kaydet
let pinler = JSON.parse(localStorage.getItem(KAMPANYA_KEY)) || [];

// Hafızada favori mekan ID'leri varsa al, yoksa boş bir dizi [] oluştur
let favoriIdler = JSON.parse(localStorage.getItem(FAVORILER_KEY)) || [];

// =========================================================
// 4. ANLIK FİLTRELEME VE SEÇİM DURUMLARI
// =========================================================
let seciliKategori = "Tümü"; // Sol menüden seçilen kategori (Başta hepsi açık)
let maxButce = 500;          // Bütçe çubuğunun anlık değeri
let arananKelime = "";       // Arama kutusuna yazılan kelime
let seciliPinId = null;      // Sağ detay kartı açık olan mekanın ID'si

// =========================================================
// 5. ORTAK HTML ELEMANLARI VE BİLGİ MESAJI FONKSİYONU
// =========================================================
const durumMesaji = document.querySelector("#durum-mesaji");     // Ekranın ortasındaki bildirim kutucuğu
const sagDetayKutu = document.querySelector("#sag-detay-kutu");  // Pine tıklayınca sağda açılan kart
const pinFavoriBtn = document.querySelector("#pin-favori-btn");  // Sağ karttaki favoriye ekleme butonu


function durumYazdir(metin, renk) {
  if (durumMesaji) { 
    durumMesaji.style.display = "block"; // Gizliyse görünür yap
    durumMesaji.textContent = metin;     // İçindeki yazıyı değiştir
    durumMesaji.style.color = renk;      // Yazı rengini ayarla
  }
}
let kayitliKullaniciObj = JSON.parse(localStorage.getItem(KULLANICI_KEY)) || {
  ad: "",
  eposta: "",
  sifre: ""
};
