// Seeds the subject/topic structure and a few original sample questions. Idempotent.
// Run: pnpm --filter @hmgs/content-service prisma:seed
import { PrismaPg } from '@prisma/adapter-pg';
import {
  PrismaClient,
  type Difficulty,
  type QuestionStatus,
} from '../src/generated/prisma/client.js';

try {
  process.loadEnvFile();
} catch {
  // rely on the real environment
}

const connectionString = process.env['DATABASE_URL'];
if (!connectionString) throw new Error('DATABASE_URL must be set (see .env.example).');
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

/** Author of seeded content. Not a real user account. */
const SYSTEM = { id: '00000000-0000-0000-0000-000000000000', name: 'HMGS AI (örnek içerik)' };

// Parts of the 1982 Constitution, by article range.
const TOPICS = [
  { slug: 'general-principles', name: 'Genel esaslar', from: 1, to: 11 },
  { slug: 'fundamental-rights', name: 'Temel hak ve ödevler', from: 12, to: 74 },
  { slug: 'legislature', name: 'Yasama', from: 75, to: 100 },
  { slug: 'executive', name: 'Yürütme', from: 101, to: 137 },
  { slug: 'judiciary', name: 'Yargı', from: 138, to: 160 },
  { slug: 'finance-economy', name: 'Mali ve ekonomik hükümler', from: 161, to: 173 },
  { slug: 'final-provisions', name: 'Çeşitli ve son hükümler', from: 174, to: 177 },
];

interface SeedQuestion {
  id: string;
  topic: string;
  status: QuestionStatus;
  difficulty: Difficulty;
  stem: string;
  negativeTerm?: string;
  options: [string, string, string, string];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  citations: { article: number; quote: string }[];
}

const ART_4 =
  'Anayasanın 1 inci maddesindeki Devletin şeklinin Cumhuriyet olduğu hakkındaki hüküm ile, 2 nci maddesindeki Cumhuriyetin nitelikleri ve 3 üncü maddesi hükümleri değiştirilemez ve değiştirilmesi teklif edilemez.';
const ART_6 =
  'Egemenlik, kayıtsız şartsız Milletindir. Türk Milleti, egemenliğini, Anayasanın koyduğu esaslara göre, yetkili organları eliyle kullanır. Egemenliğin kullanılması, hiçbir surette hiçbir kişiye, zümreye veya sınıfa bırakılamaz. Hiçbir kimse veya organ kaynağını Anayasadan almayan bir Devlet yetkisi kullanamaz.';

