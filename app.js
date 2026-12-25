// Antalya'nın koordinatları
const ENLEM = 36.89;
const BOYLAM = 30.7;

// İstek adresini parça parça kuruyoruz
const parametreler = new URLSearchParams({
  latitude: ENLEM,
  longitude: BOYLAM,
  hourly: "apparent_temperature,precipitation,wind_speed_10m,cloud_cover",
  past_days: 10, // bugünden önceki 10 gün
  forecast_days: 1, // yalnızca bugün
  timezone: "auto", // saatler Antalya saatiyle gelsin
});
const ADRES = "https://api.open-meteo.com/v1/forecast?" + parametreler;

// Veriyi internetten ister, JavaScript nesnesi olarak döndürür
async function veriyiGetir() {
  const cevap = await fetch(ADRES);
  if (!cevap.ok) {
    throw new Error("Sunucu " + cevap.status + " koduyla cevap verdi");
  }
  return cevap.json();
}

// "2026-12-25" -> "25 Aralık Cuma"
function gunAdi(tarih) {
  return new Date(tarih + "T12:00").toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    weekday: "long",
  });
}

// Günü özetlerken baktığımız aralık (öneri, değiştirip deneyebilirsin)
const BASLANGIC_SAATI = 8;
const BITIS_SAATI = 20;

function toplam(sayilar) {
  let sonuc = 0;
  for (const sayi of sayilar) {
    sonuc += sayi;
  }
  return sonuc;
}

function ortalama(sayilar) {
  return toplam(sayilar) / sayilar.length;
}

// Saatlik veriyi alır, her gün için tek satırlık özet döndürür
function gunlereOzetle(saatlik) {
  // 1) Saatleri günlerine göre grupla: { "2026-12-25": { sicaklik: [...], ... }, ... }
  const gunler = {};

  for (let i = 0; i < saatlik.time.length; i++) {
    const [tarih, saatYazisi] = saatlik.time[i].split("T"); // "2026-12-25", "14:00"
    const saat = Number(saatYazisi.slice(0, 2));

    // 09:00'daki yağış 08.00-09.00 arasında yağandır.
    // Bu yüzden 8'i almıyoruz, 20'yi alıyoruz: tam 12 saat.
    if (saat <= BASLANGIC_SAATI || saat > BITIS_SAATI) {
      continue;
    }

    if (!gunler[tarih]) {
      gunler[tarih] = { sicaklik: [], yagis: [], ruzgar: [], bulut: [] };
    }
    gunler[tarih].sicaklik.push(saatlik.apparent_temperature[i]);
    gunler[tarih].yagis.push(saatlik.precipitation[i]);
    gunler[tarih].ruzgar.push(saatlik.wind_speed_10m[i]);
    gunler[tarih].bulut.push(saatlik.cloud_cover[i]);
  }

  // 2) Her grubu tek özete indir: yağışta toplam, diğerlerinde ortalama
  return Object.entries(gunler).map(([tarih, gun]) => ({
    tarih: tarih,
    sicaklik: ortalama(gun.sicaklik),
    yagis: toplam(gun.yagis),
    ruzgar: ortalama(gun.ruzgar),
    bulut: ortalama(gun.bulut),
  }));
}

// Her gün için tabloya bir satır ekler, en benzer günü vurgular
function tabloyuYaz(gunler, bugun, enBenzerGun) {
  const govde = document.getElementById("satirlar");

  for (const gun of gunler) {
    const satir = govde.insertRow();

    satir.insertCell().textContent = gunAdi(gun.tarih);
    satir.insertCell().textContent = gun.sicaklik.toFixed(1); // virgülden sonra 1 basamak
    satir.insertCell().textContent = gun.yagis.toFixed(1);
    satir.insertCell().textContent = gun.ruzgar.toFixed(1);
    satir.insertCell().textContent = gun.bulut.toFixed(0);
    satir.insertCell().textContent =
      gun === bugun ? "bugün" : yuzdeYaz(benzerlikHesapla(bugun, gun));

    if (gun === enBenzerGun) {
      satir.classList.add("en-benzer"); // görünümü style.css'te
    }
  }
}

// Program buradan başlar
async function basla() {
  const durum = document.getElementById("durum");
  try {
    const veri = await veriyiGetir();
    console.log(veri); // ham veriyi tarayıcının konsolunda görmek için
    const gunler = gunlereOzetle(veri.hourly);
    const bugun = gunler[gunler.length - 1]; // son satır bugün
    const oncekiGunler = gunler.slice(0, -1); // sonuncu hariç hepsi

    const enBenzer = enBenzerGunuBul(bugun, oncekiGunler);
    tabloyuYaz(gunler, bugun, enBenzer.gun);
    durum.textContent =
      "Bugün en çok " + gunAdi(enBenzer.gun.tarih) + " gününe benziyor (" +
      yuzdeYaz(enBenzer.benzerlik) + ").";
  } catch (hata) {
    console.error(hata);
    durum.textContent = "Veri alınamadı: " + hata.message;
  }
}

basla();
