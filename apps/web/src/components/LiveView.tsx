import type { CSSProperties } from 'react';
import { MessageSquare, Newspaper, Phone, Play, Square, Volume1, Volume2, VolumeX } from 'lucide-react';
import { STATION } from '@shared/content/station';
import { getScheduleSnapshot } from '../lib/schedule';
import type { AppTab, PlaybackStatus } from '../types';

interface LiveViewProps {
  status: PlaybackStatus;
  volume: number;
  errorMessage: string | null;
  onTogglePlay: () => void;
  onVolumeChange: (volume: number) => void;
  onOpenTab: (tab: AppTab) => void;
  newsEnabled: boolean;
}

function Equalizer({ active }: { active: boolean }) {
  return (
    <div className="flex h-7 items-end gap-[3px]" aria-hidden>
      {Array.from({ length: 14 }).map((_, index) => (
        <span
          key={index}
          className="w-[2.5px] rounded-full bg-gradient-to-t from-hot to-gold"
          style={{
            height: `${7 + ((index * 7) % 21)}px`,
            opacity: active ? 1 : 0.3,
            transformOrigin: 'bottom',
            animation: active
              ? `eq ${0.8 + (index % 4) * 0.14}s ease-in-out ${index * 0.05}s infinite`
              : undefined,
          }}
        />
      ))}
    </div>
  );
}

export default function LiveView({
  status,
  volume,
  errorMessage,
  onTogglePlay,
  onVolumeChange,
  onOpenTab,
  newsEnabled,
}: LiveViewProps) {
  const isPlaying = status === 'playing';
  const isBusy = status === 'loading' || status === 'reconnecting';
  const { current, currentEndsAt, upcoming } = getScheduleSnapshot();
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const phone = STATION.contact.phone.replace(/[^0-9+]/g, '');
  const sms = STATION.contact.sms.replace(/[^0-9+]/g, '');

  const statusHint = isPlaying
    ? 'Live from the studio, 24 hours a day.'
    : isBusy
      ? 'Finding the signal…'
      : status === 'error'
        ? errorMessage ?? 'Tap play to try again.'
        : 'Tap play to start the live stream.';

  return (
    <div>
      {/* Now playing */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-panel">
        <div className="relative aspect-[7/5]">
          <img
            src="/images/hero.jpg"
            alt=""
            className="absolute inset-0 h-full w-full scale-[1.02] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/65 to-ink/5" />

          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/35 px-2.5 py-1 backdrop-blur-md">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isPlaying ? 'live-dot bg-hot' : 'bg-white/35'
                }`}
              />
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/80">
                Live radio
              </span>
            </span>
            <span className="rounded-full border border-white/10 bg-black/35 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/45 backdrop-blur-md">
              24/7
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-0 p-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-gold/80">
              On air now
            </p>
            <h2 className="mt-2 font-display text-[26px] font-semibold leading-[1.12] tracking-[-0.01em] text-white">
              {current.title}
            </h2>
            <p className="mt-1.5 text-[12px] text-white/45">
              {current.dj} · {current.time} – {currentEndsAt}
            </p>

            <div className="mt-5 flex items-end justify-between gap-4">
              <button
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Stop stream' : 'Play stream'}
                className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-hot text-white shadow-[0_12px_30px_-10px_rgba(255,46,76,0.9)] transition-transform active:scale-95"
              >
                {isBusy ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : isPlaying ? (
                  <Square size={17} fill="currentColor" />
                ) : (
                  <Play size={21} fill="currentColor" className="ml-0.5" />
                )}
              </button>

              <div className="flex flex-col items-end gap-2">
                <Equalizer active={isPlaying} />
                <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-white/30">
                  128 kbps · AAC
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <p className="mt-3 px-1 text-[11px] leading-relaxed text-white/40">{statusHint}</p>

      {/* Volume */}
      <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-panel px-4 py-3">
        <button
          onClick={() => onVolumeChange(volume === 0 ? 0.7 : 0)}
          aria-label={volume === 0 ? 'Unmute' : 'Mute'}
          className="text-white/40 transition-colors active:text-white"
        >
          <VolumeIcon size={16} strokeWidth={1.9} />
        </button>
        <input
          className="vol"
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(event) => onVolumeChange(Number(event.target.value))}
          style={{ '--vol': `${Math.round(volume * 100)}%` } as CSSProperties}
          aria-label="Volume"
        />
        <span className="w-7 shrink-0 text-right font-mono text-[10px] tabular-nums text-white/30">
          {Math.round(volume * 100)}
        </span>
      </div>

      {/* Quick actions */}
      <div className={`mt-3 grid gap-2 ${newsEnabled ? 'grid-cols-3' : 'grid-cols-2'}`}>
        <a
          href={`tel:${phone}`}
          className="flex flex-col items-center gap-2 rounded-2xl border border-white/[0.06] bg-panel py-3.5 transition-colors active:bg-white/[0.04]"
        >
          <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-mint/10">
            <Phone size={15} strokeWidth={1.9} className="text-mint" />
          </span>
          <span className="text-[11px] font-medium text-white/75">Request</span>
        </a>
        <a
          href={`sms:${sms}`}
          className="flex flex-col items-center gap-2 rounded-2xl border border-white/[0.06] bg-panel py-3.5 transition-colors active:bg-white/[0.04]"
        >
          <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-gold/10">
            <MessageSquare size={15} strokeWidth={1.9} className="text-gold" />
          </span>
          <span className="text-[11px] font-medium text-white/75">Text us</span>
        </a>
        {newsEnabled && (
          <button
            onClick={() => onOpenTab('news')}
            className="flex flex-col items-center gap-2 rounded-2xl border border-white/[0.06] bg-panel py-3.5 transition-colors active:bg-white/[0.04]"
          >
            <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-violet/10">
              <Newspaper size={15} strokeWidth={1.9} className="text-violet" />
            </span>
            <span className="text-[11px] font-medium text-white/75">The Wire</span>
          </button>
        )}
      </div>

      {/* Coming up */}
      <section className="mt-7">
        <div className="mb-2.5 flex items-baseline justify-between px-1">
          <h3 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-white">
            Coming up
          </h3>
          <button
            onClick={() => onOpenTab('guide')}
            className="text-[11px] text-white/35 transition-colors active:text-white/70"
          >
            See the guide
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-panel">
          {upcoming.map((show, index) => (
            <div
              key={`${show.id}-${show.time}`}
              className={`flex items-center gap-3 px-4 py-3 ${
                index > 0 ? 'border-t border-white/[0.04]' : ''
              }`}
            >
              <span className="w-14 shrink-0 font-mono text-[10px] text-gold/70">{show.time}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-white/85">{show.title}</p>
                <p className="truncate text-[10.5px] text-white/35">{show.dj}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