const QUESTIONS: SeedQuestion[] = [
  {
    id: 'b0b87aec-f904-4f8f-9795-5a10c80bc4c6',
    topic: 'general-principles',
    status: 'published',
    difficulty: 'medium',
    stem: "1982 Anayasası'na göre aşağıdakilerden hangisi, Anayasanın değiştirilemeyecek ve değiştirilmesi teklif edilemeyecek hükümleri arasında yer almaz?",
    negativeTerm: 'yer almaz',
    options: [
      'Devletin şeklinin Cumhuriyet olduğu',
      'Devletin dilinin Türkçe olduğu',
      'Başkentin Ankara olduğu',
      'Egemenliğin kayıtsız şartsız Millete ait olduğu',
    ],
    correctKey: 'D',
    explanation:
      "Anayasa m. 4 yalnızca üç maddeyi değiştirilemez kılar: m. 1 (Devletin şekli), m. 2 (Cumhuriyetin nitelikleri) ve m. 3 (Devletin bütünlüğü, resmî dili, bayrağı, millî marşı ve başkenti). Egemenliğe ilişkin hüküm m. 6'da düzenlenir ve m. 4'ün kapsamına girmez.",
    citations: [
      { article: 4, quote: ART_4 },
      { article: 6, quote: 'Egemenlik, kayıtsız şartsız Milletindir.' },
    ],
  },
  {
    id: 'a568c0b8-6fdc-474f-be78-6b92e6599a67',
    topic: 'judiciary',
    status: 'published',
    difficulty: 'easy',
    stem: "Anayasa'ya göre Anayasa Mahkemesi kaç üyeden kurulur?",
    options: ['11', '13', '15', '17'],
    correctKey: 'C',
    explanation: "Anayasa m. 146'nın ilk cümlesine göre Anayasa Mahkemesi on beş üyeden kurulur.",
    citations: [{ article: 146, quote: 'Anayasa Mahkemesi onbeş üyeden kurulur.' }],
  },
  {
    id: 'cd85c99a-d807-4bb1-a063-606717380686',
    topic: 'legislature',
    status: 'published',
    difficulty: 'easy',
    stem: 'Türkiye Büyük Millet Meclisi ve Cumhurbaşkanı seçimleri kaç yılda bir yapılır?',
    options: ['3', '4', '5', '6'],
    correctKey: 'C',
    explanation:
      'Anayasa m. 77 uyarınca TBMM ve Cumhurbaşkanı seçimleri beş yılda bir ve aynı günde yapılır.',
    citations: [
      {
        article: 77,
        quote:
          'Türkiye Büyük Millet Meclisi ve Cumhurbaşkanı seçimleri beş yılda bir aynı günde yapılır.',
      },
    ],
  },
  {
    id: 'eac1326b-75f3-4c6d-b4be-eae23b49d9c5',
    topic: 'legislature',
    status: 'published',
    difficulty: 'easy',
    stem: 'Anayasaya göre milletvekili seçilebilmek için gereken asgari yaş kaçtır?',
    options: ['18', '21', '25', '30'],
    correctKey: 'A',
    explanation:
      'Anayasa m. 76 uyarınca on sekiz yaşını dolduran her Türk milletvekili seçilebilir.',
    citations: [
      { article: 76, quote: 'Onsekiz yaşını dolduran her Türk milletvekili seçilebilir.' },
    ],
  },
  {
    id: '3852c87f-4d79-45a0-9d06-f766ce1cbab8',
    topic: 'fundamental-rights',
    status: 'draft',
    difficulty: 'medium',
    stem: "Anayasa'ya göre temel hak ve hürriyetlerin sınırlanmasına ilişkin aşağıdaki ifadelerden hangisi yanlıştır?",
    negativeTerm: 'yanlıştır',
    options: [
      'Sınırlama ancak kanunla yapılabilir.',
      'Sınırlama, hakkın özüne dokunamaz.',
      'Sınırlama, ölçülülük ilkesine aykırı olamaz.',
      'Sınırlama, kanuni dayanak olmaksızın yönetmelikle de yapılabilir.',
    ],
    correctKey: 'D',
    explanation:
      'Anayasa m. 13 uyarınca temel hak ve hürriyetler, özlerine dokunulmaksızın, yalnızca Anayasanın ilgili maddelerinde belirtilen sebeplere bağlı olarak ve ancak kanunla sınırlanabilir; sınırlama ölçülülük ilkesine aykırı olamaz. Yönetmelik bir kanun olmadığından tek başına sınırlama aracı olamaz.',
    citations: [
      {
        article: 13,
        quote:
          'Temel hak ve hürriyetler, özlerine dokunulmaksızın yalnızca Anayasanın ilgili maddelerinde belirtilen sebeplere bağlı olarak ve ancak kanunla sınırlanabilir. Bu sınırlamalar, Anayasanın sözüne ve ruhuna, demokratik toplum düzeninin ve laik Cumhuriyetin gereklerine ve ölçülülük ilkesine aykırı olamaz.',
      },
    ],
  },
  {
    id: '23cb91e3-2e6a-45b2-aa05-d9afaad1e700',
    topic: 'general-principles',
    status: 'draft',
    difficulty: 'medium',
    stem: "Anayasa'ya göre egemenliğin kullanılmasına ilişkin aşağıdaki ifadelerden hangisi doğrudur?",
    options: [
      'Türk Milleti egemenliğini, Anayasanın koyduğu esaslara göre yetkili organları eliyle kullanır.',
      'Egemenliğin kullanılması, kanunla belirlenen bir zümreye bırakılabilir.',
      'Kanunla öngörülmüşse, kaynağını Anayasadan almayan bir Devlet yetkisi de kullanılabilir.',
      'Egemenlik, kayıtsız şartsız Türkiye Büyük Millet Meclisine aittir.',
    ],
    correctKey: 'A',
    explanation:
      "Anayasa m. 6'ya göre egemenlik kayıtsız şartsız Milletindir ve Türk Milleti egemenliğini Anayasanın koyduğu esaslara göre yetkili organları eliyle kullanır. Egemenliğin kullanılması hiçbir kişiye, zümreye veya sınıfa bırakılamaz; hiçbir kimse veya organ kaynağını Anayasadan almayan bir Devlet yetkisi kullanamaz.",
    citations: [{ article: 6, quote: ART_6 }],
  },
];

try {
  const subject = await prisma.subject.upsert({
    where: { slug: 'constitutional-law' },
    update: { name: 'Anayasa Hukuku', lawCode: 'AY' },
    create: { slug: 'constitutional-law', name: 'Anayasa Hukuku', lawCode: 'AY', order: 1 },
  });

  const topicIds = new Map<string, string>();
  for (const [order, topic] of TOPICS.entries()) {
    const data = { name: topic.name, articleFrom: topic.from, articleTo: topic.to, order };
    const row = await prisma.topic.upsert({
      where: { subjectId_slug: { subjectId: subject.id, slug: topic.slug } },
      update: data,
      create: { ...data, subjectId: subject.id, slug: topic.slug },
    });
    topicIds.set(topic.slug, row.id);
  }
  console.log(`✓ ${subject.name}: ${TOPICS.length} konu`);

  const now = new Date();
  for (const question of QUESTIONS) {
    const published = question.status === 'published';
    const data = {
      topicId: topicIds.get(question.topic)!,
      status: question.status,
      difficulty: question.difficulty,
      stem: question.stem,
      negativeTerm: question.negativeTerm ?? '',
      correctKey: question.correctKey,
      explanation: question.explanation,
      createdById: SYSTEM.id,
      createdByName: SYSTEM.name,
      approvedById: published ? SYSTEM.id : null,
      approvedByName: published ? SYSTEM.name : null,
      approvedAt: published ? now : null,
      publishedAt: published ? now : null,
    };
    // Replace options/citations wholesale so re-running the seed stays consistent.
    await prisma.$transaction([
      prisma.question.upsert({
        where: { id: question.id },
        update: data,
        create: { id: question.id, ...data },
      }),
      prisma.questionOption.deleteMany({ where: { questionId: question.id } }),
      prisma.questionCitation.deleteMany({ where: { questionId: question.id } }),
      prisma.questionOption.createMany({
        data: question.options.map((text, index) => ({
          questionId: question.id,
          key: 'ABCD'[index]!,
          text,
        })),
      }),
      prisma.questionCitation.createMany({
        data: question.citations.map((citation, order) => ({
          questionId: question.id,
          law: 'AY',
          ...citation,
          order,
        })),
      }),
    ]);
    console.log(`✓ ${question.status.padEnd(9)} ${question.stem.slice(0, 60)}…`);
  }
} finally {
  await prisma.$disconnect();
}
