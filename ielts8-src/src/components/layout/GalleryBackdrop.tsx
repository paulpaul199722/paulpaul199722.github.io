import { useEffect, useRef } from 'react';

export type GalleryChapter =
  | 'home'
  | 'study'
  | 'vocab'
  | 'sunday'
  | 'dashboard'
  | 'complete';

export interface GalleryBackdropProps {
  chapter: GalleryChapter;
  theme: 'light' | 'dark';
  className?: string;
}

export interface GalleryBackdropDiagnostics {
  chapter: GalleryChapter;
  theme: 'light' | 'dark';
  mode: 'webgl2' | 'fallback';
  isSleeping: boolean;
  calls: number;
  triangles: number;
  dpr: number;
  renderCount: number;
}

declare global {
  interface Window {
    __IELTS8_BG_DIAG__?: () => GalleryBackdropDiagnostics;
  }
}

const LIGHT_CHAPTER_AURA: Record<GalleryChapter, string> = {
  home: [
    'radial-gradient(ellipse 68% 56% at 86% 10%, rgba(255, 252, 244, 0.92) 0%, rgba(238, 230, 215, 0.36) 44%, transparent 74%)',
    'radial-gradient(ellipse 52% 46% at 92% 84%, rgba(14, 77, 59, 0.055) 0%, transparent 72%)',
  ].join(', '),
  complete: [
    'radial-gradient(ellipse 68% 54% at 50% 8%, rgba(228, 240, 234, 0.68) 0%, rgba(255, 254, 251, 0.44) 46%, transparent 76%)',
    'radial-gradient(ellipse 48% 42% at 84% 78%, rgba(14, 77, 59, 0.05) 0%, transparent 72%)',
  ].join(', '),
  study:
    'radial-gradient(ellipse 72% 46% at 50% 0%, rgba(255, 254, 251, 0.82) 0%, transparent 70%)',
  dashboard: [
    'radial-gradient(ellipse 62% 52% at 84% 14%, rgba(228, 240, 234, 0.46) 0%, rgba(242, 239, 232, 0.3) 48%, transparent 76%)',
  ].join(', '),
  sunday: [
    'radial-gradient(ellipse 64% 52% at 82% 12%, rgba(251, 240, 220, 0.52) 0%, rgba(255, 254, 251, 0.38) 46%, transparent 76%)',
  ].join(', '),
  vocab: [
    'radial-gradient(ellipse 64% 52% at 80% 12%, rgba(242, 239, 232, 0.56) 0%, rgba(228, 240, 234, 0.26) 48%, transparent 76%)',
  ].join(', '),
};

const DARK_CHAPTER_AURA: Record<GalleryChapter, string> = {
  home: [
    'radial-gradient(ellipse 64% 52% at 86% 10%, rgba(110, 196, 154, 0.11) 0%, rgba(23, 45, 37, 0.42) 44%, transparent 74%)',
    'radial-gradient(ellipse 50% 44% at 14% 88%, rgba(240, 236, 228, 0.03) 0%, transparent 70%)',
  ].join(', '),
  complete: [
    'radial-gradient(ellipse 66% 52% at 50% 8%, rgba(110, 196, 154, 0.14) 0%, rgba(23, 45, 37, 0.38) 46%, transparent 76%)',
  ].join(', '),
  study:
    'radial-gradient(ellipse 68% 44% at 50% 0%, rgba(23, 32, 29, 0.65) 0%, transparent 70%)',
  dashboard: [
    'radial-gradient(ellipse 60% 50% at 84% 14%, rgba(110, 196, 154, 0.09) 0%, rgba(23, 45, 37, 0.32) 48%, transparent 76%)',
  ].join(', '),
  sunday: [
    'radial-gradient(ellipse 62% 50% at 82% 12%, rgba(229, 190, 120, 0.075) 0%, rgba(23, 32, 29, 0.38) 46%, transparent 76%)',
  ].join(', '),
  vocab: [
    'radial-gradient(ellipse 62% 50% at 80% 12%, rgba(110, 196, 154, 0.075) 0%, rgba(23, 32, 29, 0.36) 48%, transparent 76%)',
  ].join(', '),
};

export function GalleryBackdrop({
  chapter,
  theme,
  className = '',
}: GalleryBackdropProps) {
  const chapterRef = useRef<GalleryChapter>(chapter);
  const themeRef = useRef<'light' | 'dark'>(theme);

  chapterRef.current = chapter;
  themeRef.current = theme;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const getDiag = (): GalleryBackdropDiagnostics => ({
      chapter: chapterRef.current,
      theme: themeRef.current,
      mode: 'fallback',
      isSleeping: true,
      calls: 0,
      triangles: 0,
      dpr: 0,
      renderCount: 0,
    });

    window.__IELTS8_BG_DIAG__ = getDiag;
    return () => {
      if (window.__IELTS8_BG_DIAG__ === getDiag) {
        delete window.__IELTS8_BG_DIAG__;
      }
    };
  }, []);

  const ambientAura =
    theme === 'dark' ? DARK_CHAPTER_AURA[chapter] : LIGHT_CHAPTER_AURA[chapter];

  return (
    <div
      className={[
        'gallery-stage fixed inset-0 z-0 pointer-events-none overflow-hidden',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      data-scene-state="fallback"
      data-chapter={chapter}
      data-theme={theme}
      aria-hidden="true"
    >
      <div className="gallery-fallback-wall pointer-events-none" />
      <div
        className="pointer-events-none transition-opacity duration-500 ease-[var(--ease-out)] motion-reduce:transition-none"
        style={{ backgroundImage: ambientAura }}
      />
    </div>
  );
}
