import { useCallback, useEffect, useRef, useState } from 'react';

const TARGET_VOLUME = 0.28;
const DUCKED_VOLUME = 0.02;

export function AmbientAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number>(0);
  const enabledRef = useRef<boolean>(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const rampVolume = useCallback(
    (to: number, durationMs: number, onComplete?: () => void) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (fadeRafRef.current) {
        window.cancelAnimationFrame(fadeRafRef.current);
        fadeRafRef.current = 0;
      }

      const from = audio.volume;
      const start = performance.now();

      const step = (now: number) => {
        const elapsed = now - start;
        const t = Math.min(1, elapsed / Math.max(1, durationMs));
        const eased = t * (2 - t);
        audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));

        if (t < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = 0;
          onComplete?.();
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    []
  );

  const toggleSound = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (enabledRef.current) {
      enabledRef.current = false;
      setIsPlaying(false);
      rampVolume(0, 420, () => {
        if (!enabledRef.current) {
          audio.pause();
        }
      });
      return;
    }

    try {
      audio.volume = 0;
      await audio.play();
      enabledRef.current = true;
      setIsPlaying(true);
      rampVolume(TARGET_VOLUME, 1200);
    } catch {
      enabledRef.current = false;
      setIsPlaying(false);
    }
  }, [rampVolume]);

  // Auto-duck ambient piano whenever any unmuted video (e.g., highlight film) plays,
  // and pause cleanly if the user switches away to another browser tab.
  useEffect(() => {
    const syncVideoDucking = () => {
      if (!enabledRef.current) return;
      const videos = Array.from(document.querySelectorAll('video'));
      const anyAudibleVideo = videos.some(
        (v) => !v.paused && !v.ended && !v.muted && v.volume > 0
      );
      rampVolume(anyAudibleVideo ? DUCKED_VOLUME : TARGET_VOLUME, 500);
    };

    const onVisibilityChange = () => {
      const audio = audioRef.current;
      if (!audio || !enabledRef.current) return;
      if (document.hidden) {
        rampVolume(0, 250, () => {
          if (document.hidden) audio.pause();
        });
      } else {
        audio
          .play()
          .then(() => syncVideoDucking())
          .catch(() => {});
      }
    };

    const onMediaEvent = (e: Event) => {
      if (e.target instanceof HTMLVideoElement) {
        syncVideoDucking();
      }
    };

    document.addEventListener('play', onMediaEvent, true);
    document.addEventListener('pause', onMediaEvent, true);
    document.addEventListener('ended', onMediaEvent, true);
    document.addEventListener('volumechange', onMediaEvent, true);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      if (fadeRafRef.current) window.cancelAnimationFrame(fadeRafRef.current);
      document.removeEventListener('play', onMediaEvent, true);
      document.removeEventListener('pause', onMediaEvent, true);
      document.removeEventListener('ended', onMediaEvent, true);
      document.removeEventListener('volumechange', onMediaEvent, true);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [rampVolume]);

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/golden-hour-garden.mp3"
        loop
        preload="none"
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? 'Mute ambient music' : 'Play ambient music'}
        title={isPlaying ? 'Mute ambient music' : 'Play ambient music'}
        className="fixed right-4 bottom-4 z-[90] inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-espresso/15 bg-alabaster/95 px-4 py-2 text-espresso shadow-[0_8px_28px_rgba(19,16,14,0.16)] backdrop-blur-md transition-colors hover:border-brass hover:bg-alabaster sm:right-6 sm:bottom-6 lg:z-[110]"
      >
        <span className="flex h-3.5 items-end gap-[2.5px]" aria-hidden="true">
          <span
            className={`w-[1.5px] rounded-full transition-colors ${
              isPlaying
                ? 'atelier-eq-bar h-3.5 bg-brass'
                : 'h-1.5 bg-espresso/45'
            }`}
          />
          <span
            className={`w-[1.5px] rounded-full transition-colors ${
              isPlaying
                ? 'atelier-eq-bar atelier-eq-bar-delay-1 h-3.5 bg-brass'
                : 'h-2.5 bg-espresso/45'
            }`}
          />
          <span
            className={`w-[1.5px] rounded-full transition-colors ${
              isPlaying
                ? 'atelier-eq-bar atelier-eq-bar-delay-2 h-3.5 bg-brass'
                : 'h-1.5 bg-espresso/45'
            }`}
          />
        </span>

        <span className="text-[11px] font-medium tracking-[0.16em] uppercase">
          {isPlaying ? 'Sound On' : 'Sound'}
        </span>
      </button>
    </>
  );
}
