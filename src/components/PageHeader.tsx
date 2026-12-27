import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface Crumb {
  label: string;
  to?: string;
}

interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  crumbs?: Crumb[];
  actions?: ReactNode;
  children?: ReactNode;
  /** Compact variant for secondary pages */
  compact?: boolean;
}

/**
 * Shared cinematic page header: ambient crimson glow, subtle grid/grain,
 * breadcrumb, eyebrow, display title and optional actions / chips.
 */
export const PageHeader = ({
  eyebrow,
  title,
  description,
  crumbs,
  actions,
  children,
  compact = false,
}: PageHeaderProps) => (
  <header className="relative isolate overflow-hidden border-b border-white/[0.06]">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_18%_0%,rgba(242,48,75,0.20),transparent_55%),radial-gradient(ellipse_at_88%_25%,rgba(64,87,158,0.16),transparent_55%)]"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-50"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -left-24 top-0 -z-10 h-72 w-72 rounded-full bg-cinema-red/10 blur-3xl"
    />

    <div className={`shell relative ${compact ? 'py-8 sm:py-10' : 'py-10 sm:py-14'}`}>
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-white/45 sm:text-[13px]">
            {crumbs.map((crumb, i) => {
              const isLast = i === crumbs.length - 1;
              return (
                <li key={`${crumb.label}-${i}`} className="inline-flex items-center gap-1">
                  {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-white/20" aria-hidden="true" />}
                  {crumb.to && !isLast ? (
                    <Link to={crumb.to} className="transition-colors hover:text-white">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current={isLast ? 'page' : undefined} className="text-white/75">
                      {crumb.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 max-w-3xl">
          <p className="eyebrow flex items-center gap-2 text-cinema-red">
            <span aria-hidden="true" className="h-px w-5 bg-cinema-red/70" />
            {eyebrow}
          </p>
          <h1
            className={`display-title mt-3 text-white ${
              compact
                ? 'text-[clamp(1.9rem,4vw,3rem)]'
                : 'text-[clamp(2.2rem,5.2vw,4.2rem)]'
            }`}
          >
            {title}
          </h1>
          {description && (
            <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-white/55 sm:text-[15px]">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
      </div>

      {children && <div className="mt-6">{children}</div>}
    </div>
  </header>
);

export default PageHeader;
