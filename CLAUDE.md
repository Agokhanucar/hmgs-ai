# CLAUDE.md — HMGS AI

HMGS (Hukuk Mesleklerine Giriş Sınavı) için yapay zeka destekli sınav hazırlık platformu: soru bankası,
kaynaklı cevap açıklamaları, konu anlatımı ve kullanıcının zayıf konularını takip eden bir sistem.
Proje aynı zamanda bilinçli kurulmuş bir mikroservis mimarisi örneğidir; mimari kararlar `docs/adr/`
altında kayıtlıdır. Kullanıcıyla Türkçe konuş.

## İçerik ilkeleri (pazarlık konusu değil)

- **Hukukta doğruluk kritik.** AI tarafından üretilen her açıklama bir kanun maddesine dayanmalı (RAG)
  ve kaynağını göstermeli (kanun adı + madde numarası). Kaynaksız açıklama üretme/gösterme.
- **Editör onayı olmadan yayın yok.** Sorular önceden üretilir; akış `taslak → onaylı → yayında`.
  Kullanıcıya canlı (on-the-fly) üretilmiş soru gösterilmez.
- İlk hukuk dalı: **Anayasa Hukuku**.

## Mimari

```
Tarayıcı ──HTTP──▶ apps/web (Next.js) ──HTTP──▶ apps/api-gateway (NestJS)
                                                   │ NATS request/response
                     ┌─────────────┬───────────────┼────────────────┐
                     ▼             ▼               ▼                ▼
               auth-service  content-service   ai-service   progress-service
                     │             │               │                │
                 hmgs_auth    hmgs_content     hmgs_ai(+pgvector) hmgs_progress
                     └─────── servisler arası olaylar (NATS events) ───────┘
```

- **Tek giriş noktası:** Tarayıcı yalnızca gateway ile konuşur. Servislerin HTTP portu sadece `/health` içindir.
- **Gateway → servis:** NestJS microservices + NATS, istek/cevap (`client.send`).
- **Servis ↔ servis:** olaylar (`client.emit` / `@EventPattern`), örn. `answer.submitted`, `question.approved`.
  Bir servis başka bir servise senkron istek atmamalı; ihtiyaç duyduğu veriyi olaylarla kendi tarafında tutar.
- **Database-per-service:** Tek Postgres container, her servisin ayrı veritabanı **ve ayrı DB kullanıcısı**
  var (`infra/postgres/init`). Bir servis başka servisin veritabanına bağlanamaz; bunu aşmaya çalışma.
- **Gateway sorumlulukları:** JWT doğrulama, rate limit (`@nestjs/throttler`), CORS, helmet, servis yönlendirme.
  İş kuralı gateway'de yaşamaz.

| Proje            | Yol                         | Port | Sorumluluk                                                           |
| ---------------- | --------------------------- | ---- | -------------------------------------------------------------------- |
| web              | `apps/web`                  | 3000 | Next.js App Router, öğrenci arayüzü + `/admin` (editör/admin paneli) |
| api-gateway      | `apps/api-gateway`          | 4000 | Tek giriş noktası, `/api/v1/*`, `/health` (sistem geneli)            |
| auth-service     | `services/auth-service`     | 4001 | Kullanıcılar, JWT, roller (`student` / `editor` / `admin`)           |
| content-service  | `services/content-service`  | 4002 | Konular, sorular, denemeler, soru onay akışı                         |
| ai-service       | `services/ai-service`       | 4003 | RAG (pgvector), soru üretimi, açıklamalar, Claude API                |
| progress-service | `services/progress-service` | 4004 | Cevaplar, istatistikler, zayıf konu analizi                          |
| contracts        | `libs/contracts`            | —    | Ortak tipler, DTO'lar, mesaj pattern'leri, olay şemaları (zod)       |

Altyapı (`docker-compose.yml`): Postgres 18 + pgvector (5432), Redis 8 (6379), NATS 2 + JetStream (4222, izleme 8222).

## Teknoloji ve sürümler

- Node 24, pnpm 12 (workspace), Nx 23 (görev çalıştırıcı + önbellek), TypeScript 6.
- Backend: NestJS 12 (**ESM**), `@nestjs/microservices` + `@nats-io/transport-node`, Prisma 7 (`prisma-client`
  generator + `@prisma/adapter-pg`), zod 4 (env + contract doğrulama), vitest.
- Frontend: Next.js 16 (App Router, Turbopack), React 19, Mantine 9 (core, hooks, form, notifications, charts,
  dates, spotlight), TanStack Query 5. **Tailwind kullanılmıyor**; stil için Mantine props + CSS Modules.
