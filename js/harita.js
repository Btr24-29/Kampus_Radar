// =========================================================
// 1. HARİTA KURULUMU VE HARİTAYA TIKLAYARAK PİN EKLEME
// =========================================================
let harita = null;      // Leaflet harita nesnesini tutacak
let markerGrubu = null; // Tüm pinleri tek bir katmanda tutar; filtrelemede toplu temizlemeyi kolaylaştırır

const haritaAlani = document.querySelector("#harita");

// Eğer sayfada #harita kutusu varsa ve Leaflet (L) kütüphanesi yüklendiyse çalıştır
if (haritaAlani && typeof L !== "undefined") {
  // Haritanın İstanbul dışına kaymasını engeller
  const istanbulSinirlari = [
    [40.80, 28.50],
    [41.35, 29.45]
  ];

  // Haritayı #harita div'inin içine oluşturur
  harita = L.map("harita", {
    center: [41.02, 28.85],      // Açılışta odaklanacağı koordinat
    zoom: 11,                    // Başlangıç yakınlaştırma seviyesi
    minZoom: 11,                 // Bundan daha fazla uzaklaştırılamaz
    maxBounds: istanbulSinirlari, // Sınırlar dışına çıkılamaz
    zoomControl: false           // Sol üstteki + / - butonlarını gizle
  });

  // OpenStreetMap'ten ücretsiz harita görsellerini yükler
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap"
  }).addTo(harita);

  // Boş bir pin katmanı (grubu) oluşturup haritaya ekle
  markerGrubu = L.layerGroup().addTo(harita);

  // Haritada boş bir yere tıklandığında pin ekleme düzeneği
  harita.on("click", function (e) {
    const tiklananLat = e.latlng.lat; // Tıklanan noktanın enlemi
    const tiklananLng = e.latlng.lng; // Tıklanan noktanın boylamı

    // 1. ADIM: Mekan Adı
    Swal.fire({
      title: "Yeni Mekan Ekle (1/3)",
      input: "text",
      inputPlaceholder: "Mekan Adı (Örn: Kampüs Kafe)",
      showCancelButton: true,
      confirmButtonText: "İleri",
      cancelButtonText: "İptal",
      icon: "info",
      heightAuto: false // SweetAlert açıldığında haritanın boyutunun bozulmasını engeller
    }).then(function (adSonuc) {
      // Kullanıcı iptale bastıysa veya boş bıraktıysa işlemi durdur
      if (!adSonuc.isConfirmed || adSonuc.value.trim() === "") return;

      // 2. ADIM: Kampanya Adı ve Kategori Seçimi
      Swal.fire({
        title: "Kampanya ve Kategori (2/3)",
        heightAuto: false,
        html:
          '<input id="swal-kampanya" class="swal2-input" placeholder="Kampanya (Örn: Tavuk Pilav)">' +
          '<select id="swal-kategori" class="swal2-input">' +
          '  <option value="Tavuk">Tavuk</option>' +
          '  <option value="Pizza">Pizza</option>' +
          '  <option value="Tatlı">Tatlı</option>' +
          '  <option value="Burger">Burger</option>' +
          '  <option value="Döner">Döner</option>' +
          '  <option value="Pide">Pide</option>' +
          '  <option value="Köfte">Köfte</option>' +
          '  <option value="Tost & Sandviç">Tost & Sandviç</option>' +
          '</select>',
        showCancelButton: true,
        confirmButtonText: "İleri",
        cancelButtonText: "İptal",
        // İleri'ye basıldığında pencere içindeki 2 kutunun değerlerini alıp döndürür
        preConfirm: function () {
          return {
            kampanya: document.querySelector("#swal-kampanya").value.trim(),
            kategori: document.querySelector("#swal-kategori").value
          };
        }
      }).then(function (bilgiSonuc) {
        if (!bilgiSonuc.isConfirmed || bilgiSonuc.value.kampanya === "") return;

        // 3. ADIM: Fiyat Girişi
        Swal.fire({
          title: "Fiyat (3/3)",
          input: "number",
          inputPlaceholder: "Örn: 150",
          showCancelButton: true,
          confirmButtonText: "Haritaya Pinle",
          heightAuto: false,
          cancelButtonText: "İptal"
        }).then(function (fiyatSonuc) {
          const fiyat = Number(fiyatSonuc.value);
          // Sayı değilse veya 0'dan küçük/eşitse durdur
          if (!fiyatSonuc.isConfirmed || isNaN(fiyat) || fiyat <= 0) return;

          // Yeni mekan objesini oluştur
          const yeniPin = {
            id: Date.now(), // O anki milisaniye zaman damgası (her zaman benzersiz olur)
            mekan: adSonuc.value.trim(),
            kampanya: bilgiSonuc.value.kampanya,
            kategori: bilgiSonuc.value.kategori,
            fiyat: fiyat,
            lat: tiklananLat,
            lng: tiklananLng,
            tarih: new Date().toLocaleDateString("tr-TR") // Bugünün tarihi (Örn: 18.12.2026)
          };

          pinler.push(yeniPin);                                       // Dizinin sonuna ekle
          localStorage.setItem(KAMPANYA_KEY, JSON.stringify(pinler)); // Hafızaya kaydet
          pinleriCiz();                                               // Haritayı yenile
          sagKartiAc(yeniPin);                                        // Eklenen mekanın detayını aç
          durumYazdir("'" + yeniPin.mekan + "' haritaya pinlendi ve kaydedildi!", "green");
        });
      });
    });
  });

  // Sayfa ilk yüklendiğinde mevcut pinleri haritaya çiz
  pinleriCiz();
}

