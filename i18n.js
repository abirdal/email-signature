// Turkish interface. The page is written in English; translate() swaps any text or label found below,
// and swaps it back for English. The signature itself is never translated: it holds what you typed.

const TR = {
  "Email Signature": "E-posta İmzası",
  "Feedback": "Geri bildirim",
  "Source ↗": "Kaynak ↗",
  "A signature that looks the same everywhere.": "Her e-postada aynı görünen imza.",
  "Holds up in Outlook, Gmail and Apple Mail. Nothing leaves your browser.": "Outlook, Gmail ve Apple Mail’de bozulmaz. Bilgileriniz tarayıcınızdan çıkmaz.",
  "Name": "Ad soyad",
  "Title": "Unvan",
  "Company": "Şirket",
  "Phone": "Telefon",
  "Email": "E-posta",
  "Website": "Web sitesi",
  "Social": "Sosyal",
  "Username or link": "Kullanıcı adı ya da bağlantı",
  "Icons": "İkonlar",
  "Brand": "Orijinal",
  "Mono": "Tek renk",
  "None": "Yok",
  "Initials": "Baş harfler",
  "Image": "Görsel",
  "Color": "Renk",
  "+1 555 010 0100": "+90 555 010 01 00",
  "example.com": "ornek.com",
  "Emma Clarke": "Can Yılmaz",
  "Operations Manager": "Operasyon Müdürü",
  "emma@example.com": "can@ornek.com",
  "Birdal Studio": "Birdal Stüdyo",
  "Any image": "Herhangi bir görsel",
  "Choose": "Seç",
  "Remove": "Kaldır",
  "More colors": "Diğer renkler",
  "Hue": "Ton",
  "Hex color": "Hex renk kodu",
  "Graphite": "Grafit",
  "Navy": "Lacivert",
  "Forest": "Yeşil",
  "Clay": "Kiremit",
  "Wine": "Bordo",
  "Slate": "Gri",
  "Blue": "Mavi",
  "Steel": "Çelik mavisi",
  "Olive": "Zeytin",
  "Bronze": "Bronz",
  "Plum": "Mor",
  "Preview": "Önizleme",
  "Layout": "Düzen",
  "Classic": "Klasik",
  "Stacked": "Dikey",
  "Compact": "Kompakt",
  "Card": "Kart",
  "Hi Sam, notes from today are in the shared folder. See you on Friday.": "Merhaba Deniz, bugünün notları ortak klasörde. Cuma günü görüşürüz.",
  "Copy signature": "İmzayı kopyala",
  "Copy HTML": "HTML’i kopyala",
  "Copied": "Kopyalandı",
  "Reset": "Sıfırla",
  "Mail app": "E-posta uygulaması",
  "Settings → See all settings → General.": "Ayarlar → Tüm ayarları görüntüle → Genel.",
  "Signature → Create new, then paste.": "İmza → Yeni oluştur, sonra yapıştırın.",
  "Tick “Insert this signature before quoted text…” to drop the “--” line.": "“--” çizgisi gelmesin diye imzayı alıntılanan metnin önüne ekleyen kutuyu işaretleyin.",
  "Scroll down and Save Changes.": "Aşağı inip Değişiklikleri Kaydet’e basın.",
  "Settings → Accounts → Signatures.": "Ayarlar → Hesaplar → İmzalar.",
  "Add signature, paste, then Save.": "Yeni imza ekleyin, yapıştırın ve kaydedin.",
  "Classic Outlook: File → Options → Mail → Signatures.": "Klasik Outlook: Dosya → Seçenekler → Posta → İmzalar.",
  "Mail → Settings → Signatures, then +.": "Mail → Ayarlar → İmzalar, sonra +.",
  "Uncheck “Always match my default message font”.": "Yazı tipini her zaman varsayılanla eşleştiren seçeneğin işaretini kaldırın.",
  "Paste into the signature box.": "İmza kutusuna yapıştırın.",
  "Settings → Apps → Mail → Signature.": "Ayarlar → Uygulamalar → Mail → İmza.",
  "Paste. The style drops at first.": "Yapıştırın. Biçim ilk anda kaybolur.",
  "Shake the phone and tap Undo to bring it back.": "Telefonu sallayıp Geri Al’a dokunun, biçim geri gelir.",
  "Choose an image file.": "Bir görsel dosyası seçin.",
  "Tip: a larger image looks sharper on high-resolution screens.": "İpucu: daha büyük bir görsel, yüksek çözünürlüklü ekranlarda daha net görünür.",
  "Couldn’t open this image. Try a PNG or JPG.": "Bu görsel açılamadı. PNG ya da JPG deneyin.",
  "Too long for Gmail. Try fewer icons or a simpler logo.": "Gmail için fazla uzun. Daha az ikon ya da daha sade bir logo deneyin.",
  "Fill in your details first.": "Önce bilgilerinizi girin.",
  "This doesn’t look like an email address.": "Bu bir e-posta adresine benzemiyor.",
  "This doesn’t look like a phone number.": "Bu bir telefon numarasına benzemiyor.",
  "Couldn’t copy. Select the signature and copy it by hand.": "Kopyalanamadı. İmzayı seçip elle kopyalayın.",
  "Copied. Paste it into your mail app.": "Kopyalandı. E-posta uygulamanıza yapıştırın.",
  "HTML copied.": "HTML kopyalandı.",
};
const EN = Object.fromEntries(Object.entries(TR).map(([en, tr]) => [tr, en]));

let lang = (() => {
  try { return localStorage.getItem("lang") || "en"; } catch { return "en"; }
})();

const t = (en) => (lang === "tr" && TR[en]) || en;
const english = (s) => (s in TR ? s : EN[s]);

function translate() {
  document.documentElement.lang = lang;
  document.title = t("Email Signature");
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode;
    const en = english(node.data.trim());
    if (en && !node.parentElement.closest("#signature")) node.data = t(en);
  }
  for (const name of ["placeholder", "aria-label", "title"])
    for (const el of document.body.querySelectorAll(`[${name}]`)) {
      const en = english(el.getAttribute(name));
      if (en) el.setAttribute(name, t(en));
    }
  const button = document.getElementById("lang");
  button.textContent = lang === "tr" ? "English" : "Türkçe";
  button.lang = lang === "tr" ? "en" : "tr";
}
