import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useKeyboardHeight } from '../hooks/useKeyboardHeight';
import { colors, radii, spacing } from '../theme';
import { PrimaryButton } from './PrimaryButton';

/** A second footer button, filled, beside the close button (e.g. "End set" next to "Keep going"). */
export interface ModalAction {
  label: string;
  onPress: () => void;
}

interface InfoModalProps {
  isVisible: boolean;
  onClose: () => void;
  children: ReactNode;
  closeLabel?: string;
  /** Tapping outside or pressing Back; defaults to onClose. Set it when closing has a side effect. */
  onDismiss?: () => void;
  primaryAction?: ModalAction;
}

/** A centered card over a dimmed background; tapping outside closes it. */
export function InfoModal({
  isVisible,
  onClose,
  children,
  closeLabel = 'Close',
  onDismiss = onClose,
  primaryAction,
}: InfoModalProps) {
  const primaryButton = primaryAction ? (
    <PrimaryButton label={primaryAction.label} onPress={primaryAction.onPress} />
  ) : null;
  const keyboardHeight = useKeyboardHeight();
  const overlayStyle = [styles.overlay, { paddingBottom: spacing.large + keyboardHeight }];
  return (
    <Modal visible={isVisible} transparent animationType="fade" onRequestClose={onDismiss}>
      <Pressable style={overlayStyle} onPress={onDismiss} accessibilityLabel="Close">
        <Pressable style={styles.card} onPress={() => undefined}>
          {/* Long content (e.g. many lists) scrolls, so the close button stays inside the card. */}
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentInner}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
          <View style={styles.footer}>
            <PrimaryButton label={closeLabel} onPress={onClose} isOutlined />
            {primaryButton}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.large,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.large,
    padding: spacing.large,
    gap: spacing.medium,
    maxHeight: '85%',
  },
  content: {
    flexShrink: 1,
  },
  contentInner: {
    gap: spacing.medium,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
});
