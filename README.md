# Dinamik Restoran ve Kafe Web Sitesi

HTML5, CSS3 ve JavaScript ile geliştirilmiş, ürünlerin JSON dizisinden dinamik olarak
oluşturulduğu responsive restoran web sitesi.

## Özellikler

- Dinamik ürün listesi (`script/products.js`)
- Kategori filtreleme ve metin tabanlı arama
- Sepete ekleme, adet artırma/azaltma ve ürün silme
- Ara toplam, teslimat ve genel toplam hesaplama
- `localStorage` ile sepeti kalıcı saklama
- Kampanya ve duyuru alanı
- Müşteri yorumları, blog ve iletişim bölümleri
- Mobil uyumlu açılır menü, arama ve mini sepet

## Netlify üzerinde yayınlama

1. Projeyi GitHub deposuna gönderin.
2. [Netlify](https://app.netlify.com/) üzerinde **Add new site → Import an existing project** seçin.
3. GitHub deposunu bağlayın.
4. Yayın ayarları:
   - **Build command:** boş bırakın
   - **Publish directory:** `.`
5. **Deploy site** düğmesine basın.

Proje kök dizinindeki `netlify.toml` dosyası yayın klasörünü ve temel güvenlik
başlıklarını otomatik olarak ayarlar.

## İletişim bilgilerini güncelleme

`index.html` içindeki **İletişim** bölümünde yer alan adres, telefon, e-posta ve çalışma
saatlerini kendi işletme bilgilerinizle değiştirebilirsiniz.
