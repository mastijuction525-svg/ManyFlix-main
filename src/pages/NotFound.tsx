import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.warn(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
      "- Redirecting to browse page"
    );

    // Automatically redirect to browse page
    navigate("/browse", { replace: true });
  }, [location.pathname, navigate]);

  // Show a brief branded loader while redirecting
  return (
    <div className="relative flex min-h-dvh min-h-dvh-fallback items-center justify-center overflow-hidden bg-[#08090C] pb-safe pt-safe">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(242,48,75,0.16),transparent_60%)]"
      />
      <div role="status" aria-live="polite" className="relative flex flex-col items-center text-center">
        <img
          src="/manyflix-mark.svg"
          alt=""
          className="h-10 w-10 animate-pulse object-contain"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="mt-5 h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-cinema-red" />
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/45">
          Redirecting to Browse
        </p>
      </div>
    </div>
  );
};

export default NotFound;
