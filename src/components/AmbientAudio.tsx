import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';

const MAX_GAIN = 0.5;
const DEFAULT_LEVEL = 0.3; // 30% of MAX_GAIN = 0.15 whisper default
const DUCKED_GAIN = 0.015;
const HOLD_ACTIVATION_MS = 180;
const DRAG_THRESHOLD_PX = 6;
const DRAG_RANGE_PX = 140;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function isAllowedOninHostOrigin(origin: string): boolean {
  if (!origin) return false;
  if (origin === 'https://www.onin.studio' || origin === 'https://onin.studio') return true;
  if (/^https:\/\/oninstudio-[a-z0-9-]+-oninstudio-projects\.vercel\.app$/i.test(origin)) return true;
  if (/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin)) return true;
  return false;
}

export function SoundwaveGlyph({ isPlaying }: { isPlaying: boolean }) {
  return (
    <span className="flex h-3.5 items-end gap-[2.5px]" aria-hidden="true">
      <span
        className={`w-[1.5px] rounded-full transition-colors ${
          isPlaying ? 'atelier-eq-bar h-3.5 bg-brass' : 'h-1.5 bg-espresso/55'
        }`}
      />
      <span
        className={`w-[1.5px] rounded-full transition-colors ${
          isPlaying
            ? 'atelier-eq-bar atelier-eq-bar-delay-1 h-3.5 bg-brass'
            : 'h-3 bg-espresso/55'
        }`}
      />
      <span
        className={`w-[1.5px] rounded-full transition-colors ${
          isPlaying
            ? 'atelier-eq-bar atelier-eq-bar-delay-2 h-3.5 bg-brass'
            : 'h-2 bg-espresso/55'
        }`}
      />
    </span>
  );
}

interface AmbientAudioProps {
  onStateChange?: (isPlaying: boolean) => void;
}

interface IconDragState {
  pointerId: number;
  startX: number;
  startLevel: number;
  moved: boolean;
  holdActivated: boolean;
}

