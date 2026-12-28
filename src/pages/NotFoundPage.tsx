import { Link } from "react-router-dom";
import { Clapperboard } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <Clapperboard size={38} className="text-aur-violet" />
      <p className="font-display text-7xl font-extrabold tracking-tight aurora-text">404</p>
      <p className="max-w-sm text-sm leading-relaxed text-muted">
        This reel seems to be missing from the vault. The projectionist apologises.
      </p>
      <Link
        to="/"
        className="tap-scale mt-2 rounded-full bg-gradient-to-r from-aur-violet to-aur-cyan px-7 py-3 font-display text-sm font-bold text-bg"
      >
        Back to the lobby
      </Link>
    </div>
  );
}
