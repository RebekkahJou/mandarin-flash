import { useState } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import {
  CARD_TEXT_SIZE_SCALES,
  FULL_FIT_SCALE,
  canShrinkFurther,
  fittedFontSize,
  fittedLetterSpacing,
  hasContentBelow,
  nextFitScale,
} from '../../domain/cardTextFit';
import { useSettings } from '../AppServicesContext';

/**
 * Sizes a flashcard's text from Settings and, when a card's content is taller than the card,
 * shrinks it in steps (if allowed) and then turns on scrolling, telling the card while more of it
 * is below. Scrolling stays off on cards that fit, so up and down swipes still answer. Each new
 * card or reveal starts again at full size, scrolled to the top.
 */
export function useCardTextFit(cardKey: string) {
  const { cardTextSize, allowsSmallerCardText } = useSettings().settings;
  // Kept with the card and settings it was worked out for, so anything new starts at full size.
  const fitKey = `${cardKey}:${cardTextSize}:${String(allowsSmallerCardText)}`;
  const [fitted, setFitted] = useState({ key: fitKey, scale: FULL_FIT_SCALE });
  const fitScale = fitted.key === fitKey ? fitted.scale : FULL_FIT_SCALE;
  const [visibleHeight, setVisibleHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [scrolled, setScrolled] = useState({ key: fitKey, offset: 0 });
  const scrollOffset = scrolled.key === fitKey ? scrolled.offset : 0;
  const textSizeScale = CARD_TEXT_SIZE_SCALES[cardTextSize];

  const shrinkIfOverflowing = (nextContentHeight: number, nextVisibleHeight: number) => {
    if (!allowsSmallerCardText || !canShrinkFurther(fitScale)) return;
    const nextScale = nextFitScale(fitScale, nextContentHeight, nextVisibleHeight);
    if (nextScale !== fitScale) setFitted({ key: fitKey, scale: nextScale });
  };

  const onScrollLayout = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    setVisibleHeight(height);
    shrinkIfOverflowing(contentHeight, height);
  };

  const onContentSizeChange = (_width: number, height: number) => {
    setContentHeight(height);
    shrinkIfOverflowing(height, visibleHeight);
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) =>
    setScrolled({ key: fitKey, offset: event.nativeEvent.contentOffset.y });

  const fontSizeFor = (baseSize: number, minimumSize: number) =>
    fittedFontSize(baseSize, minimumSize, textSizeScale, fitScale);

  return {
    /** Changes with each card and reveal; keying the scroll view on it starts it at the top. */
    fitKey,
    isScrollEnabled: visibleHeight > 0 && contentHeight > visibleHeight,
    /** The card scrolls and more of it is below; shown as a "More" hint. */
    hasMoreBelow: hasContentBelow(scrollOffset, visibleHeight, contentHeight),
    onScrollLayout,
    onContentSizeChange,
    onScroll,
    fontSizeFor,
    letterSpacingFor: (fontSize: number) => fittedLetterSpacing(fontSize, fitScale),
  };
}

export type CardTextFit = ReturnType<typeof useCardTextFit>;
