import type { TopicId, VocabEntry } from '../types/ielts';
import { VOCAB_BATCH_A } from './vocabBatchA';
import { VOCAB_BATCH_B } from './vocabBatchB';
import { VOCAB_HARVESTED } from './vocabHarvested';
import type { HarvestedVocabEntry } from './vocabHarvested';

export interface TopicPrompt {
  id: string;
  title: string;
  question: string;
  angleHint: string;
}

export interface TopicMeta {
  id: TopicId;
  label: string;
  enLabel: string;
  shortDesc: string;
  isUniversal: boolean;
  prompts: TopicPrompt[];
}

export const TOPIC_ORDER: TopicId[] = [
  'argument',
  'environment',
  'education',
  'technology',
  'health',
  'economy',
  'urban',
  'society',
];

export const TOPIC_META: Record<TopicId, TopicMeta> = {
  argument: {
    id: 'argument',
    label: '萬用論證',
    enLabel: 'Universal Argument',
    shortDesc: '跨題型高分論證動詞、學術名詞、連接詞與搭配，寫作與閱讀通用。',
    isUniversal: true,
    prompts: [
      {
        id: 'arg-1',
        title: '長期成效 vs 短期便利',
        question:
          'Many governments and companies prioritise short-term economic results over long-term social stability. Why does this happen, and what measures can mitigate it?',
        angleHint: '可用 short-sighted、ramifications、accountability 與 strike a balance 串連成因與解方。',
      },
      {
        id: 'arg-2',
        title: '嚴格立法 vs 誘因引導',
        question:
          'Some people believe strict penalties are the most effective way to change public behaviour, whereas others favour positive financial incentives. Discuss both views.',
        angleHint: '對比 stringent enforcement 與 tangible incentives 的可行性（feasibility）及局限。',
      },
      {
        id: 'arg-3',
        title: '現代進步的雙面代價',
        question:
          'Rapid modern progress often brings unintended consequences alongside convenience. Do the benefits outweigh the drawbacks?',
        angleHint: '用 a double-edged sword、come at the expense of 與 arguably 等 hedging 詞展現思辨。',
      },
    ],
  },
  environment: {
    id: 'environment',
    label: '環境生態',
    enLabel: 'Environment',
    shortDesc: '氣候政策、資源枯竭、生物多樣性、減排與可再生能源核心詞彙。',
    isUniversal: false,
    prompts: [
      {
        id: 'env-1',
        title: '經濟增長 vs 生態保育',
        question:
          'Some argue that protecting ecosystems must take priority even if it slows industrial growth. To what extent do you agree or disagree?',
        angleHint: '聚焦 ecological degradation 的不可逆性（irreversible），同時提出綠色轉型（renewable）方案。',
      },
      {
        id: 'env-2',
        title: '政府減排 vs 個人環保習慣',
        question:
          'Individual lifestyle changes make little difference to climate change without strict regulation of large polluters. Discuss both views and give your opinion.',
        angleHint: '比較個人碳足跡（carbon footprint）與企業高排放規管（phase out / emissions）的實際比例。',
      },
      {
        id: 'env-3',
        title: '一次性塑膠與資源消耗',
        question:
          'Overconsumption of disposable goods is depleting finite natural resources. What are the main drivers, and how can societies curb this trend?',
        angleHint: '從企業過度包裝、消費者習慣切入，提出資源保護（conservation）與可持續設計（sustainable）。',
      },
    ],
  },
  education: {
    id: 'education',
    label: '教育學習',
    enLabel: 'Education',
    shortDesc: '課程設計、教學法、職業訓練、批判思考與全人發展必考詞彙。',
    isUniversal: false,
    prompts: [
      {
        id: 'edu-1',
        title: '公開試分數 vs 批判思考能力',
        question:
          'Modern schools focus too heavily on standardised exams rather than nurturing independent critical thinking. To what extent do you agree?',
        angleHint: '對比 rote learning 與 critical thinking，指出評估制度如何塑造課堂教學法（pedagogy）。',
      },
      {
        id: 'edu-2',
        title: '大學學位 vs 職業技能培訓',
        question:
          'Governments should invest more public funds in vocational training than in expanding university places. Do you agree or disagree?',
        angleHint: '比較 tertiary education 與 vocational aptitude，回應市場技術短缺與全人發展需要。',
      },
      {
        id: 'edu-3',
        title: '課外活動與全人教育',
        question:
          'Some educators think non-academic subjects and extracurricular activities are just as vital as core academic lessons. Discuss both views.',
        angleHint: '運用 holistic、well-rounded 與 cognitive development 闡述軟實力與學科知識相輔相成。',
      },
    ],
  },
  technology: {
    id: 'technology',
    label: '科技數碼',
    enLabel: 'Technology',
    shortDesc: '人工智能、自動化替代、演算法、私隱安全與數碼鴻溝詞彙。',
    isUniversal: false,
    prompts: [
      {
        id: 'tech-1',
        title: '自動化與職場轉型',
        question:
          'Workplace automation will displace more workers than it creates new opportunities. Do the advantages of automation outweigh the disadvantages?',
        angleHint: '從效率提升（streamline）與結構性失業（displacement）兩面切入，提出再培訓緩衝。',
      },
      {
        id: 'tech-2',
        title: '個人私隱 vs 數碼便利',
        question:
          'Tech companies gather vast amounts of personal data to personalise services. Is this a positive or negative development?',
        angleHint: '運用 surveillance、biometric、data breach 與 encryption 分析便利背後的風險與監管底線。',
      },
      {
        id: 'tech-3',
        title: '數碼鴻溝與社會公平',
        question:
          'As essential services move online, older and lower-income residents risk being left behind. How can society bridge this digital divide?',
        angleHint: '討論 digital divide 帶來的排斥效應，提出線下保留通道與基礎數碼技能培訓。',
      },
    ],
  },
  health: {
    id: 'health',
    label: '公共醫療',
    enLabel: 'Health',
    shortDesc: '預防醫學、慢性病、精神健康、職業倦怠與醫療系統負荷詞彙。',
    isUniversal: false,
    prompts: [
      {
        id: 'hea-1',
        title: '預防保健 vs 急症醫療投入',
        question:
          'Public healthcare budgets should focus more on preventative education and lifestyle support than on building new hospitals. To what extent do you agree?',
        angleHint: '從 overburdened 醫院現況切入，論證 preventative care 如何減少 chronic illness 與長期開支。',
      },
      {
        id: 'hea-2',
        title: '都市久坐與肥胖問題',
        question:
          'Sedentary work and ultra-processed diets have fuelled a global rise in obesity. Who bears greater responsibility: individuals or governments?',
        angleHint: '平衡個人自制與環境設計（城市步行空間、食品標籤規管），避免單方面歸咎個人。',
      },
      {
        id: 'hea-3',
        title: '職場過勞與心理健康',
        question:
          'Work-related burnout and anxiety have become major public health concerns. What causes this trend, and what can employers do?',
        angleHint: '結合 mental wellbeing、burnout 與工時界線，提出具操作性的職場改善措施。',
      },
    ],
  },
  economy: {
    id: 'economy',
    label: '經濟職場',
    enLabel: 'Economy',
    shortDesc: '財政政策、通脹、零工經濟、收入不均、生產力與市場波動詞彙。',
    isUniversal: false,
    prompts: [
      {
        id: 'eco-1',
        title: '零工經濟的自由與代價',
        question:
          'The gig economy offers flexible working hours, yet leaves many workers in precarious financial positions. Do the benefits outweigh the risks?',
        angleHint: '比較彈性收入與缺乏福利保障（precarious contracts），討論平台監管的平衡點。',
      },
      {
        id: 'eco-2',
        title: '收入懸殊與社會流動',
        question:
          'Growing income inequality threatens both economic stability and social trust. What policies can best address this gap?',
        angleHint: '從 purchasing power 受損與消費疲弱切入，結合稅制（fiscal）、教育及生產力提升提出解方。',
      },
      {
        id: 'eco-3',
        title: '消費主義與生活成本',
        question:
          'Modern consumerism drives short-term retail growth while encouraging household debt and waste. Is this trend reversible?',
        angleHint: '分析廣告與物價通脹（inflation / disposable income）如何影響消費心理與理財習慣。',
      },
    ],
  },
  urban: {
    id: 'urban',
    label: '城市規劃',
    enLabel: 'Urban & Housing',
    shortDesc: '城市化、可負擔房屋、交通擠塞、舊區士紳化與宜居度詞彙。',
    isUniversal: false,
    prompts: [
      {
        id: 'urb-1',
        title: '高密度住宅 vs 城市向外蔓延',
        question:
          'Building high-density apartment towers near public transit is better than allowing suburbs to expand outward. To what extent do you agree?',
        angleHint: '對比 high-density 節省基建與通勤，同 urban sprawl 吞噬農地及加劇 congestion 的代價。',
      },
      {
        id: 'urb-2',
        title: '舊區活化與士紳化兩難',
        question:
          'Redeveloping older city neighbourhoods brings modern amenities, yet often displaces long-term residents. How can cities revitalise districts fairly?',
        angleHint: '運用 gentrification、revitalise 與 affordable housing 配額制提出「活化不迫遷」方案。',
      },
      {
        id: 'urb-3',
        title: '無車步行街道與通勤體驗',
        question:
          'Pedestrianising busy city centres improves air quality and liveability, though some shopkeepers fear losing drivers. Discuss both views.',
        angleHint: '結合 pedestrianise、commuter 公共交通配套與長遠街區客流證據進行平衡分析。',
      },
    ],
  },
  society: {
    id: 'society',
    label: '社會文化',
    enLabel: 'Society & Culture',
    shortDesc: '人口老化、假消息與媒體素養、文化保育、凝聚力與跨代共融詞彙。',
    isUniversal: false,
    prompts: [
      {
        id: 'soc-1',
        title: '人口老化對社會與家庭的考驗',
        question:
          'An ageing population creates serious pressures on pensions and healthcare, yet older citizens also offer valuable experience. Discuss both sides.',
        angleHint: '涵蓋 demographic 結構壓力及銀髮再培訓、intergenerational 互助等積極面。',
      },
      {
        id: 'soc-2',
        title: '假消息蔓延：審查還是教育？',
        question:
          'Some believe governments should strictly censor false claims online, while others think teaching media literacy is more effective. Discuss both views.',
        angleHint: '對比 misinformation、censorship 的言論邊界風險與 media literacy 的長遠免疫力。',
      },
      {
        id: 'soc-3',
        title: '現代化衝擊下的文化遺產',
        question:
          'Globalisation is eroding local traditions and cultural heritage. What causes this loss, and why does preserving heritage matter for social cohesion?',
        angleHint: '把 cultural heritage 與 social cohesion、社區歸屬感（避免 alienation）緊密扣連。',
      },
    ],
  },
};

export const TOPIC_LIST: TopicMeta[] = TOPIC_ORDER.map((id) => TOPIC_META[id]);

export function isHarvestedVocabEntry(entry: VocabEntry): entry is HarvestedVocabEntry {
  return (entry as { source?: string }).source === 'harvested';
}

export const VOCAB_CORE: VocabEntry[] = [...VOCAB_BATCH_A, ...VOCAB_BATCH_B];

export const VOCAB_CORE_COUNT = VOCAB_CORE.length;

export const VOCAB_LIST: VocabEntry[] = [...VOCAB_CORE, ...VOCAB_HARVESTED];

export const VOCAB_BY_ID: Record<string, VocabEntry> = Object.fromEntries(
  VOCAB_LIST.map((entry) => [entry.id, entry])
);

export const VOCAB_BY_TOPIC: Record<TopicId, VocabEntry[]> = {
  argument: [],
  environment: [],
  education: [],
  technology: [],
  health: [],
  economy: [],
  urban: [],
  society: [],
};

for (const entry of VOCAB_LIST) {
  VOCAB_BY_TOPIC[entry.topic].push(entry);
}

export { VOCAB_BATCH_A, VOCAB_BATCH_B, VOCAB_HARVESTED };
export type { HarvestedVocabEntry };
