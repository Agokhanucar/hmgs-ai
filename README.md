# HMGS AI

Hukuk Mesleklerine Giriş Sınavı (HMGS) için yapay zeka destekli sınav hazırlık platformu: soru bankası,
kanun maddesine dayalı ve kaynaklı cevap açıklamaları, konu anlatımı ve zayıf konu takibi.

Mikroservis mimarisi: Next.js arayüz → NestJS API gateway → NATS üzerinden haberleşen dört servis
(auth, content, ai, progress), her biri kendi veritabanıyla. Ayrıntılar: [CLAUDE.md](CLAUDE.md),
mimari kararlar: [docs/adr](docs/adr/README.md).

## Durum

Aktif geliştirme aşamasında. İlk hukuk dalı Anayasa Hukuku.

**Çalışanlar**

- E-posta/şifre ile giriş; JWT'ler httpOnly çerezlerde, süresi dolunca otomatik yenileme
- Rol tabanlı yetkilendirme (öğrenci / editör / admin); gateway'de her route varsayılan olarak korumalı
- Soru bankası ve editör onay akışı: `taslak → onaylı → yayında`, ret sebebi zorunlu, **dört göz** ilkesi
  (soruyu yazan kişi kendi sorusunu onaylayamaz)
- Her soruda en az bir dayanak kanun maddesi (madde no + aynen alıntı) zorunlu
- Soru çözme: cevap anahtarı tarayıcıya hiç gitmez, cevap sunucuda kontrol edilir ve `answer.submitted` olayı yayınlanır
- Gateway, rate limit, servis sağlık kontrolleri; servisler arası sözleşmeler zod ile, birim testleri Vitest ile

**Sırada**

- ai-service: pgvector ile RAG, kanun maddesine dayalı ve kaynaklı açıklamalar
- progress-service: cevap istatistikleri ve zayıf konu analizi (öğrenci paneli şimdilik örnek veriyle çalışıyor)

## Gereksinimler

- Node.js 24+
- pnpm 12+ (`corepack enable` ya da `npm i -g pnpm`)
- Docker Desktop (Windows'ta WSL2 backend)

## Kurulum

PowerShell'de, proje kökünde:

```powershell
# 1. Bağımlılıklar
pnpm install

# 2. Ortam dosyaları (her uygulamada .env.example -> .env)
Get-ChildItem -Path apps,services -Filter .env.example -Recurse -Depth 1 |
  ForEach-Object { Copy-Item $_.FullName (Join-Path $_.DirectoryName '.env') }

# 3. Altyapı: Postgres (pgvector), Redis, NATS
pnpm infra:up

# 4. Veritabanı tabloları ve test hesapları
pnpm db:generate
pnpm db:migrate
pnpm db:seed

# 5. Hepsini geliştirme modunda başlat
pnpm dev
```

http://localhost:3000/login adresinden test hesaplarıyla giriş yapabilirsin (şifre `HmgsTest123`,
`SEED_PASSWORD` ile değişir):

| Rol     | E-posta              | Görebildikleri                       |
| ------- | -------------------- | ------------------------------------ |
| Öğrenci | `ogrenci@hmgs.local` | Panel, soru çözme                    |
| Editör  | `editor@hmgs.local`  | Öğrenci sayfaları + `/admin` paneli  |
| Admin   | `admin@hmgs.local`   | Editörle aynı (rol yönetimi sonraya) |

Kimlik doğrulamanın nasıl çalıştığı: [ADR-0002](docs/adr/0002-kimlik-dogrulama.md).

İlk açılışta Postgres, `infra/postgres/init/01-create-databases.sql` ile her servise ayrı bir veritabanı ve
kullanıcı oluşturur, `hmgs_ai` veritabanına `vector` eklentisini kurar. Bu betik yalnızca volume boşken çalışır;
sıfırlamak için `pnpm infra:reset` ve ardından `pnpm infra:up`.

5432 / 6379 / 4222 portları makinende doluysa kökteki `.env.example`'ı `.env` olarak kopyalayıp portları değiştir
(servislerin `DATABASE_URL` / `NATS_URL` değerlerini de güncelle).

## Kontrol

| Uygulama         | Adres                                                                         |
| ---------------- | ----------------------------------------------------------------------------- |
| Web              | http://localhost:3000 (health: http://localhost:3000/health)                  |
| API gateway      | http://localhost:4000/health — tüm servislerin durumunu NATS üzerinden toplar |
| auth-service     | http://localhost:4001/health                                                  |
| content-service  | http://localhost:4002/health                                                  |
| ai-service       | http://localhost:4003/health (veritabanı + pgvector)                          |
| progress-service | http://localhost:4004/health                                                  |
| NATS izleme      | http://localhost:8222                                                         |

Gateway health, bir servis ya da NATS erişilemezse `503` döner ve hangisinin düştüğünü gösterir:

```json
{
  "service": "api-gateway",
  "status": "up",
  "checks": { "nats": "up" },
  "services": {
    "auth-service": "up",
    "content-service": "up",
    "ai-service": "up",
    "progress-service": "up"
  }
}
```

## Komutlar

| Komut                                             | Açıklama                                                 |
| ------------------------------------------------- | -------------------------------------------------------- |
| `pnpm dev`                                        | Tüm uygulamaları izleme modunda başlatır                 |
| `pnpm nx dev @hmgs/content-service`               | Tek bir projeyi başlatır (bağımlılıklarıyla)             |
| `pnpm build` / `test` / `lint` / `typecheck`      | Tüm projelerde ilgili hedef (Nx önbellekli)              |
| `pnpm db:generate`                                | Tüm Prisma client'larını üretir                          |
| `pnpm --filter @hmgs/auth-service prisma:migrate` | Bir servisin şemasından migration oluşturur              |
| `pnpm infra:up` / `infra:down` / `infra:reset`    | Docker altyapısını başlatır / durdurur / verisiyle siler |
| `pnpm nx graph`                                   | Proje bağımlılık grafiği                                 |

## Proje yapısı

```
apps/web               Next.js 16 + Mantine 9 + TanStack Query (admin paneli /admin altında)
apps/api-gateway       NestJS 12 — tek giriş noktası, JWT doğrulama, rate limit
services/auth-service      kullanıcılar, JWT, roller
services/content-service   konular, sorular, denemeler, onay akışı
services/ai-service        RAG (pgvector), soru üretimi, açıklamalar (Claude API)
services/progress-service  cevaplar, istatistikler, zayıf konu analizi
libs/contracts         ortak tipler, mesaj pattern'leri, olay şemaları (zod)
docs/adr               mimari karar kayıtları
infra/                 docker init betikleri
```

## Lisans

Tüm hakları saklıdır. Kod incelenmek üzere herkese açıktır, ancak izinsiz kullanılamaz, kopyalanamaz veya dağıtılamaz. Ayrıntılar: [LICENSE](LICENSE).
