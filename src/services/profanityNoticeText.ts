// The notice shown before adding another profile, before turning on Read text in photos and in
// About: the dictionary and the world contain profanity, and the app leaves filtering it to the
// user.

export const PROFANITY_NOTICE_TITLE = 'A note about language';

export const PROFANITY_NOTICE =
  'The world contains profanity. Please be aware of what words minors are around and monitor the words that children using your phone have in their lists. Speak with them about what you consider appropriate language and how you want them to deal with profanity. This app respects your own personal judgment and preferences, and does not filter profane language for you.';

/**
 * The notice for other profiles turning on Read text in photos, often children, in simpler words.
 * The user's text, 2026-12-05.
 */
export const SIMPLE_PROFANITY_NOTICE =
  "Signs, menus, and books can have rude or unkind words in them. If you find a word and aren't sure it's okay to add, ask your guardian or the owner of this phone.";

export interface ProfanityNotice {
  title: string;
  message: string;
}

/** The full notice for the phone's owner; simpler words for everyone else. */
export function profanityNoticeFor(isOwner: boolean): ProfanityNotice {
  return {
    title: PROFANITY_NOTICE_TITLE,
    message: isOwner ? PROFANITY_NOTICE : SIMPLE_PROFANITY_NOTICE,
  };
}
