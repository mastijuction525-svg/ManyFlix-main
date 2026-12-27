import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';

const PARAGRAPHS = [
  'ManyFlix is a discovery interface for movies and television. Catalog metadata and artwork are provided by TMDB; playback, when available, may be provided by third-party services that are not controlled by ManyFlix.',
  'ManyFlix does not claim ownership of third-party content and cannot control the availability, policies, or removal processes of external services.',
  'Rights-related issues involving third-party material must be handled through the relevant hosting service’s own procedures. ManyFlix does not host or control that material and cannot remove it from an external service.',
  'ManyFlix does not endorse copyright infringement. Users are responsible for following applicable laws and third-party terms when using external services.',
  'ManyFlix makes no warranties regarding the accuracy, reliability, or legality of third-party content. Users access external services at their own risk.',
  'ManyFlix does not guarantee the availability or quality of third-party content. External services may change or become unavailable without notice.',
  'Users are responsible for ensuring that their use of ManyFlix and any third-party services complies with applicable laws and regulations.',
  'We reserve the right to update, modify, or amend this disclaimer at any time without prior notice. Users are encouraged to review this page periodically to stay informed about any changes to our policies.',
  'Content removal requests for third-party material are governed by the procedures of the service hosting that material.',
];

const Disclaimer = () => {
  return (
    <div className="pb-16">
      <PageHeader
        compact
        eyebrow="Legal · ManyFlix"
        title="Disclaimer"
        description="Please read this disclaimer carefully before using ManyFlix. It explains how catalogue data, playback and third-party services relate to this interface."
        crumbs={[
          { label: 'Home', to: '/browse' },
          { label: 'Disclaimer' },
        ]}
      />

      <div className="shell pt-8">
        <div className="cinema-panel max-w-4xl p-6 sm:p-9">
          <div className="flex items-start gap-3 border-b border-white/[0.07] pb-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cinema-red/25 bg-cinema-red/10 text-cinema-red">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-base font-bold text-white">Use ManyFlix responsibly</p>
              <p className="mt-0.5 text-sm text-white/50">
                Last reviewed for the current ManyFlix experience.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {PARAGRAPHS.map((text, i) => (
              <p key={i} className="text-[15px] leading-[1.8] text-white/65">
                {text}
              </p>
            ))}
            <p className="pt-2 font-display text-lg font-bold text-white">
              Use ManyFlix responsibly.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-2.5 border-t border-white/[0.07] pt-6">
            <Link to="/about" className="btn-glass-cinema !h-11 !px-5 text-sm">
              About ManyFlix
            </Link>
            <Link to="/browse" className="btn-primary-cinema !h-11 !px-5 text-sm">
              Back to Browse
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Disclaimer;