// =========================================================
// 2. KATEGORİYE ÖZEL İKON VE PİNLERİ ÇİZME FONKSİYONU
// =========================================================
function kategoriIkonuGetir(kategori) {
  let emoji = "📍";     // Bilinmeyen kategori olursa varsayılan emoji
  let renk = "#2563eb"; // Varsayılan mavi renk

  if (kategori === "Tavuk") { emoji = "🍗"; renk = "#f59e0b"; }
  else if (kategori === "Pizza") { emoji = "🍕"; renk = "#ef4444"; }
  else if (kategori === "Tatlı") { emoji = "🍩"; renk = "#ec4899"; }
  else if (kategori === "Burger") { emoji = "🍔"; renk = "#d97706"; }
  else if (kategori === "Döner") { emoji = "🥙"; renk = "#16a34a"; }
  else if (kategori === "Pide") { emoji = "🥖"; renk = "#ea580c"; }
  else if (kategori === "Köfte") { emoji = "🍖"; renk = "#991b1b"; }
  else if (kategori === "Tost & Sandviç") { emoji = "🥪"; renk = "#0284c7"; }

  // L.divIcon: Standart mavi damla pin yerine kendi HTML/CSS yuvarlak kutumuzu çizer
  return L.divIcon({
    className: "ozel-pin",
    html: '<div style="' +
      'background-color: ' + renk + ';' +
      'width: 34px; height: 34px;' +
      'border-radius: 50%;' +
      'border: 3px solid white;' +
      'box-shadow: 0 4px 10px rgba(0,0,0,0.35);' +
      'display: flex; align-items: center; justify-content: center;' +
      'font-size: 17px;' +
      '">' + emoji + '</div>',
    iconSize: [34, 34],  // Kutunun genişlik-yüksekliği
    iconAnchor: [17, 17] // Tam ortasından harita noktasına sabitlenir
  });
}

function pinleriCiz() {
  if (!harita || !markerGrubu) return;

  markerGrubu.clearLayers(); // Önce haritadaki tüm eski pinleri temizle
  let gorunenSayisi = 0;

  for (let i = 0; i < pinler.length; i++) {
    const pin = pinler[i];

    // 3 filtre kuralını kontrol et (hepsi true ise mekan gösterilir)
    const kategoriUygun = (seciliKategori === "Tümü" || pin.kategori === seciliKategori);
    const butceUygun = (pin.fiyat <= maxButce);
    const aramaMetni = (pin.mekan + " " + pin.kampanya + " " + pin.kategori).toLowerCase();
    const aramaUygun = (arananKelime === "" || aramaMetni.includes(arananKelime));

    if (kategoriUygun && butceUygun && aramaUygun) {
      gorunenSayisi++;
      // Özel ikonuyla beraber marker'ı oluşturup katmana ekle
      const marker = L.marker([pin.lat, pin.lng], {
        icon: kategoriIkonuGetir(pin.kategori)
      }).addTo(markerGrubu);

      // Pine tıklandığında sağ detay kartını aç veya zaten o pin açıksa kapat
      marker.on("click", function () {
        if (seciliPinId === pin.id && sagDetayKutu.style.display === "block") {
          sagDetayKutu.style.display = "none";
          seciliPinId = null;
        } else {
          sagKartiAc(pin);
        }
      });
    }
  }

  return gorunenSayisi; // Durum mesajında "3 mekan gösteriliyor" demek için sayıyı geri döndür
}

