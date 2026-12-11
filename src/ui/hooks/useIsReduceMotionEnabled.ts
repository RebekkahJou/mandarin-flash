import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Follows the phone's reduce motion setting (Android: Remove animations), live. */
export function useIsReduceMotionEnabled(): boolean {
  const [isReduceMotionEnabled, setIsReduceMotionEnabled] = useState(false);
  useEffect(() => {
    let isMounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((isEnabled) => {
      if (isMounted) setIsReduceMotionEnabled(isEnabled);
    });
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setIsReduceMotionEnabled,
    );
    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);
  return isReduceMotionEnabled;
}
