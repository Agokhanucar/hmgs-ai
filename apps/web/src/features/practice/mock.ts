import { mockResponse } from '@/lib/mock';
import type { PracticeQuestion } from './types';

const constitutionalLawQuestion: PracticeQuestion = {
  id: 'q-0007',
  subjectName: 'Anayasa Hukuku',
  topicName: 'Genel esaslar',
  position: 7,
  total: 20,
  difficulty: 'orta',
  text: "1982 Anayasası'na göre aşağıdakilerden hangisi, Anayasanın değiştirilemeyecek ve değiştirilmesi teklif edilemeyecek hükümleri arasında yer almaz?",
  negativeTerm: 'yer almaz',
  options: [
    { key: 'A', text: 'Devletin şeklinin Cumhuriyet olduğu' },
    { key: 'B', text: 'Devletin dilinin Türkçe olduğu' },
    { key: 'C', text: 'Başkentin Ankara olduğu' },
    { key: 'D', text: 'Egemenliğin kayıtsız şartsız Millete ait olduğu' },
    { key: 'E', text: 'Cumhuriyetin bir hukuk devleti olduğu' },
  ],
  correctKey: 'D',
  explanation:
    "Anayasa m. 4, yalnızca üç maddeyi değiştirilemez kılar: m. 1 (Devletin şekli), m. 2 (Cumhuriyetin nitelikleri; hukuk devleti de bunlardan biri) ve m. 3 (Devletin bütünlüğü, resmî dili, bayrağı, millî marşı ve başkenti). Egemenliğe ilişkin hüküm m. 6'da düzenlenir ve m. 4'ün kapsamına girmez. Bu nedenle doğru cevap D.",
  citations: [
    {
      law: 'AY',
      article: 4,
      title: 'Değiştirilemeyecek hükümler',
      text: 'Anayasanın 1 inci maddesindeki Devletin şeklinin Cumhuriyet olduğu hakkındaki hüküm ile, 2 nci maddesindeki Cumhuriyetin nitelikleri ve 3 üncü maddesi hükümleri değiştirilemez ve değiştirilmesi teklif edilemez.',
    },
    {
      law: 'AY',
      article: 6,
      title: 'Egemenlik',
      text: 'Egemenlik, kayıtsız şartsız Milletindir.',
    },
  ],
  source: '2709 sayılı Türkiye Cumhuriyeti Anayasası',
  approvedBy: 'Av. M. Kaya',
  approvedAt: '12 Ekim 2026',
  reviewTip: {
    text: 'Genel esaslarda bu hafta 3 yanlışın var. Hepsi m. 4 ile m. 6 arasındaki farka dayanıyor.',
    topicTitle: 'Değiştirilemez hükümler',
  },
};

export const practiceApi = {
  // Only one sample subject exists until content-service is built.
  getCurrentQuestion: (subject: string) =>
    subject === 'constitutional-law'
      ? mockResponse(constitutionalLawQuestion)
      : Promise.reject(new Error('Bu ders için henüz soru yok.')),
};
