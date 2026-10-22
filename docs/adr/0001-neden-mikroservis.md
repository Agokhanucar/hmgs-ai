# ADR-0001: Neden mikroservis

- **Durum:** Kabul edildi
- **Tarih:** 2026-10-22

## Bağlam

HMGS AI; kimlik doğrulama, içerik yönetimi (soru bankası ve editör onay akışı), yapay zeka (RAG, soru ve
açıklama üretimi) ve ilerleme takibi (cevaplar, istatistikler, zayıf konu analizi) olmak üzere birbirinden
belirgin şekilde ayrışan dört alandan oluşuyor. Bu alanların yük profilleri ve değişim hızları farklı:

- **ai-service** yavaş, pahalı ve dış API'ye (Claude) bağımlı işler yapıyor; pgvector gibi özel bir veritabanı
  eklentisi istiyor.
- **progress-service** yazma ağırlıklı (her cevap bir kayıt) ve sınav dönemlerinde ani yük alacak.
- **content-service** okuma ağırlıklı ve önbelleğe çok uygun.
- **auth-service** küçük ama güvenlik açısından en hassas parça.

Proje tek kişilik bir ekiple geliştiriliyor ve aynı zamanda mikroservis mimarisi deneyimini göstermek için
bir portföy projesi.

## Karar

Sistemi bir **API gateway** ve **dört alan servisi** olarak kuruyoruz:

- Servisler **NestJS microservices** ile yazılır ve **NATS** üzerinden haberleşir:
  gateway → servis istek/cevap; servisler arası iletişim yalnızca **olaylarla** (`answer.submitted`,
  `question.approved` …).
- **Database-per-service:** Her servisin kendi veritabanı ve kendi DB kullanıcısı var; başka bir servisin
  verisine doğrudan erişim teknik olarak engelli. Geliştirme ortamında maliyeti düşük tutmak için hepsi tek bir
  Postgres container'ında.
- Ortak olan tek şey `libs/contracts`: mesaj ve olay şemaları (zod). Servisler birbirinin kodunu import etmez.
- Hepsi tek bir **Nx monorepo**'da: atomik commit'ler, ortak araçlar ve tek komutla tüm sistemi çalıştırma.

## Sonuçlar

### Artılar

- **Bağımsız ölçekleme ve hata izolasyonu:** Claude API yavaşladığında ya da ai-service çöktüğünde soru çözme
  ve ilerleme kaydı çalışmaya devam eder. NATS queue group'ları sayesinde bir servisin birden fazla kopyası yükü
  kendiliğinden paylaşır.
- **Net sınırlar:** Veritabanı ayrımı ve contracts katmanı, alanlar arasındaki bağımlılığı görünür ve kontrollü
  kılıyor; "her şey her şeye join atıyor" durumuna düşülmüyor.
- **Olay odaklı akışlara doğal uyum:** Zayıf konu analizi (`answer.submitted` dinler) ve onaylanan soruların
  embedding'lenmesi (`question.approved` dinler) asenkron işler; ana akışı yavaşlatmazlar.
- **Teknoloji serbestliği:** ai-service ileride gerekirse farklı bir dil/çalışma ortamına taşınabilir;
  sözleşme NATS mesajlarıdır.
- **Portföy değeri:** Gateway, servis keşfi, olay şemaları, dağıtık health check gibi gerçek dünyada karşılaşılan
  konuları kapsıyor.

### Eksiler

- **Operasyonel karmaşıklık:** Tek bir uygulama yerine 6 süreç + NATS + Redis + Postgres. Yerel geliştirme,
  hata ayıklama ve log takibi daha zor.
- **Dağıtık sistem problemleri:** Ağ hataları, zaman aşımları, kısmi başarısızlık. Servisler arası verinin
  **nihai tutarlı** (eventual consistency) olması; örneğin bir soru onaylandığında arama indeksine birkaç
  saniye sonra düşmesi.
- **Olay kaybı riski:** Çekirdek NATS'ta olaylar "en fazla bir kez" iletilir. Kritik olaylar için JetStream'e
  (kalıcı akışlar) ve idempotent tüketicilere geçmek gerekecek; compose'da JetStream şimdiden açık.
- **Raporlama zorluğu:** Servisler arası join yok; birleşik raporlar için veri olaylarla kopyalanmalı.
- **Erken optimizasyon riski:** Bu ölçekte bir **modüler monolit** büyük olasılıkla yeterli olurdu.
  Mikroservis seçimi kısmen öğrenme ve gösterme amaçlı, bilinçli bir tercih.

## Değerlendirilen alternatifler

1. **Modüler monolit (tek NestJS uygulaması, modüllere bölünmüş):** En düşük operasyonel maliyet, ACID
   transaction'lar, kolay hata ayıklama. Tek kişilik ekip için ideal. Reddedildi çünkü ai-service'in farklı
   yük ve bağımlılık profilini izole edemiyor ve projenin gösterme hedefini karşılamıyor. Riski azaltmak için
   servis sınırları alan sınırlarıyla birebir çizildi; gerekirse servisler bir monolitte birleştirilebilir.
2. **HTTP/REST ile servisler arası çağrı:** Daha tanıdık ama servisleri senkron olarak birbirine bağlar
   (zincirleme hata, gecikme toplanması) ve servis keşfi gerektirir. NATS hem istek/cevap hem yayın/abone
   modelini tek altyapıda, adres bilmeden (subject ile) sağlıyor.
3. **Kafka / RabbitMQ:** Kafka bu ölçek için ağır; RabbitMQ güçlü ama NATS daha hafif, kurulumu tek binary
   ve NestJS'te birinci sınıf destekli. Kalıcılık ihtiyacı JetStream ile karşılanabiliyor.
4. **Servis başına ayrı Postgres container'ı:** Üretimde mantıklı olabilir; geliştirmede kaynak israfı.
   Ayrı veritabanı + ayrı kullanıcı, aynı izolasyonu sağlıyor.
