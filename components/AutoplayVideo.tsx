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
 * Muted looping video overlaid on the project image: it buffers when the visitor scrolls near it,
 * first starts once the scroll has settled (starting a decoder mid-scroll drops frames), then keeps
 * playing whenever any part of it is on screen. It fades in once playing, so the (lazy, optimized) image stays the poster.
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
    let near = false;
    let visible = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const playWhenSettled = () => {
      clearTimeout(timer);
      timer = setTimeout(() => v.play().catch(() => {}), 150);
    };
    // Buffering waits for a first scroll, so the videos never weigh on the initial page load
    const onScroll = () => {
      if (near) v.preload = 'auto';
      if (visible && v.paused && v.currentTime === 0) playWhenSettled();
    };
    const nearIo = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; }, { rootMargin: '75% 0px' });
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          if (v.currentTime > 0) v.play().catch(() => {});
          else playWhenSettled();
        } else {
          clearTimeout(timer);
          v.pause();
        }
      }
    );
    nearIo.observe(v);
    io.observe(v);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      nearIo.disconnect();
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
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
