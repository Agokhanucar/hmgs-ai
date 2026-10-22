import { mockResponse } from '@/lib/mock';
import type { ReviewItem, ReviewQueue } from './types';

// In-memory stand-in for content-service. Replaced by api-gateway calls later.
const store: ReviewQueue = {
  publishedTotal: 248,
  items: [
    {
      id: 'q-1042',
      status: 'draft',
      topic: 'Temel hak ve ödevler',
      createdAgo: '2 saat önce',
      text: 'Temel hak ve hürriyetlerin sınırlanmasına ilişkin aşağıdaki ifadelerden hangisi Anayasa ile bağdaşmaz?',
      options: [
        'Sınırlama ancak kanunla yapılabilir',
        'Sınırlama hakkın özüne dokunamaz',
        'Sınırlama ölçülülük ilkesine aykırı olamaz',
        'Sınırlama idari düzenlemeyle de yapılabilir',
        'Sınırlama demokratik toplum düzeninin gereklerine aykırı olamaz',
      ],
      answerIndex: 3,
      aiExplanation:
        "Anayasa m. 15'e göre temel hak ve hürriyetler yalnızca kanunla sınırlanabilir; idari düzenlemeyle sınırlama yapılamaz.",
      citedArticle: 15,
      citation: {
        law: 'AY',
        article: 13,
        title: 'Temel hak ve hürriyetlerin sınırlanması',
        text: 'Temel hak ve hürriyetler, özlerine dokunulmaksızın yalnızca Anayasanın ilgili maddelerinde belirtilen sebeplere bağlı olarak ve ancak kanunla sınırlanabilir. Bu sınırlamalar, Anayasanın sözüne ve ruhuna, demokratik toplum düzeninin ve laik Cumhuriyetin gereklerine ve ölçülülük ilkesine aykırı olamaz.',
      },
    },
    {
      id: 'q-1041',
      status: 'draft',
      topic: 'Yargı',
      createdAgo: '2 saat önce',
      text: "Anayasa'ya göre Anayasa Mahkemesi kaç üyeden kurulur?",
      options: ['11', '13', '15', '17', '19'],
      answerIndex: 2,
      aiExplanation:
        "Anayasa m. 146'ya göre Anayasa Mahkemesi on beş üyeden kurulur. Üyelerin üçünü TBMM, on ikisini Cumhurbaşkanı seçer.",
      citedArticle: 146,
      citation: {
        law: 'AY',
        article: 146,
        title: 'Anayasa Mahkemesinin kuruluşu',
        text: 'Anayasa Mahkemesi onbeş üyeden kurulur.',
      },
    },
    {
      id: 'q-1043',
      status: 'draft',
      topic: 'Yasama',
      createdAgo: 'dün',
      text: 'Türkiye Büyük Millet Meclisi ve Cumhurbaşkanı seçimleri kaç yılda bir yapılır?',
      options: ['3', '4', '5', '6', '7'],
      answerIndex: 2,
      aiExplanation:
        'Anayasa m. 77 uyarınca TBMM ve Cumhurbaşkanı seçimleri beş yılda bir, aynı günde yapılır.',
      citedArticle: 77,
      citation: {
        law: 'AY',
        article: 77,
        title: 'Seçim dönemi',
        text: 'Türkiye Büyük Millet Meclisi ve Cumhurbaşkanı seçimleri beş yılda bir aynı günde yapılır.',
      },
    },
    {
      id: 'q-1036',
      status: 'approved',
      topic: 'Yasama',
      createdAgo: '3 gün önce',
      text: 'Anayasaya göre milletvekili seçilebilmek için gereken asgari yaş kaçtır?',
      options: ['18', '21', '25', '30', '35'],
      answerIndex: 0,
      aiExplanation:
        'Anayasa m. 76 uyarınca on sekiz yaşını dolduran her Türk milletvekili seçilebilir.',
      citedArticle: 76,
      citation: {
        law: 'AY',
        article: 76,
        title: 'Milletvekili seçilme yeterliliği',
        text: 'Onsekiz yaşını dolduran her Türk milletvekili seçilebilir.',
      },
      approvedBy: 'Av. M. Kaya',
    },
  ],
};

function findItem(id: string): ReviewItem {
  const item = store.items.find((candidate) => candidate.id === id);
  if (!item) throw new Error(`Soru bulunamadı: ${id}`);
  return item;
}

export const reviewApi = {
  getQueue: () => mockResponse(store),

  approve: (id: string) => {
    const item = findItem(id);
    if (item.citedArticle !== item.citation.article) {
      return Promise.reject(new Error('Kaynak uyuşmazlığı düzeltilmeden soru onaylanamaz.'));
    }
    item.status = 'approved';
    item.approvedBy = 'Sen';
    return mockResponse(item);
  },

  publish: (id: string) => {
    const item = findItem(id);
    store.items = store.items.filter((candidate) => candidate.id !== id);
    store.publishedTotal += 1;
    return mockResponse({ ...item, status: 'published' as const });
  },

  reject: (id: string) => {
    const item = findItem(id);
    store.items = store.items.filter((candidate) => candidate.id !== id);
    return mockResponse(item);
  },

  /** Points the explanation at the retrieved article (what an editor's edit would do). */
  fixCitation: (id: string) => {
    const item = findItem(id);
    const wrong = `m. ${item.citedArticle}`;
    const right = `m. ${item.citation.article}`;
    item.aiExplanation = item.aiExplanation.replaceAll(wrong, right);
    item.citedArticle = item.citation.article;
    return mockResponse(item);
  },
};
