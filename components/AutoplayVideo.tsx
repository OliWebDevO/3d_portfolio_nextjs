'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from '@/hooks/useTranslation';

// Screen recordings of the live headers, in /public/videos/<name>-<variant>.{webm,mp4}
export const projectVideos: Record<string, string> = {
  'felix-zurstrassen': 'felix',
  nasirian: 'nasirian',
};

type Props = {
  name?: string;
  variant: 'desktop' | 'mobile';
  className?: string;
  toggleClassName?: string;
  children: (video: ReactNode | null, toggle: ReactNode | null) => ReactNode;
};

/**
 * Muted looping video overlaid on the project image. It loads right after the page, starts before it
 * scrolls into view (so it is already running on arrival) and pauses once far off screen. It fades in
 * once playing, so the (lazy, optimized) image stays the poster.
 * Not rendered at all with reduced motion or Save-Data.
 * Render prop so the pause button can sit outside the card link (no button inside <a>).
 */
export default function AutoplayVideo({ name, variant, className, toggleClassName, children }: Props) {
  const { t } = useTranslation();
  const ref = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const update = () => setEnabled(!reduce.matches && !saveData);
    update();
    reduce.addEventListener('change', update);
    return () => reduce.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || userPaused) {
      v?.pause();
      return;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const nearby = { rootMargin: '75% 0px' };
    // In the slider, buffer every video as soon as the slider is near, even on slides still hidden
    const bufferIo = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) v.preload = 'auto';
    }, nearby);
    const playIo = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      nearby
    );
    // Wait for the page itself to be loaded, so the videos never slow down the first display
    const start = () => {
      timer = setTimeout(() => {
        bufferIo.observe(v.closest('.swiper') ?? v);
        playIo.observe(v);
      }, 300);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      clearTimeout(timer);
      bufferIo.disconnect();
      playIo.disconnect();
      v.pause();
    };
  }, [enabled, userPaused]);

  if (!name || !enabled) return <>{children(null, null)}</>;

  const base = `/videos/${name}-${variant}`;
  const video = (
    <video
      ref={ref}
      className={`${className ?? ''} transition-opacity duration-500 ${started ? 'opacity-100' : 'opacity-0'}`}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      onPlaying={() => setStarted(true)}
    >
      <source src={`${base}.webm`} type="video/webm" />
      <source src={`${base}.mp4`} type="video/mp4" />
    </video>
  );

  const toggle = (
    <button
      type="button"
      onClick={() => setUserPaused((p) => !p)}
      aria-label={userPaused ? t.common.playVideo : t.common.pauseVideo}
      className={`video-toggle ${toggleClassName ?? ''}`}
    >
      {userPaused ? (
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
      )}
    </button>
  );

  return <>{children(video, toggle)}</>;
}
