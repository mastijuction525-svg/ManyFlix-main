import { Link } from 'react-router-dom';
import { Compass, Database, Heart, MonitorSmartphone } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { SITE_NAME } from '@/lib/seo';

const FEATURES = [
  {
    icon: Compass,
    title: 'Explore your way',
    body: 'Browse trending titles, new releases, popular picks, and themed collections. Search for a title or open its detail page to see metadata, ratings, trailers, seasons, and related recommendations.',
  },
  {
    icon: MonitorSmartphone,
    title: 'Made for your devices',
    body: 'ManyFlix adapts to desktop, mobile, tablet, and TV-sized screens. Profiles, watch history, and personal lists are stored locally in your browser.',
  },
  {
    icon: Database,
    title: 'Catalog information',
    body: 'Movie and television metadata and artwork are provided by TMDB. ManyFlix is not endorsed or certified by TMDB. Third-party media availability depends on the services configured by the operator.',
  },
];

const AboutPage = () => (
  <div className="pb-16">
    <PageHeader
      compact
      eyebrow={`About · ${SITE_NAME}`}
      title={
        <>
          Cinema, <span className="text-gradient">curated for you.</span>
        </>
      }
      description={`${SITE_NAME} is a movie and television discovery experience built to make browsing collections, exploring genres, and finding your next watch simple.`}
      crumbs={[
        { label: 'Home', to: '/browse' },
        { label: 'About' },
      ]}
      actions={
        <>
          <Link to="/browse" className="btn-primary-cinema !h-11 !px-5 text-sm">
            <Compass className="h-4 w-4" />
            Start browsing
          </Link>
          <Link to="/disclaimer" className="btn-glass-cinema !h-11 !px-5 text-sm">
            Read the disclaimer
          </Link>
        </>
      }
    />

    <div className="shell pt-8">
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <section
              key={feature.title}
              className="group rounded-2xl border border-white/[0.07] bg-[#101319] p-6 transition-all duration-500 hover:-translate-y-1 hover:border-white/15 hover:shadow-cinema-card"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-cinema-red/25 bg-cinema-red/10 text-cinema-red transition-transform duration-500 group-hover:scale-110">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-display text-lg font-bold tracking-[-0.02em] text-white">
                {feature.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/55">{feature.body}</p>
            </section>
          );
        })}
      </div>

      <div className="cinema-panel mt-8 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-cinema-red">
            <Heart className="h-[18px] w-[18px]" />
          </span>
          <div>
            <p className="font-display text-base font-bold text-white">
              YOUR CINEMA. YOUR WORLD.
            </p>
            <p className="mt-0.5 text-sm text-white/50">
              Built for people who love films as much as the people who make them.
            </p>
          </div>
        </div>
        <Link
          to="/discover"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-white/75 transition-colors hover:text-white"
        >
          Open Discover
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  </div>
);

export default AboutPage;
