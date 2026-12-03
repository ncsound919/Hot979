import { getScheduleSnapshot } from '../lib/schedule';

export default function ScheduleView() {
  const snapshot = getScheduleSnapshot();
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div>
      <header className="mb-5 flex items-end justify-between gap-3 px-1">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/30">Programming</p>
          <h2 className="mt-1 font-display text-[24px] font-semibold tracking-[-0.01em] text-white">
            The Guide
          </h2>
        </div>
        <span className="pb-1 shrink-0 text-[11px] text-white/35">{today}</span>
      </header>

      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-panel">
        {snapshot.items.map((show, index) => {
          const active = index === snapshot.currentIndex;
          return (
            <div
              key={show.id}
              className={`relative flex items-center gap-4 px-4 py-3.5 ${
                index > 0 ? 'border-t border-white/[0.04]' : ''
              }`}
            >
              {active && (
                <span className="absolute bottom-2.5 left-0 top-2.5 w-[2px] rounded-full bg-hot" />
              )}
              <span
                className={`w-14 shrink-0 font-mono text-[10px] ${
                  active ? 'text-hot-soft' : 'text-white/30'
                }`}
              >
                {show.time}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-[13px] ${
                    active ? 'font-semibold text-white' : 'font-medium text-white/80'
                  }`}
                >
                  {show.title}
                </p>
                <p className="truncate text-[10.5px] text-white/35">{show.dj}</p>
              </div>
              {active && (
                <span className="shrink-0 rounded-full bg-hot/15 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-hot-soft">
                  On air
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-4 px-1 text-[10px] leading-relaxed text-white/25">
        All times Eastern. Programming is subject to change.
      </p>
    </div>
  );
}
