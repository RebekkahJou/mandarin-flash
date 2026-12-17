export enum SwipeAnswer {
  Missed = 'missed',
  PartlyCorrect = 'partly_correct',
  Gotten = 'gotten',
  Learned = 'learned',
}

/** How far (in dp) a card must be swiped to count as an answer; shorter swipes spring back. */
export const SWIPE_ANSWER_DISTANCE = 80;

/**
 * Left is missed, right is gotten, up is partly correct and down is learned (its frequency goes
 * down). The larger direction wins, so a slightly diagonal swipe still counts.
 */
export function swipeAnswerFor(dragX: number, dragY: number): SwipeAnswer | null {
  const isHorizontal = Math.abs(dragX) >= Math.abs(dragY);
  if (isHorizontal) {
    if (dragX <= -SWIPE_ANSWER_DISTANCE) return SwipeAnswer.Missed;
    if (dragX >= SWIPE_ANSWER_DISTANCE) return SwipeAnswer.Gotten;
    return null;
  }
  if (dragY >= SWIPE_ANSWER_DISTANCE) return SwipeAnswer.Learned;
  if (dragY <= -SWIPE_ANSWER_DISTANCE) return SwipeAnswer.PartlyCorrect;
  return null;
}

/** A distance on screen, in dp. */
export interface ScreenOffset {
  x: number;
  y: number;
}

/**
 * Where an answered card flies to: straight off the screen the way it was swiped, so it leaves
 * the same way the answer points.
 */
export function swipeExitOffset(answer: SwipeAnswer, screenSize: ScreenOffset): ScreenOffset {
  const exitOffsets: Record<SwipeAnswer, ScreenOffset> = {
    [SwipeAnswer.Missed]: { x: -screenSize.x, y: 0 },
    [SwipeAnswer.Gotten]: { x: screenSize.x, y: 0 },
    [SwipeAnswer.PartlyCorrect]: { x: 0, y: -screenSize.y },
    [SwipeAnswer.Learned]: { x: 0, y: screenSize.y },
  };
  return exitOffsets[answer];
}
