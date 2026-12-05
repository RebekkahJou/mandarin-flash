/**
 * What a Components card reveals beyond the pack's data: a short meaning, the full character the
 * component comes from and its sound, and common characters that contain it. Keyed by the
 * Traditional component and its name's reading, since neither is unique alone (阝 is 左耳旁 and
 * 右耳旁; 木 and 目 are both mù zì páng). Traditional, with Taiwan readings; examples are converted for Simplified.
 * Curated for the user's review (2026-12-04).
 */

export interface ComponentDetail {
  /** One or two words, e.g. "grass" (the pack's meaning is longer: "grass, plant"). */
  shortMeaning: string;
  /** The character the component is a form of, e.g. 水 for 氵. */
  fullForm: string;
  /** That character's numbered pinyin. */
  fullFormReading: string;
  /** Common characters containing the component, with their numbered pinyin. */
  examples: readonly (readonly [character: string, reading: string])[];
}

export const MANDARIN_COMPONENT_DETAILS: Readonly<Record<string, ComponentDetail>> = {
  '氵|san1 dian3 shui3': {
    shortMeaning: 'water',
    fullForm: '水',
    fullFormReading: 'shui3',
    examples: [
      ['河', 'he2'],
      ['海', 'hai3'],
      ['洗', 'xi3'],
    ],
  },
  '亻|dan1 ren2 pang2': {
    shortMeaning: 'person',
    fullForm: '人',
    fullFormReading: 'ren2',
    examples: [
      ['你', 'ni3'],
      ['他', 'ta1'],
      ['們', 'men5'],
    ],
  },
  '口|kou3 zi4 pang2': {
    shortMeaning: 'mouth',
    fullForm: '口',
    fullFormReading: 'kou3',
    examples: [
      ['吃', 'chi1'],
      ['喝', 'he1'],
      ['叫', 'jiao4'],
    ],
  },
  '木|mu4 zi4 pang2': {
    shortMeaning: 'tree',
    fullForm: '木',
    fullFormReading: 'mu4',
    examples: [
      ['林', 'lin2'],
      ['樹', 'shu4'],
      ['桌', 'zhuo1'],
    ],
  },
  '艹|cao3 zi4 tou2': {
    shortMeaning: 'grass',
    fullForm: '草',
    fullFormReading: 'cao3',
    examples: [
      ['花', 'hua1'],
      ['草', 'cao3'],
      ['茶', 'cha2'],
    ],
  },
  '扌|ti2 shou3 pang2': {
    shortMeaning: 'hand',
    fullForm: '手',
    fullFormReading: 'shou3',
    examples: [
      ['打', 'da3'],
      ['拿', 'na2'],
      ['找', 'zhao3'],
    ],
  },
  '忄|shu4 xin1 pang2': {
    shortMeaning: 'heart',
    fullForm: '心',
    fullFormReading: 'xin1',
    examples: [
      ['快', 'kuai4'],
      ['忙', 'mang2'],
      ['慢', 'man4'],
    ],
  },
  '心|xin1 zi4 di3': {
    shortMeaning: 'heart',
    fullForm: '心',
    fullFormReading: 'xin1',
    examples: [
      ['想', 'xiang3'],
      ['念', 'nian4'],
      ['意', 'yi4'],
    ],
  },
  '女|nu:3 zi4 pang2': {
    shortMeaning: 'woman',
    fullForm: '女',
    fullFormReading: 'nu:3',
    examples: [
      ['好', 'hao3'],
      ['媽', 'ma1'],
      ['姐', 'jie3'],
    ],
  },
  '日|ri4 zi4 pang2': {
    shortMeaning: 'sun',
    fullForm: '日',
    fullFormReading: 'ri4',
    examples: [
      ['明', 'ming2'],
      ['時', 'shi2'],
      ['晚', 'wan3'],
    ],
  },
  '月|yue4 zi4 pang2': {
    shortMeaning: 'moon; body',
    fullForm: '月',
    fullFormReading: 'yue4',
    examples: [
      ['朋', 'peng2'],
      ['腳', 'jiao3'],
      ['肚', 'du4'],
    ],
  },
  '土|tu3 zi4 pang2': {
    shortMeaning: 'earth',
    fullForm: '土',
    fullFormReading: 'tu3',
    examples: [
      ['地', 'di4'],
      ['在', 'zai4'],
      ['場', 'chang3'],
    ],
  },
  '火|huo3 zi4 pang2': {
    shortMeaning: 'fire',
    fullForm: '火',
    fullFormReading: 'huo3',
    examples: [
      ['炒', 'chao3'],
      ['燒', 'shao1'],
      ['燈', 'deng1'],
    ],
  },
  '灬|si4 dian3 huo3': {
    shortMeaning: 'fire',
    fullForm: '火',
    fullFormReading: 'huo3',
    examples: [
      ['熱', 're4'],
      ['點', 'dian3'],
      ['黑', 'hei1'],
    ],
  },
  '金|jin1 zi4 pang2': {
    shortMeaning: 'metal',
    fullForm: '金',
    fullFormReading: 'jin1',
    examples: [
      ['錢', 'qian2'],
      ['銀', 'yin2'],
      ['鐵', 'tie3'],
    ],
  },
  '糹|jiao3 si1 pang2': {
    shortMeaning: 'silk',
    fullForm: '絲',
    fullFormReading: 'si1',
    examples: [
      ['紅', 'hong2'],
      ['給', 'gei3'],
      ['綠', 'lu:4'],
    ],
  },
  '言|yan2 zi4 pang2': {
    shortMeaning: 'speech',
    fullForm: '言',
    fullFormReading: 'yan2',
    examples: [
      ['說', 'shuo1'],
      ['話', 'hua4'],
      ['語', 'yu3'],
    ],
  },
  '辶|zou3 zhi1 pang2': {
    shortMeaning: 'walking',
    fullForm: '辵',
    fullFormReading: 'chuo4',
    examples: [
      ['這', 'zhe4'],
      ['過', 'guo4'],
      ['還', 'hai2'],
    ],
  },
  '宀|bao3 gai4 tou2': {
    shortMeaning: 'roof',
    fullForm: '宀',
    fullFormReading: 'mian2',
    examples: [
      ['家', 'jia1'],
      ['字', 'zi4'],
      ['安', 'an1'],
    ],
  },
  '冖|tu1 bao3 gai4': {
    shortMeaning: 'cover',
    fullForm: '冖',
    fullFormReading: 'mi4',
    examples: [
      ['軍', 'jun1'],
      ['冠', 'guan1'],
    ],
  },
  '广|guang3 zi4 tou2': {
    shortMeaning: 'shelter',
    fullForm: '广',
    fullFormReading: 'yan3',
    examples: [
      ['店', 'dian4'],
      ['床', 'chuang2'],
      ['廣', 'guang3'],
    ],
  },
  '疒|bing4 zi4 tou2': {
    shortMeaning: 'sickness',
    fullForm: '疒',
    fullFormReading: 'ne4',
    examples: [
      ['病', 'bing4'],
      ['痛', 'tong4'],
      ['瘦', 'shou4'],
    ],
  },
  '門|men2 zi4 kuang4': {
    shortMeaning: 'door',
    fullForm: '門',
    fullFormReading: 'men2',
    examples: [
      ['開', 'kai1'],
      ['間', 'jian1'],
      ['問', 'wen4'],
    ],
  },
  '阝|zuo3 er3 pang2': {
    shortMeaning: 'hill',
    fullForm: '阜',
    fullFormReading: 'fu4',
    examples: [
      ['院', 'yuan4'],
      ['陽', 'yang2'],
      ['隊', 'dui4'],
    ],
  },
  '阝|you4 er3 pang2': {
    shortMeaning: 'city',
    fullForm: '邑',
    fullFormReading: 'yi4',
    examples: [
      ['都', 'dou1'],
      ['那', 'na4'],
      ['部', 'bu4'],
    ],
  },
  '刂|li4 dao1 pang2': {
    shortMeaning: 'knife',
    fullForm: '刀',
    fullFormReading: 'dao1',
    examples: [
      ['到', 'dao4'],
      ['前', 'qian2'],
      ['別', 'bie2'],
    ],
  },
  '力|li4 zi4 pang2': {
    shortMeaning: 'strength',
    fullForm: '力',
    fullFormReading: 'li4',
    examples: [
      ['加', 'jia1'],
      ['動', 'dong4'],
      ['男', 'nan2'],
    ],
  },
  '又|you4 zi4 pang2': {
    shortMeaning: 'right hand',
    fullForm: '又',
    fullFormReading: 'you4',
    examples: [
      ['友', 'you3'],
      ['取', 'qu3'],
      ['叔', 'shu2'],
    ],
  },
  '寸|cun4 zi4 pang2': {
    shortMeaning: 'inch',
    fullForm: '寸',
    fullFormReading: 'cun4',
    examples: [
      ['對', 'dui4'],
      ['封', 'feng1'],
      ['射', 'she4'],
    ],
  },
  '弓|gong1 zi4 pang2': {
    shortMeaning: 'bow',
    fullForm: '弓',
    fullFormReading: 'gong1',
    examples: [
      ['張', 'zhang1'],
      ['強', 'qiang2'],
      ['弟', 'di4'],
    ],
  },
  '犭|fan3 quan3 pang2': {
    shortMeaning: 'dog',
    fullForm: '犬',
    fullFormReading: 'quan3',
    examples: [
      ['狗', 'gou3'],
      ['狼', 'lang2'],
      ['猴', 'hou2'],
    ],
  },
  '礻|shi4 zi4 pang2': {
    shortMeaning: 'spirit',
    fullForm: '示',
    fullFormReading: 'shi4',
    examples: [
      ['社', 'she4'],
      ['神', 'shen2'],
      ['祝', 'zhu4'],
    ],
  },
  '衤|yi1 zi4 pang2': {
    shortMeaning: 'clothing',
    fullForm: '衣',
    fullFormReading: 'yi1',
    examples: [
      ['褲', 'ku4'],
      ['被', 'bei4'],
      ['襪', 'wa4'],
    ],
  },
  '禾|he2 mu4 pang2': {
    shortMeaning: 'grain',
    fullForm: '禾',
    fullFormReading: 'he2',
    examples: [
      ['和', 'he2'],
      ['秋', 'qiu1'],
      ['種', 'zhong3'],
    ],
  },
  '⺮|zhu2 zi4 tou2': {
    shortMeaning: 'bamboo',
    fullForm: '竹',
    fullFormReading: 'zhu2',
    examples: [
      ['筆', 'bi3'],
      ['等', 'deng3'],
      ['第', 'di4'],
    ],
  },
  '米|mi3 zi4 pang2': {
    shortMeaning: 'rice',
    fullForm: '米',
    fullFormReading: 'mi3',
    examples: [
      ['粉', 'fen3'],
      ['糖', 'tang2'],
      ['精', 'jing1'],
    ],
  },
  '目|mu4 zi4 pang2': {
    shortMeaning: 'eye',
    fullForm: '目',
    fullFormReading: 'mu4',
    examples: [
      ['眼', 'yan3'],
      ['看', 'kan4'],
      ['睛', 'jing1'],
    ],
  },
  '石|shi2 zi4 pang2': {
    shortMeaning: 'stone',
    fullForm: '石',
    fullFormReading: 'shi2',
    examples: [
      ['碗', 'wan3'],
      ['破', 'po4'],
      ['研', 'yan2'],
    ],
  },
  '田|tian2 zi4 pang2': {
    shortMeaning: 'field',
    fullForm: '田',
    fullFormReading: 'tian2',
    examples: [
      ['男', 'nan2'],
      ['留', 'liu2'],
      ['界', 'jie4'],
    ],
  },
  '王|xie2 yu4 pang2': {
    shortMeaning: 'jade',
    fullForm: '玉',
    fullFormReading: 'yu4',
    examples: [
      ['玩', 'wan2'],
      ['球', 'qiu2'],
      ['理', 'li3'],
    ],
  },
  '車|che1 zi4 pang2': {
    shortMeaning: 'vehicle',
    fullForm: '車',
    fullFormReading: 'che1',
    examples: [
      ['輕', 'qing1'],
      ['輛', 'liang4'],
      ['軟', 'ruan3'],
    ],
  },
  '貝|bei4 zi4 pang2': {
    shortMeaning: 'money',
    fullForm: '貝',
    fullFormReading: 'bei4',
    examples: [
      ['貴', 'gui4'],
      ['買', 'mai3'],
      ['賣', 'mai4'],
    ],
  },
  '頁|ye4 zi4 pang2': {
    shortMeaning: 'head',
    fullForm: '頁',
    fullFormReading: 'ye4',
    examples: [
      ['頭', 'tou2'],
      ['題', 'ti2'],
      ['顏', 'yan2'],
    ],
  },
  '馬|ma3 zi4 pang2': {
    shortMeaning: 'horse',
    fullForm: '馬',
    fullFormReading: 'ma3',
    examples: [
      ['騎', 'qi2'],
      ['驚', 'jing1'],
      ['媽', 'ma1'],
    ],
  },
  '魚|yu2 zi4 pang2': {
    shortMeaning: 'fish',
    fullForm: '魚',
    fullFormReading: 'yu2',
    examples: [
      ['鮮', 'xian1'],
      ['鯨', 'jing1'],
      ['鯊', 'sha1'],
    ],
  },
  '鳥|niao3 zi4 pang2': {
    shortMeaning: 'bird',
    fullForm: '鳥',
    fullFormReading: 'niao3',
    examples: [
      ['雞', 'ji1'],
      ['鴨', 'ya1'],
      ['鵝', 'e2'],
    ],
  },
  '飠|shi2 zi4 pang2': {
    shortMeaning: 'food',
    fullForm: '食',
    fullFormReading: 'shi2',
    examples: [
      ['飯', 'fan4'],
      ['餓', 'e4'],
      ['餅', 'bing3'],
    ],
  },
  '⻊|zu2 zi4 pang2': {
    shortMeaning: 'foot',
    fullForm: '足',
    fullFormReading: 'zu2',
    examples: [
      ['跑', 'pao3'],
      ['跳', 'tiao4'],
      ['路', 'lu4'],
    ],
  },
  '雨|yu3 zi4 tou2': {
    shortMeaning: 'rain',
    fullForm: '雨',
    fullFormReading: 'yu3',
    examples: [
      ['雪', 'xue3'],
      ['電', 'dian4'],
      ['雲', 'yun2'],
    ],
  },
  '山|shan1 zi4 pang2': {
    shortMeaning: 'mountain',
    fullForm: '山',
    fullFormReading: 'shan1',
    examples: [
      ['島', 'dao3'],
      ['岸', 'an4'],
      ['峰', 'feng1'],
    ],
  },
  '人|ren2 zi4 tou2': {
    shortMeaning: 'person',
    fullForm: '人',
    fullFormReading: 'ren2',
    examples: [
      ['今', 'jin1'],
      ['會', 'hui4'],
      ['合', 'he2'],
    ],
  },
  '攵|fan3 wen2 pang2': {
    shortMeaning: 'action',
    fullForm: '攴',
    fullFormReading: 'pu1',
    examples: [
      ['收', 'shou1'],
      ['放', 'fang4'],
      ['教', 'jiao4'],
    ],
  },
  '欠|qian4 zi4 pang2': {
    shortMeaning: 'yawn',
    fullForm: '欠',
    fullFormReading: 'qian4',
    examples: [
      ['歌', 'ge1'],
      ['次', 'ci4'],
      ['歡', 'huan1'],
    ],
  },
  '尸|shi1 zi4 tou2': {
    shortMeaning: 'body',
    fullForm: '尸',
    fullFormReading: 'shi1',
    examples: [
      ['屋', 'wu1'],
      ['局', 'ju2'],
      ['層', 'ceng2'],
    ],
  },
  '囗|fang1 kuang4': {
    shortMeaning: 'enclosure',
    fullForm: '囗',
    fullFormReading: 'wei2',
    examples: [
      ['國', 'guo2'],
      ['園', 'yuan2'],
      ['圖', 'tu2'],
    ],
  },
  '冫|liang3 dian3 shui3': {
    shortMeaning: 'ice',
    fullForm: '冰',
    fullFormReading: 'bing1',
    examples: [
      ['冷', 'leng3'],
      ['冰', 'bing1'],
      ['凍', 'dong4'],
    ],
  },
  '巾|jin1 zi4 pang2': {
    shortMeaning: 'cloth',
    fullForm: '巾',
    fullFormReading: 'jin1',
    examples: [
      ['帽', 'mao4'],
      ['帶', 'dai4'],
      ['布', 'bu4'],
    ],
  },
  '彳|shuang1 ren2 pang2': {
    shortMeaning: 'step',
    fullForm: '彳',
    fullFormReading: 'chi4',
    examples: [
      ['很', 'hen3'],
      ['得', 'de2'],
      ['往', 'wang3'],
    ],
  },
  '子|zi3 zi4 pang2': {
    shortMeaning: 'child',
    fullForm: '子',
    fullFormReading: 'zi3',
    examples: [
      ['孩', 'hai2'],
      ['學', 'xue2'],
      ['字', 'zi4'],
    ],
  },
};
