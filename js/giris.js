// =========================================================
// 1. KAYIT FORMU VE DOĞRULAMA (RegExp)
// =========================================================
const kayitFormu = document.querySelector("#kayit-formu");
const formMesaj = document.querySelector("#form-mesaj");

if (kayitFormu && formMesaj) {
  kayitFormu.addEventListener("submit", function (e) {
    e.preventDefault(); // Form gönderilince sayfanın yenilenmesini engeller

    const ad = document.querySelector("#kullanici-adi").value.trim();
    const eposta = document.querySelector("#eposta").value.trim().toLowerCase();
    const sifre = document.querySelector("#sifre").value.trim();

    // RegExp şablonları:
    // E-posta: boşluksuz metin + @ + metin + . + metin olmalı
    const epostaDeseni = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // Şifre: en az 1 küçük harf, 1 büyük harf, 1 rakam ve toplamda en az 8 karakter olmalı
    const sifreDeseni = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

    if (ad.length < 3) return Swal.fire("Hata", "Kullanıcı adı en az 3 karakter olmalıdır.", "error");
    if (!epostaDeseni.test(eposta)) return Swal.fire("Geçersiz E-posta", "E-posta formatı hatalı!", "error");
    if (!sifreDeseni.test(sifre)) return Swal.fire("Zayıf Şifre", "En az 8 karakter, 1 büyük harf ve 1 rakam giriniz.", "warning");

    // Doğrulamadan geçerse kullanıcı objesini güncelle ve hafızaya kaydet
    kayitliKullaniciObj = { ad: ad, eposta: eposta, sifre: sifre };
    localStorage.setItem(KULLANICI_KEY, JSON.stringify(kayitliKullaniciObj));

    formMesaj.textContent = "Kayıt başarılı! Hoş geldin " + ad + ".";
    formMesaj.style.color = "green";
    kayitFormu.reset(); // Formdaki tüm kutuları temizle
    Swal.fire("Kayıt Başarılı!", "Bilgiler kaydedildi. Şimdi giriş yapabilirsin.", "success");
  });
}

// =========================================================
// 2. GİRİŞ BÖLÜMÜNÜ AÇMA VE GİRİŞ KONTROLÜ
// =========================================================
const girisAcBtn = document.querySelector("#giris-ac-btn");
const girisBolumu = document.querySelector("#giris-bolumu");
const girisFormu = document.querySelector("#giris-formu");
const girisOnayBtn = document.querySelector("#giris-onay-btn");

// "Zaten Hesabım Var" butonuna basınca gizli giriş formunu açar
if (girisAcBtn && girisBolumu) {
  girisAcBtn.addEventListener("click", function () {
    girisBolumu.style.display = "block";
    if (formMesaj) {
      formMesaj.textContent = "Kayıtlı: " + kayitliKullaniciObj.ad + " / " + kayitliKullaniciObj.sifre;
      formMesaj.style.color = "#2563eb";
    }
  });
}

if (girisFormu) {
  girisFormu.addEventListener("submit", function (e) {
    e.preventDefault(); // Sayfanın yenilenmesini engeller

    if (kalanGirisHakki <= 0) {
      return Swal.fire("Hesap Bloke", "3 kez hatalı giriş yaptınız!", "error");
    }

    const girilenAd = document.querySelector("#giris-ad").value.trim();
    const girilenSifre = document.querySelector("#giris-sifre").value.trim();

    if (girilenAd === kayitliKullaniciObj.ad && girilenSifre === kayitliKullaniciObj.sifre) {
      // Bilgiler doğruysa aktif oturumu kaydet ve ana sayfaya (index.html) yönlendir
      localStorage.setItem("kampus_aktif_kullanici", JSON.stringify(kayitliKullaniciObj));
      Swal.fire("Giriş Başarılı!", "Ana sayfaya yönlendiriliyorsunuz.", "success").then(function () {
        window.location.href = "../index.html";
      });
    } else {
      kalanGirisHakki--; // Hatalı girişte hakkı 1 azaltır
      if (kalanGirisHakki > 0) {
        Swal.fire("Hatalı Giriş", "Kalan deneme hakkınız: " + kalanGirisHakki, "warning");
      } else {
        // Hak biterse butonu pasif (disabled) ve gri yapar
        if (girisOnayBtn) {
          girisOnayBtn.disabled = true;
          girisOnayBtn.style.backgroundColor = "gray";
        }
        Swal.fire("Hesap Bloke Edildi", "3 kez hatalı giriş yaptınız!", "error");
      }
    }
  });
}

// =========================================================
// 3. AKTİF KULLANICI VE HEADER PROFİL BUTONU
// =========================================================
const AKTIF_KEY = "kampus_aktif_kullanici";
const aktifKullanici = JSON.parse(localStorage.getItem(AKTIF_KEY));

const profilLink = document.querySelector("#profil-link");
const profilBtn = document.querySelector("#profil-btn");
const girisBtnAna = document.querySelector(".giris-btn");

// Eğer kullanıcı giriş yapmışsa ana sayfadaki profil butonunu gösterir, "Giriş Yap" butonunu gizler
if (aktifKullanici && profilLink && profilBtn) {
  profilLink.style.display = "inline-block";
  profilBtn.textContent = "👤 " + aktifKullanici.ad;
  if (girisBtnAna) girisBtnAna.parentElement.style.display = "none";
}