// =========================================================
// 3. SAĞ DETAY KARTI: AÇMA, KAPATMA, FAVORİ VE SİLME
// =========================================================
function sagKartiAc(pin) {
  if (!sagDetayKutu) return;

  seciliPinId = pin.id; // Şu an seçili olan pinin ID'sini güncelle

  // Sağ karttaki yazıları seçilen mekanın bilgileriyle doldur
  document.querySelector("#detay-mekan-adi").textContent = pin.mekan;
  document.querySelector("#detay-kategori").textContent = pin.kategori;
  document.querySelector("#detay-fiyat").textContent = pin.fiyat + " TL";
  document.querySelector("#detay-kampanya").textContent = pin.kampanya;
  document.querySelector("#detay-tarih").textContent = pin.tarih;

  // Google Haritalar yol tarifi linkini bu mekanın koordinatlarıyla güncelle
  const yolTarifiLink = document.querySelector("#yol-tarifi-link");
  if (yolTarifiLink) {
    yolTarifiLink.href = "https://www.google.com/maps?q=" + pin.lat + "," + pin.lng;
  }

  // Bu mekan favorilerde mi diye kontrol edip butonun rengini ve yazısını ayarla
  if (favoriIdler.includes(pin.id)) {
    pinFavoriBtn.textContent = "★ Favorilerde";
    pinFavoriBtn.style.backgroundColor = "#fef08a";
  } else {
    pinFavoriBtn.textContent = "☆ Favorilere Ekle";
    pinFavoriBtn.style.backgroundColor = "white";
  }

  sagDetayKutu.style.display = "block"; // Kartı görünür yap
}

// Sağ karttaki X (Kapat) butonu
const sagKapatBtn = document.querySelector("#sag-kapat-btn");
if (sagKapatBtn) {
  sagKapatBtn.addEventListener("click", function () {
    sagDetayKutu.style.display = "none";
    seciliPinId = null;
  });
}

// Favorilere Ekle / Çıkar butonu
if (pinFavoriBtn) {
  pinFavoriBtn.addEventListener("click", function () {
    if (seciliPinId === null) return;

    if (favoriIdler.includes(seciliPinId)) {
      // Zaten favorideyse: filter() ile bu ID dışındakileri bırakıp listeden çıkar
      favoriIdler = favoriIdler.filter(function (id) { return id !== seciliPinId; });
      pinFavoriBtn.textContent = "☆ Favorilere Ekle";
      pinFavoriBtn.style.backgroundColor = "white";
      durumYazdir("Mekan favorilerden çıkarıldı.", "#2563eb");
    } else {
      // Favoride değilse: push() ile listeye ekle
      favoriIdler.push(seciliPinId);
      pinFavoriBtn.textContent = "★ Favorilerde";
      pinFavoriBtn.style.backgroundColor = "#fef08a";
      durumYazdir("Mekan favorilere eklendi!", "green");
    }

    localStorage.setItem(FAVORILER_KEY, JSON.stringify(favoriIdler));
  });
}

// Pini Sil butonu
const pinSilBtn = document.querySelector("#pin-sil-btn");
if (pinSilBtn) {
  pinSilBtn.addEventListener("click", function () {
    if (seciliPinId === null) return;

    // Seçili pin dışındaki tüm pinleri ve favorileri yeni diziye al (seçili olan silinmiş olur)
    pinler = pinler.filter(function (p) { return p.id !== seciliPinId; });
    favoriIdler = favoriIdler.filter(function (id) { return id !== seciliPinId; });

    localStorage.setItem(KAMPANYA_KEY, JSON.stringify(pinler));
    localStorage.setItem(FAVORILER_KEY, JSON.stringify(favoriIdler));

    sagDetayKutu.style.display = "none";
    seciliPinId = null;
    pinleriCiz(); // Haritayı yeniden çiz
    durumYazdir("Pin haritadan ve hafızadan silindi.", "#ef4444");
  });
}

// =========================================================
// 4. SOL MENÜ FİLTRELERİ, ARAMA VE ÜST AÇILIR KUTULAR
// =========================================================
// Bütçe çubuğu (slider) sürüklenirken anlık çalışır
const butceSlider = document.querySelector("#butce-slider");
const butceDeger = document.querySelector("#butce-deger");
if (butceSlider && butceDeger) {
  butceSlider.addEventListener("input", function () {
    maxButce = Number(butceSlider.value);
    butceDeger.textContent = maxButce + "TL";
    const adet = pinleriCiz();
    durumYazdir("Maks. " + maxButce + " TL için " + adet + " mekan gösteriliyor.", "#2563eb");
  });
}

