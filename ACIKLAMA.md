# Proje Açıklaması (kendi notlarım)

Bu dosya, projedeki bölümlerin ne işe yaradığını kendi cümlelerimle anlatmak için.
Sözlüde veya raporda sorulursa buradan bakabilirim.

## Dosyalar

- `index.html` → sayfanın iskeleti. Header, menü, ürünler, hakkımızda,
  yorumlar, iletişim, blog ve footer bölümleri var.
- `styles/styles.css` → tüm görünüm. Renkler, boşluklar, grid düzeni ve mobil
  (responsive) kurallar burada.
- `script/products.js` → ürünlerin tutulduğu dizi. Her ürünün id, ad, kategori,
  açıklama, fiyat, eski fiyat ve resim bilgisi var.
- `script/script.js` → menüyü oluşturma, kategori filtreleme, arama, sepet ve
  iletişim formu işlemleri.
- `netlify.toml` → Netlify'da yayınlarken hangi klasörün yayınlanacağını söyler.

## 1. Header ve menü

- Hamburger menü, arama ve sepet panelleri aynı mantıkla açılıp kapanıyor.
  `panels` dizisinde her buton ve ait olduğu panel tutuluyor.
- `aria-expanded` ile ekran okuyucuya panelin açık mı kapalı mı olduğu söyleniyor.
- Sayfa kaydırıldıkça hangi bölümdeysek o menü linki aktif oluyor
  (`updateCurrentSection`).

## 2. Menü ve dinamik ürünler

- Ürünler HTML'e tek tek yazılmıyor, `products.js` içindeki diziden üretiliyor.
- `renderProducts()` → filtrelenmiş ürünleri `#product-grid` içine basıyor.
- `renderCategoryFilters()` → ürünlerdeki kategorilerden ("Tümü" dahil) butonları
  oluşturuyor.
- `getFilteredProducts()` → kategori ve arama kelimesini birlikte uyguluyor.
  İkisi de uyuyorsa ürün listede kalıyor.
- Arama `normalizeText()` ile küçük harfe çevrilip `includes()` ile bakılıyor.
  Böylece büyük/küçük harf farkı sorun olmuyor.
- `productCard()` → tek bir ürünün kart HTML'ini döndürüyor.

## 3. Sepet

- Sepet `{ id, quantity }` şeklinde bir dizi.
- `localStorage` anahtarı: `restaurant.cart.v1`.
- `saveCart()` her değişiklikten sonra sepeti tarayıcıya yazıyor, `loadCart()`
  sayfa açılınca geri okuyor. Böylece sayfa yenilenince sepet kaybolmuyor.
- `getCartTotals()` → ara toplam, ürün adedi, teslimat ve genel toplamı hesaplıyor.
- 300 TL üzeri siparişte teslimat ücretsiz (`FREE_DELIVERY_THRESHOLD`).
- `addToCart`, `changeQuantity`, `removeFromCart`, `clearCart` fonksiyonları
  sepeti güncelleyip tekrar çiziyor.

## 4. İletişim formu

- `FormData` ile alanlar okunuyor.
- Ad, e-posta ve telefon kontrol ediliyor. Hatalıysa `#contact-status` içine
  Türkçe uyarı yazılıyor.
- Geçerliyse bilgiler `localStorage`'a kaydediliyor.
- `escapeHTML()` → ürün adı veya açıklamasında `<`, `>` gibi karakter olursa
  HTML'in bozulmasını engelliyor.

## 5. Responsive (mobil)

- `@media` sorguları ile küçük ekranda menü hamburger oluyor, grid tek sütuna
  düşüyor, iletişim kartları alt alta geçiyor.
- `overflow-x: hidden` ve `min-width: 0` ile yatay kayma engelleniyor.

## Muhtemel sorular ve kısa cevaplar

**Ürünler neden HTML'de değil de JS'de?**
Tek yerden yönetmek için. Yeni ürün eklemek istersem sadece `products.js`'e
ekliyorum, HTML'e dokunmuyorum.

**Sepet sayfa yenilenince neden kaybolmuyor?**
Çünkü her değişiklikte `localStorage`'a yazıyorum, sayfa açılınca oradan okuyorum.

**Kategori ve arama aynı anda nasıl çalışıyor?**
`getFilteredProducts()` içinde iki koşul var; ürün ancak ikisini de sağlarsa
listede kalıyor.

**`escapeHTML` neden kullandın?**
Ürün adı içinde `<script>` benzeri bir şey olursa sayfanın bozulmaması ve
güvenlik için. Gelen metni HTML olarak değil, düz yazı olarak gösteriyor.

**Teslimat ücreti nasıl hesaplanıyor?**
Ara toplam 0 ise 0, 300 TL'nin altındaysa sabit ücret, 300 TL ve üzerindeyse
ücretsiz.

**Fiyatlar neden `Intl.NumberFormat` ile?**
Türkçe para birimi biçimi (₺, virgül) otomatik ve doğru çıksın diye.