- Lint: oxlint (kök `.oxlintrc.json`), format: Prettier.
- Yeni paket eklerken pnpm'in minimum yayın yaşı kuralına uy; yeni çıkmış sürüm için istisna ekleme.

## Klasör yapısı

```
apps/
  web/                 Next.js — src/app (rotalar), src/theme, ileride src/features/<özellik>
  api-gateway/         NestJS — src/<modül>/, src/nats (NATS client), src/config/env.ts
services/<ad>-service/
  prisma/schema.prisma Servisin kendi şeması (output: src/generated/prisma, git'e girmez)
  prisma.config.ts     Prisma CLI ayarı (DATABASE_URL .env'den)
  src/main.ts          Hibrit uygulama: NATS dinleyicisi + /health için HTTP
  src/service.ts       SERVICE_NAME (NATS queue group adı da budur)
  src/config/env.ts    zod ile env şeması; geçersiz env'de servis açılmaz
  src/prisma/          PrismaService (global modül)
  src/health/          GET /health + `<servis>.health` mesajı
  src/<modül>/         Özellik modülleri (controller = mesaj handler'ları, service = iş kuralı)
libs/contracts/src/
  messaging/           SERVICE_NAMES, mesaj pattern'leri
  events/              Olay adları + zod payload şemaları
  health/              Health cevap şemaları
docs/adr/              Mimari karar kayıtları (NNNN-baslik.md)
infra/postgres/init/   İlk açılışta çalışan SQL (DB + rol oluşturma)
```

## Kod kuralları

- **Dil:** Kod, tanımlayıcılar, yorumlar, commit mesajları İngilizce. Kullanıcıya görünen metinler (UI,
  hata mesajları) Türkçe. Hukuk terimleri gerekiyorsa tanımlayıcıda İngilizce karşılığı kullan, yorumda Türkçesini ver.
- **ESM:** Backend paketleri `"type": "module"`. Göreli importlarda `.js` uzantısı zorunlu (`./health.service.js`).
  `apps/web` Next.js içinde bundler çözümlemesi kullanır, `@/*` alias'ı `src/*`'yi gösterir.
- **TypeScript:** `strict` + `noUncheckedIndexedAccess`. `any` yasak (`unknown` + daraltma kullan).
- **Contracts:** Servisler arası/gateway–servis arası her mesajın ve olayın şeması `libs/contracts`'ta zod ile
  tanımlanır, tip `z.infer` ile çıkarılır. Servisler birbirinin kodunu import etmez; ortak olan tek şey contracts.
  `libs/contracts` sadece tip/şema/sabit içerir — runtime iş mantığı, Nest veya Prisma bağımlılığı koyma.
- **İsimlendirme:**
  - Mesaj pattern'i: `<servis>.<kaynak>.<eylem>` (örn. `content-service.question.get`).
  - Olay: `<varlık>.<geçmiş-zaman-fiil>` (örn. `answer.submitted`); payload `eventId`, `occurredAt`, `version` içerir.
    Olay şemasını değiştirirken geriye uyumsuzsa `version`'ı artır.
- **Env:** Her uygulamanın `src/config/env.ts` zod şeması var; `ConfigService<Env, true>` ve `{ infer: true }` ile oku.
  `process.env`'e doğrudan erişme (Prisma config hariç). Yeni değişkeni `.env.example`'a da ekle.
- **Veritabanı:** Sadece kendi servisinin Prisma client'ını kullan. Şema değişikliği = `pnpm --filter <proje> prisma:migrate`
  ile migration; migration dosyaları git'e girer. Embedding gibi Prisma'nın desteklemediği tipler için
  `Unsupported("vector(…)")` + raw SQL.
- **Health:** Her yeni dış bağımlılık (Redis, Claude API vb.) servisin `HealthService`'ine kontrol olarak eklenir.
- **Test:** vitest, dosya yanında `*.spec.ts`. İş kuralları birim testiyle gelir; Nest DI'ı gerekmiyorsa sınıfı
  doğrudan `new` ile kur.
- **Frontend:** Veri çekme TanStack Query ile; sunucu durumu için global store kurma. Mantine bileşenlerini tercih et,
  özel stil için CSS Modules. Admin sayfaları `src/app/admin/` altında ve rol kontrolü ile korunur.

## Kimlik doğrulama (ADR-0002)

- Token'ları yalnızca auth-service üretir; gateway global `JwtAuthGuard` ile yerelde doğrular.
  **Her gateway route'u varsayılan olarak korumalı**; herkese açık olanı `@Public()` ile işaretle,
  rol gerekiyorsa `@Roles('editor', 'admin')`. Çağıranı `@CurrentUser()` ile al.
- Tarayıcıda token yok: httpOnly çerezler (`AUTH_COOKIES`). Web'de API çağrıları sadece `apiFetch`
  (`src/lib/api.ts`) ile; 401'de otomatik yeniler. Kullanıcı bilgisi `useCurrentUser()`.
