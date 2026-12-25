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

// "2026-12-25T14:00" -> "25 Aralık Cuma"
function gunAdi(zaman) {
  return new Date(zaman).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    weekday: "long",
  });
}

// Her saat için tabloya bir satır ekler
function tabloyuYaz(saatlik) {
  const govde = document.getElementById("satirlar");

  for (let i = 0; i < saatlik.time.length; i++) {
    const zaman = saatlik.time[i];
    const satir = govde.insertRow();

    satir.insertCell().textContent = gunAdi(zaman);
    satir.insertCell().textContent = zaman.slice(11); // "14:00"
    satir.insertCell().textContent = saatlik.apparent_temperature[i];
    satir.insertCell().textContent = saatlik.precipitation[i];
    satir.insertCell().textContent = saatlik.wind_speed_10m[i];
    satir.insertCell().textContent = saatlik.cloud_cover[i];
  }
}

// Program buradan başlar
async function basla() {
  const durum = document.getElementById("durum");
  try {
    const veri = await veriyiGetir();
    console.log(veri); // ham veriyi tarayıcının konsolunda görmek için
    tabloyuYaz(veri.hourly);
    durum.textContent = veri.hourly.time.length + " saatlik veri geldi.";
  } catch (hata) {
    console.error(hata);
    durum.textContent = "Veri alınamadı: " + hata.message;
  }
}

basla();
