import {
  PROFANITY_NOTICE,
  SIMPLE_PROFANITY_NOTICE,
  profanityNoticeFor,
} from '../profanityNoticeText';

describe('profanityNoticeFor', () => {
  it('gives the owner the full notice and other profiles the simpler one', () => {
    expect(profanityNoticeFor(true).message).toBe(PROFANITY_NOTICE);
    expect(profanityNoticeFor(false).message).toBe(SIMPLE_PROFANITY_NOTICE);
  });
});
