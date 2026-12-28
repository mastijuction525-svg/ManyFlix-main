import { Link } from "react-router-dom";
import { Bookmark } from "lucide-react";
import FilmCard from "../components/FilmCard";
import { FILMS } from "../data/catalog";
import { useMyList } from "../lib/hooks";

export default function MyListPage() {
  const { list } = useMyList();
  const films = list.map((id) => FILMS.find((f) => f.id === id)).filter(Boolean);

  return (
    <div className="mx-auto min-h-screen max-w-[1280px] px-5 pb-24 pt-24 sm:px-10 md:pb-16 md:pl-16">
      <p className="eyebrow mb-2">Saved for later</p>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        My <span className="aurora-text">list</span>
      </h1>

      {films.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <span className="glass flex h-16 w-16 items-center justify-center rounded-full">
            <Bookmark size={26} className="text-muted" />
          </span>
          <p className="font-display text-xl font-bold text-ink/70">Your list is empty</p>
          <p className="max-w-xs text-sm text-muted">
            Tap the + on any film card to save it here for later.
          </p>
          <Link
            to="/browse"
            className="tap-scale mt-2 rounded-full bg-gradient-to-r from-aur-violet to-aur-cyan px-6 py-3 font-display text-sm font-bold text-bg"
          >
            Explore the library
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {films.map((f) => (
            <FilmCard key={f!.id} film={f!} />
          ))}
        </div>
      )}
    </div>
  );
}
