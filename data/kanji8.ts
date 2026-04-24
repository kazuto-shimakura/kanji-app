export interface KanjiData {
  kanji: string;
  reading: string;
  word: string;
  wordReading: string;
  meaning: string;
  strokeCount: number;
}

export const kanjiList: KanjiData[] = [
  { kanji: "学", reading: "がく",  word: "学校",  wordReading: "がっこう",  meaning: "まなぶこと",       strokeCount: 8  },
  { kanji: "校", reading: "こう",  word: "学校",  wordReading: "がっこう",  meaning: "まなびや",         strokeCount: 10 },
  { kanji: "山", reading: "やま",  word: "山道",  wordReading: "やまみち",  meaning: "やま",             strokeCount: 3  },
  { kanji: "川", reading: "かわ",  word: "川原",  wordReading: "かわら",    meaning: "かわ",             strokeCount: 3  },
  { kanji: "空", reading: "そら",  word: "青空",  wordReading: "あおぞら",  meaning: "そら",             strokeCount: 8  },
  { kanji: "雨", reading: "あめ",  word: "大雨",  wordReading: "おおあめ",  meaning: "あめがふること",   strokeCount: 8  },
  { kanji: "花", reading: "はな",  word: "花火",  wordReading: "はなび",    meaning: "はな",             strokeCount: 7  },
  { kanji: "草", reading: "くさ",  word: "草原",  wordReading: "そうげん",  meaning: "くさ",             strokeCount: 9  },
  { kanji: "森", reading: "もり",  word: "森林",  wordReading: "しんりん",  meaning: "もり",             strokeCount: 12 },
  { kanji: "石", reading: "いし",  word: "石橋",  wordReading: "いしばし",  meaning: "いし",             strokeCount: 5  },
  { kanji: "土", reading: "つち",  word: "土地",  wordReading: "とち",      meaning: "つち・だいち",     strokeCount: 3  },
  { kanji: "木", reading: "き",    word: "木立",  wordReading: "こだち",    meaning: "き・もくざい",     strokeCount: 4  },
  { kanji: "火", reading: "ひ",    word: "火山",  wordReading: "かざん",    meaning: "ひ",               strokeCount: 4  },
  { kanji: "水", reading: "みず",  word: "水道",  wordReading: "すいどう",  meaning: "みず",             strokeCount: 4  },
  { kanji: "金", reading: "きん",  word: "黄金",  wordReading: "おうごん",  meaning: "かね・きん",       strokeCount: 8  },
  { kanji: "月", reading: "つき",  word: "月光",  wordReading: "げっこう",  meaning: "つき",             strokeCount: 4  },
  { kanji: "日", reading: "ひ",    word: "日光",  wordReading: "にっこう",  meaning: "ひ・たいよう",     strokeCount: 4  },
  { kanji: "年", reading: "ねん",  word: "今年",  wordReading: "ことし",    meaning: "とし・ねん",       strokeCount: 6  },
  { kanji: "気", reading: "き",    word: "元気",  wordReading: "げんき",    meaning: "きもち・いきおい", strokeCount: 6  },
  { kanji: "電", reading: "でん",  word: "電気",  wordReading: "でんき",    meaning: "でんき",           strokeCount: 13 },
];

export const getRandomQuestion = (exclude: string[] = []): KanjiData => {
  const available = kanjiList.filter((k) => !exclude.includes(k.kanji));
  const list = available.length > 0 ? available : kanjiList;
  return list[Math.floor(Math.random() * list.length)];
};

export const getReadingChoices = (correct: KanjiData): string[] => {
  const wrongChoices = kanjiList
    .filter((k) => k.wordReading !== correct.wordReading)
    .map((k) => k.wordReading);
  const shuffled = wrongChoices.sort(() => Math.random() - 0.5).slice(0, 3);
  return [...shuffled, correct.wordReading].sort(() => Math.random() - 0.5);
};
