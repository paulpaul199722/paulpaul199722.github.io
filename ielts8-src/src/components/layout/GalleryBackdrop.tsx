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

const GALLERY_CHAPTERS: readonly GalleryChapter[] = [
  'home',
  'study',
  'complete',
  'sunday',
  'dashboard',
  'vocab',
];

const LIGHT_CHAPTER_AURA: Record<GalleryChapter, string> = {
  home: [
    'radial-gradient(ellipse 70% 58% at 86% 8%, rgba(255, 249, 235, 0.94) 0%, rgba(242, 230, 208, 0.44) 44%, transparent 74%)',
    'radial-gradient(ellipse 46% 38% at 16% 18%, rgba(255, 252, 244, 0.56) 0%, transparent 72%)',
    'radial-gradient(ellipse 52% 46% at 90% 84%, rgba(14, 77, 59, 0.06) 0%, transparent 72%)',
  ].join(', '),
  complete: [
    'radial-gradient(ellipse 72% 58% at 50% 6%, rgba(218, 238, 229, 0.78) 0%, rgba(255, 249, 234, 0.52) 46%, transparent 76%)',
    'radial-gradient(ellipse 46% 40% at 20% 18%, rgba(247, 232, 198, 0.42) 0%, transparent 70%)',
    'radial-gradient(ellipse 50% 44% at 84% 78%, rgba(14, 77, 59, 0.07) 0%, transparent 72%)',
  ].join(', '),
  study: [
    'radial-gradient(ellipse 74% 48% at 50% 0%, rgba(255, 254, 251, 0.88) 0%, rgba(244, 241, 234, 0.34) 48%, transparent 72%)',
    'radial-gradient(ellipse 64% 38% at 50% 100%, rgba(14, 77, 59, 0.035) 0%, transparent 72%)',
  ].join(', '),
  dashboard: [
    'radial-gradient(ellipse 64% 54% at 84% 12%, rgba(224, 239, 232, 0.58) 0%, rgba(242, 239, 232, 0.34) 48%, transparent 76%)',
    'radial-gradient(ellipse 44% 38% at 18% 20%, rgba(255, 254, 251, 0.5) 0%, transparent 72%)',
  ].join(', '),
  sunday: [
    'radial-gradient(ellipse 68% 56% at 82% 10%, rgba(250, 235, 206, 0.68) 0%, rgba(245, 228, 200, 0.34) 46%, transparent 76%)',
    'radial-gradient(ellipse 52% 44% at 18% 82%, rgba(232, 213, 176, 0.28) 0%, transparent 74%)',
  ].join(', '),
  vocab: [
    'radial-gradient(ellipse 66% 54% at 78% 12%, rgba(244, 239, 228, 0.68) 0%, rgba(226, 239, 233, 0.34) 48%, transparent 76%)',
    'radial-gradient(ellipse 46% 40% at 88% 86%, rgba(14, 77, 59, 0.04) 0%, transparent 72%)',
  ].join(', '),
};

const DARK_CHAPTER_AURA: Record<GalleryChapter, string> = {
  home: [
    'radial-gradient(ellipse 66% 54% at 86% 10%, rgba(110, 196, 154, 0.12) 0%, rgba(23, 45, 37, 0.44) 44%, transparent 74%)',
    'radial-gradient(ellipse 50% 44% at 14% 88%, rgba(240, 236, 228, 0.035) 0%, transparent 70%)',
  ].join(', '),
  complete: [
    'radial-gradient(ellipse 68% 54% at 50% 6%, rgba(110, 196, 154, 0.18) 0%, rgba(23, 45, 37, 0.44) 46%, transparent 76%)',
    'radial-gradient(ellipse 46% 38% at 76% 24%, rgba(229, 190, 120, 0.07) 0%, transparent 70%)',
  ].join(', '),
  study:
    'radial-gradient(ellipse 70% 46% at 50% 0%, rgba(29, 44, 39, 0.72) 0%, rgba(15, 21, 19, 0.28) 48%, transparent 72%)',
  dashboard: [
    'radial-gradient(ellipse 62% 52% at 84% 14%, rgba(110, 196, 154, 0.11) 0%, rgba(23, 45, 37, 0.36) 48%, transparent 76%)',
  ].join(', '),
  sunday: [
    'radial-gradient(ellipse 64% 52% at 82% 12%, rgba(229, 190, 120, 0.11) 0%, rgba(43, 33, 17, 0.34) 46%, transparent 76%)',
  ].join(', '),
  vocab: [
    'radial-gradient(ellipse 62% 50% at 80% 12%, rgba(110, 196, 154, 0.09) 0%, rgba(23, 32, 29, 0.4) 48%, transparent 76%)',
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

  const auraPalette = theme === 'dark' ? DARK_CHAPTER_AURA : LIGHT_CHAPTER_AURA;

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
      {GALLERY_CHAPTERS.map((chapterId) => {
        const isActive = chapter === chapterId;
        return (
          <div
            key={chapterId}
            data-aura-chapter={chapterId}
            data-aura-active={isActive ? 'true' : 'false'}
            className={[
              'pointer-events-none transition-opacity duration-500 ease-[var(--ease-out)] motion-reduce:transition-none',
              isActive ? 'opacity-100' : 'opacity-0',
            ].join(' ')}
            style={{ backgroundImage: auraPalette[chapterId] }}
          />
        );
      })}
    </div>
  );
}
