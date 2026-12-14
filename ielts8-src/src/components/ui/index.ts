import type { PartOfSpeech } from '../../types/ielts';

export const POS_LABELS: Record<PartOfSpeech, string> = {
  verb: '動詞',
  noun: '名詞',
  adj: '形容詞',
  adv: '副詞',
  phrase: '詞組',
};

export { Button, type ButtonProps, type ButtonVariant, type ButtonSize } from './Button';
export { Card, type CardProps, type CardElevation, type CardPadding } from './Card';
export { Badge, type BadgeProps, type BadgeTone, type BadgeSize } from './Badge';
export { Modal, type ModalProps, type ModalSize } from './Modal';
export { Toast, ToastViewport, type ToastProps, type ToastViewportProps, type ToastItem, type ToastTone } from './Toast';
export { Tabs, type TabsProps, type TabItem } from './Tabs';
export {
  ThemeToggle,
  applyThemePreference,
  resolveTheme,
  type ThemeToggleProps,
} from './ThemeToggle';
export { ProgressBar, type ProgressBarProps, type ProgressTone, type ProgressSize } from './ProgressBar';
export { MarkdownView, type MarkdownViewProps } from './MarkdownView';
export {
  AnimatedNumber,
  AudioWaveform,
  CelebrationConfetti,
  ProgressRing,
  SparkleBurst,
  useMagneticHover,
  type AnimatedNumberProps,
  type AudioWaveformProps,
  type CelebrationConfettiProps,
  type MagneticHoverHandlers,
  type MagneticHoverResult,
  type ProgressRingProps,
  type ProgressRingTone,
  type SparkleBurstProps,
  type SparkleBurstTone,
} from '../../lib/motion';