- `src/proxy.ts` sadece yönlendirme (UX) yapar, güvenlik sağlamaz; yetki kontrolü gateway'de kalmalı.
- Servisler NATS hatalarını `rpcError(status, mesaj)` ile atar; gateway `ServiceClient` aynı HTTP koduna çevirir.
  Gelen her NATS payload'ı servis içinde `parsePayload(schema, data)` ile doğrulanır.
- Test hesapları: `pnpm db:seed` (`ogrenci@` / `editor@` / `admin@hmgs.local`, şifre `SEED_PASSWORD`).

## Sorular (content-service)

- **Sadece özgün sorular.** ÖSYM'nin geçmiş sınav soruları telif nedeniyle sisteme alınmaz; soru uydurulup
  "ÖSYM sorusu" diye sunulmaz. Şık sayısı HMGS formatına göre **4 (A–D)**: tek kaynak `OPTION_KEYS` (contracts).
- Kurallar `questionInputSchema`'da (contracts): en az bir dayanak madde (`AY m. N` + aynen alıntı) zorunlu.
- Akış: `draft → approved → published`, `draft/approved → rejected` (sebep zorunlu); düzenleme soruyu `draft`'a döndürür,
  yayındaki soru düzenlenemez. **Dört göz:** yazan kişi kendi sorusunu onaylayamaz.
- Öğrenciye giden soruda (`PracticeQuestionDto`) cevap anahtarı/açıklama yoktur; cevap sunucuda kontrol edilir
  (`practice/answers`) ve content-service `answer.submitted` olayını yayınlar (progress-service dinleyecek).
- Kullanıcılar auth-service'te: content-service yazar/onaylayan için sadece id + ad saklar (servisler arası FK yok).
- Ders/konu yapısı ve örnek sorular: `pnpm db:seed` (content-service seed'i, idempotent).

## Frontend (apps/web)

- **Tasarım:** Ciddi ve güven veren; ana renk `navy`, vurgu `bordo` (madde numaraları, sınav geri sayımı),
  koyu tema lacivert tonlu `dark` paleti. Fontlar: gövde IBM Plex Sans, başlık Source Serif 4, madde no IBM Plex Mono
  (`next/font`, `latin-ext` zorunlu). Hepsi [src/theme/theme.ts](apps/web/src/theme/theme.ts). Önce mobil.
- **URL'ler İngilizce, ekran metinleri Türkçe:** `/dashboard`, `/practice/[subject]`, `/exams`, `/topics`, `/admin/review`,
  `/admin/questions/new`, `/admin/questions/[id]/edit`.
  Öğrenci sayfaları `(student)` route group'unda (URL'de görünmez), hepsi `AppFrame` ile sarılı.
- **Klasörler:** `src/app` sadece rota + metadata (ince sayfalar). Ekranın kendisi `src/features/<özellik>/components/*View.tsx`.
  Her özellikte `queries.ts` (TanStack `queryOptions` / mutation hook'ları, `apiFetch` ile). Tipler `@hmgs/contracts`'tan.
  Birden fazla özelliğin kullandığı parçalar `src/components/`.
- **Örnek veri:** Panel (`features/dashboard/mock.ts`) progress-service gelene kadar örnek veriyle çalışıyor;
  soru çözme ve onay kuyruğu gerçek API'de.
- **Kaynak gösterme:** Bir açıklama gösteren her ekran `LawCitation` ile dayanak maddeyi gösterir.
- **Sunucu/istemci sınırı:** Sunucu bileşeninden Mantine'e `component={Link}` geçilemez; `LinkButton` kullan.

## Komutlar (kökten)

```powershell
pnpm infra:up            # Postgres, Redis, NATS (docker compose up -d --wait)
pnpm dev                 # tüm uygulamalar (contracts önce derlenir, prisma generate otomatik)
pnpm nx dev @hmgs/auth-service   # tek proje
pnpm build | test | lint | typecheck
pnpm db:generate         # tüm Prisma client'larını üret
pnpm infra:reset         # volume'larla birlikte sil (init SQL tekrar çalışır)
```

Nx hedefleri her projenin `package.json` script'lerinden çıkarılır; bağımlılıklar `nx.json` → `targetDefaults`.

## Çalışma kuralları (Claude için)

- Büyük mimari kararlarda (yeni servis, yeni altyapı bileşeni, servis sınırı değişikliği) önce kullanıcıya sor,
  sonra `docs/adr/` altına yeni ADR yaz.
- Bir değişiklikten sonra en az ilgili projenin `typecheck`, `lint` ve `test` hedeflerini çalıştır.
