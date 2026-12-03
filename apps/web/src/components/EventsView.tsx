import { EVENTS } from '@shared/content/events';

export default function EventsView() {
  return (
    <div>
      <header className="mb-5 px-1">
        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/30">In the city</p>
        <h2 className="mt-1 font-display text-[24px] font-semibold tracking-[-0.01em] text-white">
          Events
        </h2>
        <p className="mt-1.5 text-[11px] text-white/35">
          Ticket giveaways and live broadcasts around the Triangle.
        </p>
      </header>

      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-panel">
        {EVENTS.map((event, index) => {
          const [month, day] = event.date.split(' ');
          return (
            <div
              key={event.id}
              className={`flex gap-4 px-4 py-4 ${index > 0 ? 'border-t border-white/[0.04]' : ''}`}
            >
              <div className="flex w-11 shrink-0 flex-col items-center rounded-xl border border-white/[0.07] bg-white/[0.02] py-1.5">
                <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-hot-soft">
                  {month}
                </span>
                <span className="font-display text-[17px] font-semibold leading-tight text-white">
                  {day}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold leading-snug text-white">{event.title}</p>
                <p className="mt-1 text-[10.5px] text-white/35">{event.location}</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-white/50">
                  {event.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 px-1 text-[10px] text-white/25">
        Listen live for your chance to win.
      </p>
    </div>
  );
}
