# ADR-0002: Kimlik doğrulama: JWT + httpOnly çerez

- **Durum:** Kabul edildi
- **Tarih:** 2026-10-22

## Bağlam

Kullanıcılar e-posta ve şifreyle giriş yapacak, üç rol var (`student`, `editor`, `admin`).
Mimaride tarayıcı yalnızca api-gateway ile konuşuyor (ADR-0001). Her istekte kimlik doğrulama
yapılmalı ama gateway'in her istek için auth-service'e NATS üzerinden sorması gecikme ekler ve
auth-service'i tek hata noktası yapar.

## Karar

1. **auth-service tek kimlik otoritesi.** Kullanıcıları, şifre hash'lerini (Argon2id) ve
   yenileme token'larını yalnızca o tutar. Token'ları yalnızca o üretir.
2. **Erişim token'ı: kısa ömürlü JWT (15 dk, HS256).** İçinde `sub`, `email`, `role`, `name` var.
   Gateway imzayı **kendisi** doğrular (global `JwtAuthGuard`); auth-service'e sormaz. Rol kontrolü
   `@Roles()` + `RolesGuard` ile. Varsayılan "korumalı"; herkese açık uç noktalar `@Public()` ile işaretlenir.
3. **Yenileme token'ı: rastgele, opak, 30 gün.** Veritabanında yalnızca SHA-256 hash'i saklanır.
   Her kullanımda iptal edilip yenisi verilir (rotasyon); çıkışta iptal edilir.
4. **Token'lar tarayıcıda httpOnly çerezde.** Gateway yazar; sayfadaki JavaScript okuyamaz.
   - `hmgs_access` (path `/`), `hmgs_refresh` (path `/api/v1/auth`, API'nin geri kalanına gitmez),
   - `hmgs_session` (httpOnly değil, sır içermez): web uygulamasının yönlendirme yapabilmesi için.
   - `SameSite=Lax`, production'da `Secure`.
5. **Web uygulaması token görmez.** `apiFetch` 401 alınca bir kez `/auth/refresh` çağırıp isteği
   tekrarlar. `src/proxy.ts` yalnızca kullanıcı deneyimi için yönlendirme yapar; asıl yetki kontrolü
   her zaman gateway'de.
6. **Doğrulama kuralları tek yerde:** `libs/contracts` içindeki zod şemaları web formunda,
   gateway'de ve auth-service'te aynen kullanılır.

## Sonuçlar

### Artılar

- İstek başına kimlik doğrulama maliyeti ~0: ağ çağrısı yok, auth-service çökse bile mevcut oturumlar
  15 dakika boyunca çalışır.
- XSS ile token çalınamaz (httpOnly). CSRF'e karşı `SameSite=Lax` + JSON gövde.
- Çalınan bir yenileme token'ı bir kez kullanılabilir; gerçek kullanıcı yenilediğinde geçersiz olur.

### Eksiler

- Erişim token'ı iptal edilemez: rolü değişen ya da engellenen kullanıcı en fazla 15 dakika eski
  yetkiyle devam edebilir. Gerekirse token sürüm numarası veya Redis'te engel listesi eklenebilir.
- **HS256 = paylaşılan sır:** auth-service ve gateway aynı `JWT_ACCESS_SECRET`'i biliyor; gateway
  sızarsa token üretilebilir. Daha güçlü seçenek RS256/EdDSA (auth-service özel anahtarla imzalar,
  gateway yalnızca açık anahtarı bilir). Sır yönetimi kurulunca buna geçilecek.
- Yenileme token'ı yeniden kullanımı tespit edildiğinde kullanıcının tüm oturumları kapatılmıyor
  (token ailesi takibi yok). Şimdilik yalnızca o token reddediliyor.
- Web (3000) ve gateway (4000) farklı origin: CORS'ta `credentials: true` ve izinli origin listesi gerekiyor.

## Değerlendirilen alternatifler

1. **Sunucu tarafı oturum (Redis'te session id):** İptal kolay ama her istekte Redis'e sorgu ve
   gateway'e durum ekliyor. JWT + kısa ömür, mikroservis yapısına daha uygun.
2. **Token'ı localStorage'da tutmak:** Kurulumu basit ama XSS'e açık. Reddedildi.
3. **Hazır kimlik sağlayıcı (Keycloak, Auth0, Clerk):** Üretimde ciddi bir seçenek; ama bu projede
   auth-service'in kendisi mimarinin gösterilmek istenen parçası ve dış bağımlılık/maliyet ekliyor.
