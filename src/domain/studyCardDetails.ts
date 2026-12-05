// What a special practice card (a component or a zhuyin symbol) reveals, beyond a word's usual
// reading and meanings.

/** A character or word that uses the card's component or sound, with its numbered reading. */
export interface StudyCardExample {
  text: string;
  reading: string;
}

export interface StudyCardDetails {
  /** A short meaning, e.g. "grass"; absent for sound cards such as zhuyin. */
  meaning?: string;
  /** The sound in the learner's romanization, e.g. "b" for ㄅ; absent when a reading is given. */
  soundLabel?: string;
  /** The character the item is a form of and its numbered reading, e.g. 水 shui3 for 氵. */
  fullForm?: StudyCardExample;
  /** The item's name, which says what it is and where it sits, e.g. 草字頭 cao3 zi4 tou2. */
  description?: StudyCardExample;
  examples: StudyCardExample[];
}
