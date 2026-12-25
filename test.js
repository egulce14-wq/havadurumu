// Proje özetindeki elle kontrol örneği
const bugun = { ad: "Bugün", sicaklik: 12, yagis: 0, ruzgar: 22, bulut: 60 };
const pazartesi = { ad: "Pazartesi", sicaklik: 10, yagis: 6, ruzgar: 25, bulut: 90 };
const sali = { ad: "Salı", sicaklik: 13, yagis: 0, ruzgar: 14, bulut: 50 };
const cuma = { ad: "Cuma", sicaklik: 15, yagis: 0, ruzgar: 10, bulut: 10 };

function kontrolEt(testAdi, beklenen, cikan) {
  const satir = document.getElementById("sonuclar").insertRow();
  satir.insertCell().textContent = testAdi;
  satir.insertCell().textContent = beklenen;
  satir.insertCell().textContent = cikan;
  satir.insertCell().textContent = beklenen === cikan ? "Geçti" : "KALDI";
}

kontrolEt("Salı", "%90", yuzdeYaz(benzerlikHesapla(bugun, sali)));
kontrolEt("Cuma", "%75", yuzdeYaz(benzerlikHesapla(bugun, cuma)));
kontrolEt("Pazartesi", "%69", yuzdeYaz(benzerlikHesapla(bugun, pazartesi)));
kontrolEt("En benzer gün", "Salı", enBenzerGunuBul(bugun, [cuma, pazartesi, sali]).gun.ad);

const yeniSali = { ...sali, ad: "Yeni salı" }; // salının kopyası, yalnızca adı farklı
kontrolEt("Eşitlikte yeni gün", "Yeni salı", enBenzerGunuBul(bugun, [sali, yeniSali]).gun.ad);