export function AmbientAudio({ onStateChange }: AmbientAudioProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const fadeRafRef = useRef<number>(0);
  const enabledRef = useRef<boolean>(false);
  const levelRef = useRef<number>(DEFAULT_LEVEL);
  const lastNonZeroLevelRef = useRef<number>(DEFAULT_LEVEL);
  const hostOriginRef = useRef<string | null>(null);
  const lastReportedPlayingRef = useRef<boolean | null>(null);

  const iconDragRef = useRef<IconDragState | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const trackPointerIdRef = useRef<number | null>(null);
  const handledByPointerRef = useRef<boolean>(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [level, setLevel] = useState(DEFAULT_LEVEL);
  const [isHovering, setIsHovering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [openModalCount, setOpenModalCount] = useState(0);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const ensureAudioGraph = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          const ctx = new AudioCtx();
          const source = ctx.createMediaElementSource(audio);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0, ctx.currentTime);
          source.connect(gain);
          gain.connect(ctx.destination);
          audio.volume = 1;
          audioCtxRef.current = ctx;
          sourceNodeRef.current = source;
          gainNodeRef.current = gain;
        } catch {
          // Fall back gracefully to direct HTMLMediaElement volume
        }
      }
    }

    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      try {
        await audioCtxRef.current.resume();
      } catch {
        // Ignore resume rejection outside user gesture
      }
    }
  }, []);

  const getCurrentGain = useCallback(() => {
    const gainNode = gainNodeRef.current;
    if (gainNode) return gainNode.gain.value;
    return audioRef.current?.volume ?? 0;
  }, []);

  const setGainImmediate = useCallback((targetGain: number) => {
    const clamped = Math.max(0, Math.min(1, targetGain));
    const gainNode = gainNodeRef.current;
    const ctx = audioCtxRef.current;
    if (gainNode && ctx) {
      gainNode.gain.setValueAtTime(clamped, ctx.currentTime);
      if (audioRef.current) audioRef.current.volume = 1;
    } else if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  const rampVolume = useCallback(
    (to: number, durationMs: number, onComplete?: () => void) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (fadeRafRef.current) {
        window.cancelAnimationFrame(fadeRafRef.current);
        fadeRafRef.current = 0;
      }

      const from = getCurrentGain();
      const start = performance.now();

      const step = (now: number) => {
        const elapsed = now - start;
        const t = Math.min(1, elapsed / Math.max(1, durationMs));
        const eased = t * (2 - t);
        setGainImmediate(from + (to - from) * eased);

        if (t < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = 0;
          onComplete?.();
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [getCurrentGain, setGainImmediate]
  );

  const hasAudibleEmbeddedMedia = useCallback(() => {
    if (enabledRef.current) return true;
    const mediaEls = Array.from(document.querySelectorAll('video, audio'));
    return mediaEls.some((el) => {
      if (el === audioRef.current) return false;
      return !el.paused && !el.ended && !el.muted && el.volume > 0;
    });
  }, []);

  const notifyHostAudioState = useCallback(
    (force = false) => {
      if (typeof window === 'undefined' || window.self === window.top) return;
      const playing = hasAudibleEmbeddedMedia();
      if (!force && lastReportedPlayingRef.current === playing) return;
      lastReportedPlayingRef.current = playing;

      const payload = { type: 'onin:embed-audio', playing };
      const verifiedOrigin = hostOriginRef.current;
      if (verifiedOrigin) {
        try {
          window.parent.postMessage(payload, verifiedOrigin);
        } catch {
          // Ignore detached parent frame
        }
        return;
      }

      // Fallback before host-hello completes (strictly origin-locked, never wildcard)
      const fallbackOrigins = ['https://www.onin.studio', 'https://onin.studio'];
      for (const origin of fallbackOrigins) {
        try {
          window.parent.postMessage(payload, origin);
        } catch {
          // Ignore non-matching origin
        }
      }
    },
    [hasAudibleEmbeddedMedia]
  );

  const startPlaybackAtLevel = useCallback(
    async (targetLevel: number, fadeMs = 0) => {
      const audio = audioRef.current;
      if (!audio) return false;

      const clamped = clamp01(targetLevel);
      if (clamped > 0.02) {
        lastNonZeroLevelRef.current = clamped;
      }
      levelRef.current = clamped;
      setLevel(clamped);

      await ensureAudioGraph();
      const targetGain = clamped * MAX_GAIN;

      try {
        if (fadeMs > 0) {
          setGainImmediate(0);
          await audio.play();
          enabledRef.current = true;
          setIsPlaying(true);
          onStateChange?.(true);
          notifyHostAudioState();
          rampVolume(targetGain, fadeMs);
        } else {
          setGainImmediate(targetGain);
          await audio.play();
          enabledRef.current = true;
          setIsPlaying(true);
          onStateChange?.(true);
          notifyHostAudioState();
        }
        return true;
      } catch {
        enabledRef.current = false;
        setIsPlaying(false);
        onStateChange?.(false);
        notifyHostAudioState();
        return false;
      }
    },
    [ensureAudioGraph, notifyHostAudioState, onStateChange, rampVolume, setGainImmediate]
  );

  const applyInteractiveLevel = useCallback(
    (nextRaw: number) => {
      const next = clamp01(nextRaw);
      if (fadeRafRef.current) {
        window.cancelAnimationFrame(fadeRafRef.current);
        fadeRafRef.current = 0;
      }
      levelRef.current = next;
      setLevel(next);
      if (next > 0.02) {
        lastNonZeroLevelRef.current = next;
      }

      if (!enabledRef.current && next > 0.02) {
        void startPlaybackAtLevel(next, 0);
        return;
      }

      setGainImmediate(next * MAX_GAIN);
    },
    [setGainImmediate, startPlaybackAtLevel]
  );

  const muteImmediatelyIfZero = useCallback(() => {
    const audio = audioRef.current;
    if (levelRef.current > 0.01) return;

    if (fadeRafRef.current) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = 0;
    }
    enabledRef.current = false;
    setIsPlaying(false);
    onStateChange?.(false);
    notifyHostAudioState();
    setGainImmediate(0);
    if (audio) audio.pause();
  }, [notifyHostAudioState, onStateChange, setGainImmediate]);

  const pauseFromHost = useCallback(() => {
    const audio = audioRef.current;
    // Pause any other unmuted video/audio playing inside the embedded portal
    document.querySelectorAll('video, audio').forEach((el) => {
      if (el === audio) return;
      if (!el.paused && !el.muted) {
        try {
          el.pause();
        } catch {
          // Ignore media pause errors
        }
      }
    });

    if (enabledRef.current && audio) {
      enabledRef.current = false;
      setIsPlaying(false);
      onStateChange?.(false);
      rampVolume(0, 360, () => {
        if (!enabledRef.current) audio.pause();
      });
      window.setTimeout(() => {
        if (!enabledRef.current && !audio.paused) {
          setGainImmediate(0);
          audio.pause();
        }
      }, 440);
    }
    notifyHostAudioState(true);
  }, [notifyHostAudioState, onStateChange, rampVolume, setGainImmediate]);

  const toggleSound = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (enabledRef.current) {
      enabledRef.current = false;
      setIsPlaying(false);
      onStateChange?.(false);
      notifyHostAudioState();
      rampVolume(0, 420, () => {
        if (!enabledRef.current) {
          audio.pause();
        }
      });
      return;
    }

    const restoreLevel =
      levelRef.current > 0.02 ? levelRef.current : lastNonZeroLevelRef.current;
    await startPlaybackAtLevel(restoreLevel, 1100);
  }, [notifyHostAudioState, onStateChange, rampVolume, startPlaybackAtLevel]);

  // Allow mobile navbar sound button to toggle the same single audio source cleanly
  useEffect(() => {
    const onExternalToggle = () => {
      void toggleSound();
    };
    window.addEventListener('cn-toggle-ambient-audio', onExternalToggle);
    return () => window.removeEventListener('cn-toggle-ambient-audio', onExternalToggle);
  }, [toggleSound]);

  // Listen for any open modal/dialog so the floating pill tucks out of the way cleanly
  useEffect(() => {
    const onModalState = (e: Event) => {
      const delta = (e as CustomEvent<{ delta?: number }>).detail?.delta ?? 0;
      setOpenModalCount((prev) => Math.max(0, prev + delta));
    };
    window.addEventListener('cn-modal-state', onModalState);
    return () => window.removeEventListener('cn-modal-state', onModalState);
  }, []);

  // Two-way ONIN Live Portal audio coordination (active strictly when framed by ONIN Studio)
  useEffect(() => {
    if (typeof window === 'undefined' || window.self === window.top) return;

    try {
      if (document.referrer) {
        const refOrigin = new URL(document.referrer).origin;
        if (isAllowedOninHostOrigin(refOrigin)) {
          hostOriginRef.current = refOrigin;
        }
      }
    } catch {
      // Referrer omitted under strict referrerpolicy="no-referrer"; host-hello will supply verified origin
    }

    const onHostMessage = (e: MessageEvent) => {
      if (e.source !== window.parent || !isAllowedOninHostOrigin(e.origin)) return;
      const data = e.data as { type?: string; action?: string } | null;
      if (!data || typeof data !== 'object') return;
      hostOriginRef.current = e.origin;

      if (data.type === 'onin:host-hello') {
        notifyHostAudioState(true);
      } else if (data.type === 'onin:host-command' && data.action === 'pause-audio') {
        pauseFromHost();
      }
    };

    window.addEventListener('message', onHostMessage);
    return () => window.removeEventListener('message', onHostMessage);
  }, [notifyHostAudioState, pauseFromHost]);

  // Auto-duck ambient piano whenever any unmuted video plays, and pause on hidden tab
  useEffect(() => {
    const syncVideoDucking = () => {
      notifyHostAudioState();
      if (!enabledRef.current) return;
      const videos = Array.from(document.querySelectorAll('video'));
      const anyAudibleVideo = videos.some(
        (v) => !v.paused && !v.ended && !v.muted && v.volume > 0
      );
      const activeGain = levelRef.current * MAX_GAIN;
      rampVolume(anyAudibleVideo ? Math.min(DUCKED_GAIN, activeGain) : activeGain, 500);
    };

    const onVisibilityChange = () => {
      const audio = audioRef.current;
      if (!audio || !enabledRef.current) return;
      if (document.hidden) {
        rampVolume(0, 250, () => {
          if (document.hidden) audio.pause();
        });
      } else {
        void ensureAudioGraph().then(() => {
          audio
            .play()
            .then(() => syncVideoDucking())
            .catch(() => {});
        });
      }
    };

    const onMediaEvent = (e: Event) => {
      if (e.target instanceof HTMLVideoElement || (e.target instanceof HTMLAudioElement && e.target !== audioRef.current)) {
        syncVideoDucking();
      }
    };

    document.addEventListener('play', onMediaEvent, true);
    document.addEventListener('pause', onMediaEvent, true);
    document.addEventListener('ended', onMediaEvent, true);
    document.addEventListener('volumechange', onMediaEvent, true);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearHoldTimer();
      if (fadeRafRef.current) window.cancelAnimationFrame(fadeRafRef.current);
      document.removeEventListener('play', onMediaEvent, true);
      document.removeEventListener('pause', onMediaEvent, true);
      document.removeEventListener('ended', onMediaEvent, true);
      document.removeEventListener('volumechange', onMediaEvent, true);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [clearHoldTimer, ensureAudioGraph, notifyHostAudioState, rampVolume]);

  const handleIconPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events that lack active pointer state
    }

    const startLevel = enabledRef.current
      ? levelRef.current
      : lastNonZeroLevelRef.current;

    iconDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startLevel,
      moved: false,
      holdActivated: false,
    };

    clearHoldTimer();
    holdTimerRef.current = window.setTimeout(() => {
      const drag = iconDragRef.current;
      if (!drag) return;
      drag.holdActivated = true;
      setIsDragging(true);
      if (!enabledRef.current) {
        void startPlaybackAtLevel(drag.startLevel, 200);
      }
    }, HOLD_ACTIVATION_MS);
  };

  const handleIconPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = iconDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) < DRAG_THRESHOLD_PX && !drag.holdActivated) {
      return;
    }

    if (!drag.moved) {
      clearHoldTimer();
      drag.moved = true;
      setIsDragging(true);
    }

    applyInteractiveLevel(drag.startLevel + dx / DRAG_RANGE_PX);
  };

  const finishIconPointer = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = iconDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    clearHoldTimer();
    iconDragRef.current = null;
    setIsDragging(false);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore capture release errors
    }

    if (e.type === 'pointercancel') return;

    handledByPointerRef.current = true;
    if (!drag.moved && !drag.holdActivated) {
      void toggleSound();
    } else {
      muteImmediatelyIfZero();
    }
  };

  const handleIconClick = () => {
    if (handledByPointerRef.current) {
      handledByPointerRef.current = false;
      return;
    }
    void toggleSound();
  };

  const handleIconKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      const base = enabledRef.current ? levelRef.current : 0;
      applyInteractiveLevel(base + 0.1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (!enabledRef.current) return;
      applyInteractiveLevel(levelRef.current - 0.1);
      muteImmediatelyIfZero();
    }
  };

  const updateLevelFromTrackClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = (clientX - rect.left) / rect.width;
    applyInteractiveLevel(ratio);
  };

  const handleTrackPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    trackPointerIdRef.current = e.pointerId;
    setIsDragging(true);
    updateLevelFromTrackClientX(e.clientX);
  };

  const handleTrackPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (trackPointerIdRef.current !== e.pointerId) return;
    updateLevelFromTrackClientX(e.clientX);
  };

  const finishTrackPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (trackPointerIdRef.current !== e.pointerId) return;
    trackPointerIdRef.current = null;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
    muteImmediatelyIfZero();
  };

  const isHidden = openModalCount > 0;
  const showSlider = !isHidden && (isDragging || (isPlaying && isHovering));
  const pct = Math.round(level * 100);

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/golden-hour-garden.mp3"
        loop
        preload="none"
        aria-hidden="true"
      />

      <div
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        aria-hidden={isHidden}
        className={`fixed right-6 bottom-6 z-[80] hidden h-11 items-center rounded-full border border-espresso/15 bg-alabaster/95 text-espresso shadow-[0_8px_24px_rgba(19,16,14,0.16)] backdrop-blur-md transition-all duration-300 hover:border-brass lg:flex ${
          isHidden ? 'pointer-events-none scale-90 opacity-0' : 'opacity-100'
        }`}
      >
        <div
          className={`flex items-center overflow-hidden transition-all duration-300 ease-out ${
            showSlider
              ? 'pointer-events-auto w-[148px] pl-4 pr-1.5 opacity-100'
              : 'pointer-events-none w-0 pl-0 pr-0 opacity-0'
          }`}
        >
          <div
            ref={trackRef}
            role="slider"
            tabIndex={showSlider ? 0 : -1}
            aria-label="Ambient music volume"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={finishTrackPointer}
            onPointerCancel={finishTrackPointer}
            className="relative flex h-6 flex-1 cursor-pointer touch-none items-center select-none"
          >
            <div className="h-[2px] w-full rounded-full bg-espresso/15">
              <div
                className="h-full rounded-full bg-brass"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brass ring-2 ring-alabaster"
              style={{ left: `${pct}%` }}
            />
          </div>
          <span className="w-8 shrink-0 text-right text-[11px] font-medium tabular-nums text-espresso/75 select-none">
            {pct}%
          </span>
        </div>

        <button
          type="button"
          onPointerDown={handleIconPointerDown}
          onPointerMove={handleIconPointerMove}
          onPointerUp={finishIconPointer}
          onPointerCancel={finishIconPointer}
          onClick={handleIconClick}
          onKeyDown={handleIconKeyDown}
          tabIndex={isHidden ? -1 : 0}
          aria-pressed={isPlaying}
          aria-label={
            isPlaying
              ? 'Mute ambient music. Hold and drag left or right to adjust volume.'
              : 'Play ambient music. Hold and drag left or right to adjust volume.'
          }
          title={
            isPlaying
              ? 'Click to mute · Hold & drag left/right for volume'
              : 'Play ambient music · Hold & drag for volume'
          }
          className="flex h-11 w-11 shrink-0 cursor-pointer touch-none select-none items-center justify-center rounded-full focus-visible:outline focus-visible:outline-1 focus-visible:outline-brass"
        >
          <SoundwaveGlyph isPlaying={isPlaying} />
        </button>
      </div>
    </>
  );
}
