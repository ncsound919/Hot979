import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Newspaper, Pause, Play, Radio, Ticket } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import LiveView from './LiveView';
import ScheduleView from './ScheduleView';
import NewsView from './NewsView';
import EventsView from './EventsView';
import { STATION } from '@shared/content/station';
import { NEWS_ENABLED } from '../lib/api';
import type { AppTab, PlaybackStatus } from '../types';

const STALL_TIMEOUT_MS = 8000;
const MAX_RECONNECT_ATTEMPTS = 5;

const NAV: { id: AppTab; label: string; icon: LucideIcon }[] = [
  { id: 'live', label: 'Live', icon: Radio },
  { id: 'guide', label: 'Guide', icon: CalendarDays },
  { id: 'news', label: 'The Wire', icon: Newspaper },
  { id: 'events', label: 'Events', icon: Ticket },
];

const NAV_ITEMS = NAV.filter((item) => NEWS_ENABLED || item.id !== 'news');

export default function MPCPlayer() {
  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [volume, setVolume] = useState(0.8);
  const [tab, setTab] = useState<AppTab>('live');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastTimeUpdateRef = useRef<number>(Date.now());
  const stallCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  // Latest status/callbacks in refs so listeners registered once on mount
  // never call stale closures.
  const statusRef = useRef<PlaybackStatus>('idle');
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const streamUrl = (import.meta.env.VITE_STREAM_URL ?? '').trim() || STATION.streamUrl;
  const isPlaying = status === 'playing';
  const isBusy = status === 'loading' || status === 'reconnecting';

  const requestWakeLock = useCallback(async () => {
    try {
      if ('wakeLock' in navigator) {
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
      }
    } catch {
      /* wake lock is best-effort */
    }
  }, []);

  const releaseWakeLock = useCallback(() => {
    wakeLockRef.current?.release().catch(() => {});
    wakeLockRef.current = null;
  }, []);

  const stopStallWatch = useCallback(() => {
    if (stallCheckRef.current) {
      clearInterval(stallCheckRef.current);
      stallCheckRef.current = null;
    }
  }, []);

  const reconnectRef = useRef<() => void>(() => {});
  const startStreamRef = useRef<() => void>(() => {});
  const stopStreamRef = useRef<() => void>(() => {});
  const togglePlayRef = useRef<() => void>(() => {});

  const hardResetAudio = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.removeAttribute('src');
    audioRef.current.load();
  }, []);

  const updatePlaybackState = (state: 'playing' | 'paused' | 'none') => {
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = state;
  };

  const startStallWatch = useCallback(() => {
    stopStallWatch();
    lastTimeUpdateRef.current = Date.now();
    stallCheckRef.current = setInterval(() => {
      const elapsed = Date.now() - lastTimeUpdateRef.current;
      if (elapsed > STALL_TIMEOUT_MS && statusRef.current === 'playing') {
        reconnectRef.current();
      }
    }, 3000);
  }, [stopStallWatch]);

  const reconnect = useCallback(() => {
    if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
      setStatus('error');
      setErrorMessage('Lost connection to the stream. Tap play to retry.');
      stopStallWatch();
      return;
    }
    reconnectAttemptsRef.current += 1;
    setStatus('reconnecting');
    hardResetAudio();
    startStreamRef.current();
  }, [stopStallWatch, hardResetAudio]);

  useEffect(() => {
    reconnectRef.current = reconnect;
  }, [reconnect]);

  const startStream = useCallback(() => {
    if (!audioRef.current) return;
    setStatus('loading');
    setErrorMessage(null);
    const cacheBuster = streamUrl.includes('?') ? '&' : '?';
    audioRef.current.src = `${streamUrl}${cacheBuster}_=${Date.now()}`;
    audioRef.current
      .play()
      .then(() => {
        setStatus('playing');
        reconnectAttemptsRef.current = 0;
        updatePlaybackState('playing');
        startStallWatch();
        requestWakeLock();
      })
      .catch((err) => {
        console.error('Audio playback failed:', err);
        setStatus('error');
        setErrorMessage('Playback blocked or failed. Tap play to try again.');
        updatePlaybackState('none');
      });
  }, [streamUrl, startStallWatch, requestWakeLock]);

  useEffect(() => {
    startStreamRef.current = startStream;
  }, [startStream]);

  const stopStream = useCallback(() => {
    hardResetAudio();
    stopStallWatch();
    releaseWakeLock();
    reconnectAttemptsRef.current = 0;
    setStatus('idle');
    setErrorMessage(null);
    updatePlaybackState('none');
  }, [hardResetAudio, stopStallWatch, releaseWakeLock]);

  useEffect(() => {
    stopStreamRef.current = stopStream;
  }, [stopStream]);

  const togglePlay = useCallback(() => {
    if (status === 'playing' || status === 'reconnecting' || status === 'loading') {
      stopStream();
    } else {
      startStream();
    }
  }, [status, startStream, stopStream]);

  useEffect(() => {
    togglePlayRef.current = togglePlay;
  }, [togglePlay]);

  const setupMediaSession = useCallback(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: STATION.tagline || 'Live Stream',
      artist: STATION.name,
      album: STATION.callsign,
      artwork: [
        { src: STATION.logoUrl || '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: STATION.logoUrl || '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    });
    navigator.mediaSession.setActionHandler('play', () => togglePlayRef.current());
    navigator.mediaSession.setActionHandler('pause', () => togglePlayRef.current());
    navigator.mediaSession.setActionHandler('stop', () => stopStreamRef.current());
  }, []);

  // Mount-time setup: one audio element with stable listeners.
  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.crossOrigin = 'anonymous';
    audioRef.current.preload = 'none';

    audioRef.current.addEventListener('timeupdate', () => {
      lastTimeUpdateRef.current = Date.now();
    });
    audioRef.current.addEventListener('error', () => {
      const s = statusRef.current;
      if (s === 'playing' || s === 'loading') reconnectRef.current();
    });
    audioRef.current.addEventListener('stalled', () => {
      if (statusRef.current === 'playing') reconnectRef.current();
    });

    audioRef.current.volume = volume;
    setupMediaSession();

    const handleOnline = () => {
      const s = statusRef.current;
      if (s === 'error' || s === 'reconnecting') reconnectRef.current();
    };
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('online', handleOnline);
      stopStallWatch();
      releaseWakeLock();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && status === 'playing') requestWakeLock();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [status, requestWakeLock]);

  const statusCopy =
    status === 'playing'
      ? 'On air'
      : status === 'loading'
        ? 'Tuning in'
        : status === 'reconnecting'
          ? 'Reconnecting'
          : status === 'error'
            ? 'Offline'
            : 'Standby';

  return (
    <div className="relative mx-auto flex h-full w-full max-w-md flex-col">
      {/* Header */}
      <header className="relative z-20 flex shrink-0 items-center justify-between gap-3 px-4 pb-4 pt-[calc(env(safe-area-inset-top)+1rem)]">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-panel">
            <Radio size={15} strokeWidth={2} className="text-hot" />
          </div>
          <div className="min-w-0 leading-none">
            <p className="truncate font-display text-[14px] font-semibold tracking-[0.16em] text-white">
              {STATION.name}
            </p>
            <p className="mt-1.5 truncate text-[9px] uppercase tracking-[0.16em] text-white/30">
              {STATION.frequency} FM · Raleigh
            </p>
          </div>
        </div>

        <div
          className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] transition-colors ${
            isPlaying
              ? 'border-hot/25 bg-hot/[0.08] text-hot-soft'
              : 'border-white/[0.07] bg-panel text-white/35'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${isPlaying ? 'live-dot bg-hot' : 'bg-white/25'}`}
          />
          {statusCopy}
        </div>
      </header>

      {/* Views */}
      <main
        key={tab}
        className="no-scrollbar fade-up relative z-10 flex-1 overflow-y-auto overscroll-contain px-4 pb-8"
      >
        {tab === 'live' && (
          <LiveView
            status={status}
            volume={volume}
            errorMessage={errorMessage}
            onTogglePlay={togglePlay}
            onVolumeChange={setVolume}
            onOpenTab={setTab}
            newsEnabled={NEWS_ENABLED}
          />
        )}
        {tab === 'guide' && <ScheduleView />}
        {tab === 'news' && NEWS_ENABLED && <NewsView />}
        {tab === 'events' && <EventsView />}
      </main>

      {/* Dock */}
      <div className="relative z-20 shrink-0 border-t border-white/[0.06] bg-ink/95 backdrop-blur-xl">
        {tab !== 'live' && (
          <div className="flex items-center gap-3 border-b border-white/[0.04] px-4 py-2.5">
            <img
              src="/images/hero.jpg"
              alt=""
              className="h-9 w-9 shrink-0 rounded-xl border border-white/[0.06] object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-medium text-white">{STATION.name}</p>
              <p className="truncate text-[9px] uppercase tracking-[0.14em] text-white/30">
                {isPlaying ? 'Live right now' : isBusy ? 'Tuning in…' : 'Tap play to listen'}
              </p>
            </div>
            <button
              onClick={togglePlay}
              aria-label={isPlaying ? 'Stop stream' : 'Play stream'}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-ink transition-transform active:scale-95"
            >
              {isBusy ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-ink/25 border-t-ink" />
              ) : isPlaying ? (
                <Pause size={13} fill="currentColor" />
              ) : (
                <Play size={13} fill="currentColor" className="ml-0.5" />
              )}
            </button>
          </div>
        )}

        <nav
          className={`grid ${NEWS_ENABLED ? 'grid-cols-4' : 'grid-cols-3'} px-2 pb-[calc(env(safe-area-inset-bottom)+0.4rem)] pt-1`}
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                aria-current={active ? 'page' : undefined}
                className="flex flex-col items-center gap-1.5 rounded-xl py-2 transition-colors"
              >
                <Icon
                  size={19}
                  strokeWidth={active ? 2.1 : 1.8}
                  className={active ? 'text-hot' : 'text-white/30'}
                />
                <span
                  className={`text-[9.5px] tracking-wide ${
                    active ? 'font-medium text-white/90' : 'text-white/30'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