// Kategori butonları tıklama olayı
const kategoriButonlari = document.querySelectorAll(".kategori-btn");
for (let i = 0; i < kategoriButonlari.length; i++) {
  kategoriButonlari[i].addEventListener("click", function () {
    const tiklananKategori = this.textContent.trim();

    if (seciliKategori === tiklananKategori) {
      // Zaten seçili olan kategoriye tekrar tıklanırsa filtreyi kaldır ("Tümü")
      seciliKategori = "Tümü";
      this.classList.remove("kategori-aktif");
    } else {
      // Önce diğer butonların aktif stilini kaldır, sonra tıklananı aktif yap
      for (let j = 0; j < kategoriButonlari.length; j++) {
        kategoriButonlari[j].classList.remove("kategori-aktif");
      }
      seciliKategori = tiklananKategori;
      this.classList.add("kategori-aktif");
    }

    const adet = pinleriCiz();
    durumYazdir("Kategori: " + seciliKategori + " (" + adet + " mekan)", "#2563eb");
  });
}

// Üst Arama Kutusu
const aramaKutusu = document.querySelector("#arama-kutusu");
const aramaSonuclari = document.querySelector("#arama-sonuclari");

if (aramaKutusu && aramaSonuclari) {
  aramaKutusu.addEventListener("input", function () {
    const aranan = aramaKutusu.value.trim().toLowerCase();
    aramaSonuclari.innerHTML = "";

    if (aranan === "") {
      aramaSonuclari.style.display = "none";
      arananKelime = "";
      pinleriCiz();
      return;
    }

    const eslesenler = [];
    for (let i = 0; i < pinler.length; i++) {
      const metin = (pinler[i].mekan + " " + pinler[i].kampanya + " " + pinler[i].kategori).toLowerCase();
      if (metin.includes(aranan)) {
        eslesenler.push(pinler[i]);
      }
    }

    aramaSonuclari.style.display = "block";

    if (eslesenler.length === 0) {
      const bosLi = document.createElement("li");
      bosLi.textContent = "Sonuç bulunamadı.";
      bosLi.style.padding = "10px";
      bosLi.style.color = "#ef4444";
      aramaSonuclari.appendChild(bosLi);
      return;
    }

    for (let i = 0; i < eslesenler.length; i++) {
      const pin = eslesenler[i];
      const li = document.createElement("li");
      li.textContent = "📍 " + pin.mekan + " - " + pin.kampanya + " (" + pin.fiyat + " TL)";
      li.style.cssText = "padding: 10px; cursor: pointer; border-radius: 8px; font-weight: bold;";

      li.addEventListener("mouseover", function () { li.style.backgroundColor = "#e2e8f0"; });
      li.addEventListener("mouseout", function () { li.style.backgroundColor = "white"; });

      // Arama sonucuna tıklanınca haritayı o mekana uçur (setView) ve detay kartını aç
      li.addEventListener("click", function () {
        if (harita) harita.setView([pin.lat, pin.lng], 14);
        sagKartiAc(pin);
        aramaSonuclari.style.display = "none";
        aramaKutusu.value = pin.mekan;
        durumYazdir("'" + pin.mekan + "' konumuna gidildi.", "green");
      });

      aramaSonuclari.appendChild(li);
    }
  });
}

// Logoya tıklanınca tüm filtreleri sıfırla
const logoBtn = document.querySelector("#logo-btn");
if (logoBtn) {
  logoBtn.addEventListener("click", function () {
    seciliKategori = "Tümü";
    arananKelime = "";
    maxButce = 1000;
    if (butceSlider) butceSlider.value = 1000;
    if (butceDeger) butceDeger.textContent = "1000TL";
    if (aramaKutusu) aramaKutusu.value = "";
    for (let i = 0; i < kategoriButonlari.length; i++) {
      kategoriButonlari[i].classList.remove("kategori-aktif");
    }
    pinleriCiz();
    durumYazdir("Tüm filtreler sıfırlandı.", "#2563eb");
  });
}

// Bildirimler Açılır Kutusu
const bildirimBtn = document.querySelector("#bildirim-btn");
const bildirimKutu = document.querySelector("#bildirim-kutu");
const bildirimListe = document.querySelector("#bildirim-liste");

const favoriBtn = document.querySelector("#favori-btn");
const favoriKutu = document.querySelector("#favori-kutu");
const favoriListe = document.querySelector("#favori-liste");

