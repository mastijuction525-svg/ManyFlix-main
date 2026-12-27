import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface TrailerModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoKey: string | null;
  title: string;
}

export const TrailerModal = ({ isOpen, onClose, videoKey, title }: TrailerModalProps) => {
  if (!videoKey) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="w-[min(94vw,1040px)] max-w-none overflow-hidden rounded-2xl border border-white/10 bg-[#050608] p-0 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.95)] [&>button]:absolute [&>button]:right-3 [&>button]:top-3 [&>button]:z-20 [&>button]:flex [&>button]:h-10 [&>button]:w-10 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-full [&>button]:border [&>button]:border-white/15 [&>button]:bg-black/60 [&>button]:text-white [&>button]:opacity-100 [&>button]:backdrop-blur-md [&>button]:transition-colors [&>button]:hover:bg-black/85 [&>button]:focus-visible:ring-cinema-red"
      >
        <DialogTitle className="sr-only">{title} — Official Trailer</DialogTitle>
        <DialogDescription className="sr-only">
          Press Escape or the close button to close the trailer player.
        </DialogDescription>
        <div className="relative aspect-video w-full">
          <iframe
            src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&rel=0`}
            title={`${title} - Trailer`}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};
