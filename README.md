# ASTRA MOTORS

Proje, tek HTML dosyasından ayrı HTML, CSS ve JavaScript dosyalarına ayrılmıştır.

## Dosya yapısı

- `index.html` — Sayfa iskeleti ve tüm sayfaların ortak dil seçici alanları
- `css/styles.css` — Tüm stiller, Gece Moru teması ve responsive tasarım
- `js/data.js` — Motosiklet ve ekipman verileri
- `js/app.js` — Sayfa davranışları, filtreleme, kartlar, modal, tema ve ortak dil menüsünün sayfalar arasında taşınması
- `js/google-translate.js` — Google Translate başlatma, dil tercihini kaydetme ve orijinal dile dönme
- `js/language-picker.js` — Dil seçici etkileşimleri
- `js/rates.js` — Döviz kurlarını yenileme tetikleyicisi

## Çalıştırma

Projeyi bir yerel web sunucusu üzerinden açman önerilir. Örneğin proje klasöründe terminal açıp `python -m http.server 8000` komutunu çalıştır ve tarayıcıdan `http://localhost:8000` adresine git.

Dil çevirisi Google Translate'in çevrimiçi bileşenini kullanır; çeviri için internet bağlantısı ve Google Translate betiğine erişim gerekir. Dil tercihi tarayıcıda saklanır ve ana sayfa, modeller ve ekipmanlar arasında korunur.

## Bağlantı ve sayfa durumu denetimi

Ürün bağlantılarında sorun olmadığını hızlıca kontrol etmek için proje klasöründe:

```bash
node scripts/check-links.js
```

Bu komut 39 motosiklet ve 44 ekipman kaydının bağlantı biçimini, HTTPS kullanımını ve ürün/model detay yolu bulunmasını denetler. Harici sitelerin o an erişilebilir olup olmadığını ayrıca tarayıcıdan kontrol etmek gerekir.

Google Translate Türkçeye dönerken sayfanın açık bölümünü korumak için bölüm ve ekipman kategorisi URL hash'inde de saklanır. Böylece tam sayfa yenilense bile kullanıcı aynı sayfa ve kategoride kalır.
