// Benzerlik hesabı. Hem site (index.html) hem test sayfası (test.html) bunu kullanır.

// agirlik: ölçümün ne kadar önemli olduğu (toplamları 1)
// olcek: bu kadar fark "tamamen farklı" sayılır
const OLCUMLER = {
  sicaklik: { agirlik: 0.4, olcek: 10 }, // °C
  yagis: { agirlik: 0.3, olcek: 10 }, // mm
  ruzgar: { agirlik: 0.2, olcek: 30 }, // km/s
  bulut: { agirlik: 0.1, olcek: 100 }, // puan
};

// İki günü karşılaştırır: 1 = aynı, 0 = tamamen farklı
function benzerlikHesapla(bugun, gun) {
  let ceza = 0;
  for (const [olcum, { agirlik, olcek }] of Object.entries(OLCUMLER)) {
    const fark = Math.abs(bugun[olcum] - gun[olcum]);
    ceza += agirlik * Math.min(fark / olcek, 1);
  }
  return 1 - ceza;
}

// Önceki günler içinden bugüne en çok benzeyeni bulur.
// Günler eskiden yeniye sıralı. ">=" sayesinde eşitlikte daha yeni gün kazanır.
function enBenzerGunuBul(bugun, oncekiGunler) {
  let enIyi = null;
  for (const gun of oncekiGunler) {
    const benzerlik = benzerlikHesapla(bugun, gun);
    if (enIyi === null || benzerlik >= enIyi.benzerlik) {
      enIyi = { gun: gun, benzerlik: benzerlik };
    }
  }
  return enIyi;
}

// 0.8967 -> "%90"
function yuzdeYaz(benzerlik) {
  return "%" + Math.round(benzerlik * 100);
}
