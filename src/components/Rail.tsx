import { useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  eyebrow: string;
  title: string;
  children: ReactNode;
  action?: ReactNode;
};

export default function Rail({ eyebrow, title, children, action }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 8);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 8);
  };

  const scrollBy = (dir: number) => {
    ref.current?.scrollBy({ left: dir * (ref.current.clientWidth * 0.82), behavior: "smooth" });
  };

  return (
    <section className="relative mt-10">
      <div className="mb-4 flex items-end justify-between px-5 sm:px-10 md:px-14">
        <div>
          <p className="eyebrow mb-1">{eyebrow}</p>
          <h2 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
            {title}
          </h2>
        </div>
        {action}
      </div>

      <div className="relative">
        <div
          ref={ref}
          onScroll={onScroll}
          className="no-scrollbar flex gap-4 overflow-x-auto scroll-smooth px-5 pb-4 pt-1 sm:px-10 md:px-14"
        >
          {children}
        </div>

        {!atStart && (
          <button
            onClick={() => scrollBy(-1)}
            aria-label="Scroll left"
            className="glass-strong absolute left-3 top-1/2 z-30 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink transition hover:bg-white/15 md:flex"
          >
            <ChevronLeft size={18} />
          </button>
        )}
        {!atEnd && (
          <button
            onClick={() => scrollBy(1)}
            aria-label="Scroll right"
            className="glass-strong absolute right-3 top-1/2 z-30 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink transition hover:bg-white/15 md:flex"
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>
    </section>
  );
}