if (bildirimBtn && bildirimKutu && bildirimListe) {
  bildirimBtn.addEventListener("mouseover", function () { bildirimBtn.style.backgroundColor = "#fef08a"; });
  bildirimBtn.addEventListener("mouseout", function () { bildirimBtn.style.backgroundColor = "white"; });

  bildirimBtn.addEventListener("click", function () {
    if (favoriKutu) favoriKutu.style.display = "none"; // Diğer kutu açıksa kapat

    if (bildirimKutu.style.display === "block") {
      bildirimKutu.style.display = "none";
      return;
    }

    bildirimListe.innerHTML = "";
    const ozetLi = document.createElement("li");
    ozetLi.textContent = "📍 Haritada toplam " + pinler.length + " aktif mekan kampanyası var!";
    ozetLi.style.cursor = "default";
    bildirimListe.appendChild(ozetLi);

    // slice(-3).reverse(): Dizinin son 3 elemanını alır ve en yenisi üstte olacak şekilde ters çevirir
    const sonEklenenler = pinler.slice(-3).reverse();
    for (let i = 0; i < sonEklenenler.length; i++) {
      const p = sonEklenenler[i];
      const yeniLi = document.createElement("li");
      yeniLi.textContent = "🔥 " + p.mekan + " - " + p.kampanya + " (" + p.fiyat + " TL)";
      yeniLi.addEventListener("click", function () {
        if (harita) harita.setView([p.lat, p.lng], 14);
        sagKartiAc(p);
        bildirimKutu.style.display = "none";
        durumYazdir("'" + p.mekan + "' konumuna gidildi.", "green");
      });
      bildirimListe.appendChild(yeniLi);
    }

    bildirimKutu.style.display = "block";
  });
}

// Favoriler Açılır Kutusu
if (favoriBtn && favoriKutu && favoriListe) {
  favoriBtn.addEventListener("mouseover", function () { favoriBtn.style.backgroundColor = "#fef08a"; });
  favoriBtn.addEventListener("mouseout", function () { favoriBtn.style.backgroundColor = "white"; });

  favoriBtn.addEventListener("click", function () {
    if (bildirimKutu) bildirimKutu.style.display = "none";

    if (favoriKutu.style.display === "block") {
      favoriKutu.style.display = "none";
      return;
    }

    favoriListe.innerHTML = "";

    if (favoriIdler.length === 0) {
      const bosLi = document.createElement("li");
      bosLi.textContent = "Henüz favori mekan eklemediniz.";
      bosLi.style.color = "#64748b";
      bosLi.style.cursor = "default";
      favoriListe.appendChild(bosLi);
    } else {
      for (let i = 0; i < pinler.length; i++) {
        const pin = pinler[i];
        if (favoriIdler.includes(pin.id)) {
          const favLi = document.createElement("li");
          favLi.textContent = "★ " + pin.mekan + " (" + pin.fiyat + " TL)";
          favLi.addEventListener("click", function () {
            if (harita) harita.setView([pin.lat, pin.lng], 14);
            sagKartiAc(pin);
            favoriKutu.style.display = "none";
            durumYazdir("'" + pin.mekan + "' konumuna gidildi.", "green");
          });
          favoriListe.appendChild(favLi);
        }
      }
    }

    favoriKutu.style.display = "block";
  });
}

// Sol Paneli Aç / Kapat (Ok Butonu)
const panelOkBtn = document.querySelector("#panel-ok-btn");
const solPanelKutu = document.querySelector("#sol-panel-kutu");
const solPanelIcerik = document.querySelector("#sol-panel-icerik");

if (panelOkBtn && solPanelKutu && solPanelIcerik) {
  panelOkBtn.addEventListener("click", function () {
    const kapaliMi = solPanelIcerik.style.display === "none";

    if (kapaliMi) {
      // Panel kapalıysa aç: eski kart görünümünü geri ver
      solPanelIcerik.style.display = "block";
      solPanelKutu.style.width = "280px";
      solPanelKutu.style.padding = "18px";
      solPanelKutu.style.background = "rgba(255, 255, 255, 0.96)";
      solPanelKutu.style.border = "1px solid #e2e8f0";
      solPanelKutu.style.boxShadow = "0 10px 28px rgba(15, 23, 42, 0.12)";
      panelOkBtn.textContent = "◀";
    } else {
      // Panel açıksa kapat: kutuyu şeffaf yap, sadece ok butonu görünsün
      solPanelIcerik.style.display = "none";
      solPanelKutu.style.width = "auto";
      solPanelKutu.style.padding = "0";
      solPanelKutu.style.background = "transparent";
      solPanelKutu.style.border = "none";
      solPanelKutu.style.boxShadow = "none";
      panelOkBtn.textContent = "▶";
    }
  });
}
