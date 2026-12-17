import {
  SWIPE_ANSWER_DISTANCE,
  SwipeAnswer,
  swipeAnswerFor,
  swipeExitOffset,
} from '../practiceSwipe';

const far = SWIPE_ANSWER_DISTANCE;

describe('swipeAnswerFor', () => {
  it('maps left, right, up and down to missed, gotten, partly correct and learned', () => {
    expect(swipeAnswerFor(-far, 0)).toBe(SwipeAnswer.Missed);
    expect(swipeAnswerFor(far, 0)).toBe(SwipeAnswer.Gotten);
    expect(swipeAnswerFor(0, -far)).toBe(SwipeAnswer.PartlyCorrect);
    expect(swipeAnswerFor(0, far)).toBe(SwipeAnswer.Learned);
  });

  it('ignores swipes that are too short', () => {
    expect(swipeAnswerFor(-(far - 1), 0)).toBeNull();
    expect(swipeAnswerFor(0, far - 1)).toBeNull();
    expect(swipeAnswerFor(0, -(far - 1))).toBeNull();
  });

  it('uses the larger direction for diagonal swipes', () => {
    expect(swipeAnswerFor(far * 1.5, far)).toBe(SwipeAnswer.Gotten);
    expect(swipeAnswerFor(-far, far * 1.5)).toBe(SwipeAnswer.Learned);
  });
});

describe('swipeExitOffset', () => {
  const screenSize = { x: 400, y: 900 };

  it('sends the card off the side it was swiped to', () => {
    expect(swipeExitOffset(SwipeAnswer.Missed, screenSize)).toEqual({ x: -400, y: 0 });
    expect(swipeExitOffset(SwipeAnswer.Gotten, screenSize)).toEqual({ x: 400, y: 0 });
  });

  it('sends the card off the top or bottom', () => {
    expect(swipeExitOffset(SwipeAnswer.PartlyCorrect, screenSize)).toEqual({ x: 0, y: -900 });
    expect(swipeExitOffset(SwipeAnswer.Learned, screenSize)).toEqual({ x: 0, y: 900 });
  });
});
