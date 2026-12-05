/**
 * Zhuyin study cards: the 37 zhuyin symbols and the tone marks. Each card shows a symbol; its
 * reading is an example character's, and its meanings give the sound and the example
 * (ㄅ: "b", "as in 八 bā"). The table is small and fixed, so it lives in code, not in a pack.
 */

interface ZhuyinStudyCard {
  symbol: string;
  /** What the symbol sounds like, in pinyin terms. */
  sound: string;
  /** An everyday Traditional character using it, and that character's numbered pinyin. */
  example: string;
  exampleReading: string;
  /** Everyday words using the symbol, for its special practice card. Curated for review. */
  examples: readonly (readonly [word: string, reading: string])[];
}

export const ZHUYIN_STUDY_LIST_NAME = 'Zhuyin';

export const ZHUYIN_STUDY_CARDS: readonly ZhuyinStudyCard[] = [
  {
    symbol: 'ㄅ',
    sound: 'b',
    example: '八',
    exampleReading: 'ba1',
    examples: [
      ['八', 'ba1'],
      ['爸爸', 'ba4 ba5'],
      ['不', 'bu4'],
    ],
  },
  {
    symbol: 'ㄆ',
    sound: 'p',
    example: '爬',
    exampleReading: 'pa2',
    examples: [
      ['朋友', 'peng2 you3'],
      ['跑', 'pao3'],
      ['蘋果', 'ping2 guo3'],
    ],
  },
  {
    symbol: 'ㄇ',
    sound: 'm',
    example: '媽',
    exampleReading: 'ma1',
    examples: [
      ['媽媽', 'ma1 ma5'],
      ['貓', 'mao1'],
      ['米飯', 'mi3 fan4'],
    ],
  },
  {
    symbol: 'ㄈ',
    sound: 'f',
    example: '飛',
    exampleReading: 'fei1',
    examples: [
      ['飛機', 'fei1 ji1'],
      ['飯', 'fan4'],
      ['風', 'feng1'],
    ],
  },
  {
    symbol: 'ㄉ',
    sound: 'd',
    example: '大',
    exampleReading: 'da4',
    examples: [
      ['大', 'da4'],
      ['弟弟', 'di4 di5'],
      ['多', 'duo1'],
    ],
  },
  {
    symbol: 'ㄊ',
    sound: 't',
    example: '他',
    exampleReading: 'ta1',
    examples: [
      ['他', 'ta1'],
      ['天', 'tian1'],
      ['太陽', 'tai4 yang2'],
    ],
  },
  {
    symbol: 'ㄋ',
    sound: 'n',
    example: '你',
    exampleReading: 'ni3',
    examples: [
      ['你', 'ni3'],
      ['牛奶', 'niu2 nai3'],
      ['女生', 'nu:3 sheng1'],
    ],
  },
  {
    symbol: 'ㄌ',
    sound: 'l',
    example: '來',
    exampleReading: 'lai2',
    examples: [
      ['來', 'lai2'],
      ['老師', 'lao3 shi1'],
      ['綠', 'lu:4'],
    ],
  },
  {
    symbol: 'ㄍ',
    sound: 'g',
    example: '哥',
    exampleReading: 'ge1',
    examples: [
      ['哥哥', 'ge1 ge5'],
      ['狗', 'gou3'],
      ['高', 'gao1'],
    ],
  },
  {
    symbol: 'ㄎ',
    sound: 'k',
    example: '口',
    exampleReading: 'kou3',
    examples: [
      ['口', 'kou3'],
      ['看', 'kan4'],
      ['可以', 'ke3 yi3'],
    ],
  },
  {
    symbol: 'ㄏ',
    sound: 'h',
    example: '好',
    exampleReading: 'hao3',
    examples: [
      ['好', 'hao3'],
      ['喝水', 'he1 shui3'],
      ['紅', 'hong2'],
    ],
  },
  {
    symbol: 'ㄐ',
    sound: 'j',
    example: '家',
    exampleReading: 'jia1',
    examples: [
      ['家', 'jia1'],
      ['雞', 'ji1'],
      ['九', 'jiu3'],
    ],
  },
  {
    symbol: 'ㄑ',
    sound: 'q',
    example: '去',
    exampleReading: 'qu4',
    examples: [
      ['去', 'qu4'],
      ['七', 'qi1'],
      ['錢', 'qian2'],
    ],
  },
  {
    symbol: 'ㄒ',
    sound: 'x',
    example: '小',
    exampleReading: 'xiao3',
    examples: [
      ['小', 'xiao3'],
      ['謝謝', 'xie4 xie5'],
      ['西瓜', 'xi1 gua1'],
    ],
  },
  {
    symbol: 'ㄓ',
    sound: 'zh',
    example: '中',
    exampleReading: 'zhong1',
    examples: [
      ['中', 'zhong1'],
      ['桌子', 'zhuo1 zi5'],
      ['紙', 'zhi3'],
    ],
  },
  {
    symbol: 'ㄔ',
    sound: 'ch',
    example: '吃',
    exampleReading: 'chi1',
    examples: [
      ['吃', 'chi1'],
      ['車', 'che1'],
      ['茶', 'cha2'],
    ],
  },
  {
    symbol: 'ㄕ',
    sound: 'sh',
    example: '是',
    exampleReading: 'shi4',
    examples: [
      ['是', 'shi4'],
      ['書', 'shu1'],
      ['水', 'shui3'],
    ],
  },
  {
    symbol: 'ㄖ',
    sound: 'r',
    example: '日',
    exampleReading: 'ri4',
    examples: [
      ['日', 'ri4'],
      ['熱', 're4'],
      ['人', 'ren2'],
    ],
  },
  {
    symbol: 'ㄗ',
    sound: 'z',
    example: '字',
    exampleReading: 'zi4',
    examples: [
      ['字', 'zi4'],
      ['走', 'zou3'],
      ['早', 'zao3'],
    ],
  },
  {
    symbol: 'ㄘ',
    sound: 'c',
    example: '菜',
    exampleReading: 'cai4',
    examples: [
      ['菜', 'cai4'],
      ['草', 'cao3'],
      ['錯', 'cuo4'],
    ],
  },
  {
    symbol: 'ㄙ',
    sound: 's',
    example: '四',
    exampleReading: 'si4',
    examples: [
      ['四', 'si4'],
      ['三', 'san1'],
      ['送', 'song4'],
    ],
  },
  {
    symbol: 'ㄧ',
    sound: 'i (yi on its own)',
    example: '一',
    exampleReading: 'yi1',
    examples: [
      ['一', 'yi1'],
      ['有', 'you3'],
      ['也', 'ye3'],
    ],
  },
  {
    symbol: 'ㄨ',
    sound: 'u (wu on its own)',
    example: '五',
    exampleReading: 'wu3',
    examples: [
      ['五', 'wu3'],
      ['我', 'wo3'],
      ['外', 'wai4'],
    ],
  },
  {
    symbol: 'ㄩ',
    sound: 'ü (yu on its own)',
    example: '魚',
    exampleReading: 'yu2',
    examples: [
      ['魚', 'yu2'],
      ['雨', 'yu3'],
      ['月', 'yue4'],
    ],
  },
  {
    symbol: 'ㄚ',
    sound: 'a',
    example: '啊',
    exampleReading: 'a1',
    examples: [
      ['啊', 'a1'],
      ['八', 'ba1'],
      ['大', 'da4'],
    ],
  },
  {
    symbol: 'ㄛ',
    sound: 'o',
    example: '喔',
    exampleReading: 'o1',
    examples: [
      ['喔', 'o1'],
      ['我', 'wo3'],
      ['多', 'duo1'],
    ],
  },
  {
    symbol: 'ㄜ',
    sound: 'e',
    example: '餓',
    exampleReading: 'e4',
    examples: [
      ['餓', 'e4'],
      ['哥哥', 'ge1 ge5'],
      ['喝', 'he1'],
    ],
  },
  {
    symbol: 'ㄝ',
    sound: 'ê (the e in ie, ye)',
    example: '也',
    exampleReading: 'ye3',
    examples: [
      ['也', 'ye3'],
      ['謝謝', 'xie4 xie5'],
      ['姐姐', 'jie3 jie5'],
    ],
  },
  {
    symbol: 'ㄞ',
    sound: 'ai',
    example: '愛',
    exampleReading: 'ai4',
    examples: [
      ['愛', 'ai4'],
      ['來', 'lai2'],
      ['白', 'bai2'],
    ],
  },
  {
    symbol: 'ㄟ',
    sound: 'ei',
    example: '黑',
    exampleReading: 'hei1',
    examples: [
      ['黑', 'hei1'],
      ['給', 'gei3'],
      ['飛', 'fei1'],
    ],
  },
  {
    symbol: 'ㄠ',
    sound: 'ao',
    example: '包',
    exampleReading: 'bao1',
    examples: [
      ['包', 'bao1'],
      ['好', 'hao3'],
      ['貓', 'mao1'],
    ],
  },
  {
    symbol: 'ㄡ',
    sound: 'ou',
    example: '狗',
    exampleReading: 'gou3',
    examples: [
      ['狗', 'gou3'],
      ['口', 'kou3'],
      ['手', 'shou3'],
    ],
  },
  {
    symbol: 'ㄢ',
    sound: 'an',
    example: '安',
    exampleReading: 'an1',
    examples: [
      ['安', 'an1'],
      ['飯', 'fan4'],
      ['看', 'kan4'],
    ],
  },
  {
    symbol: 'ㄣ',
    sound: 'en',
    example: '門',
    exampleReading: 'men2',
    examples: [
      ['門', 'men2'],
      ['人', 'ren2'],
      ['很', 'hen3'],
    ],
  },
  {
    symbol: 'ㄤ',
    sound: 'ang',
    example: '忙',
    exampleReading: 'mang2',
    examples: [
      ['忙', 'mang2'],
      ['糖', 'tang2'],
      ['上', 'shang4'],
    ],
  },
  {
    symbol: 'ㄥ',
    sound: 'eng',
    example: '冷',
    exampleReading: 'leng3',
    examples: [
      ['冷', 'leng3'],
      ['風', 'feng1'],
      ['朋友', 'peng2 you3'],
    ],
  },
  {
    symbol: 'ㄦ',
    sound: 'er',
    example: '二',
    exampleReading: 'er4',
    examples: [
      ['二', 'er4'],
      ['兒子', 'er2 zi5'],
      ['耳朵', 'er3 duo5'],
    ],
  },
  {
    symbol: 'ˉ',
    sound: 'first tone: high and level (usually not written)',
    example: '媽',
    exampleReading: 'ma1',
    examples: [
      ['媽', 'ma1'],
      ['天', 'tian1'],
      ['書', 'shu1'],
    ],
  },
  {
    symbol: 'ˊ',
    sound: 'second tone: rising',
    example: '麻',
    exampleReading: 'ma2',
    examples: [
      ['麻', 'ma2'],
      ['人', 'ren2'],
      ['來', 'lai2'],
    ],
  },
  {
    symbol: 'ˇ',
    sound: 'third tone: dipping',
    example: '馬',
    exampleReading: 'ma3',
    examples: [
      ['馬', 'ma3'],
      ['你', 'ni3'],
      ['好', 'hao3'],
    ],
  },
  {
    symbol: 'ˋ',
    sound: 'fourth tone: falling',
    example: '罵',
    exampleReading: 'ma4',
    examples: [
      ['罵', 'ma4'],
      ['大', 'da4'],
      ['是', 'shi4'],
    ],
  },
  {
    symbol: '˙',
    sound: 'neutral tone: light and short',
    example: '嗎',
    exampleReading: 'ma5',
    examples: [
      ['嗎', 'ma5'],
      ['的', 'de5'],
      ['呢', 'ne5'],
    ],
  },
];

export interface ZhuyinStudyWord {
  headword: string;
  reading: string;
  definitions: string[];
}

/**
 * The cards as words. Examples are converted to the profile's script (媽 → 妈 for Simplified)
 * and their readings formatted for the "as in" meaning.
 */
export function zhuyinStudyWords(
  convertToScript: (text: string) => string,
  formatReading: (numberedReading: string) => string,
): ZhuyinStudyWord[] {
  return ZHUYIN_STUDY_CARDS.map((card) => ({
    headword: card.symbol,
    reading: card.exampleReading,
    definitions: [
      card.sound,
      `as in ${convertToScript(card.example)} ${formatReading(card.exampleReading)}`,
    ],
  }));
}
