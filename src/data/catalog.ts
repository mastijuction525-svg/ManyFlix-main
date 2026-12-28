export type Film = {
  id: string;
  title: string;
  year: number;
  director: string;
  cast: string[];
  runtimeMin: number;
  genres: string[];
  tagline: string;
  synopsis: string;
  archiveId: string;
  /** exact mp4 file name inside the archive.org item — VERIFIED via _files.xml */
  file: string;
  featured?: boolean;
  fameRank?: number; // curated Hall of Fame position
};

const D = (u: string) => `https://archive.org/download/${u}`;

export const FILMS: Film[] = [
  {
    id: "night-of-the-living-dead",
    title: "Night of the Living Dead",
    year: 1968,
    director: "George A. Romero",
    cast: ["Duane Jones", "Judith O'Dea", "Karl Hardman"],
    runtimeMin: 96,
    genres: ["Horror", "Thriller"],
    tagline: "They won't stay dead.",
    synopsis:
      "The film that invented the modern zombie. Seven strangers barricade themselves inside a rural Pennsylvania farmhouse as the recently dead rise and hunt the living — and the real danger turns out to be inside the house as much as outside it.",
    archiveId: "night-of-the-living-dead-1968-english",
    file: "Night of the Living Dead (1968) English.mp4",
    featured: true,
    fameRank: 1,
  },
  {
    id: "metropolis",
    title: "Metropolis",
    year: 1927,
    director: "Fritz Lang",
    cast: ["Brigitte Helm", "Gustav Fröhlich", "Alfred Abel"],
    runtimeMin: 148,
    genres: ["Sci-Fi", "Silent", "Drama"],
    tagline: "The head and the hands need a heart between them.",
    synopsis:
      "Fritz Lang's towering vision of a future city split between pampered elites above and machine-slaves below. A prophet, a mad scientist and a robot called Maria ignite a revolution that nearly drowns the world. Almost a century old and still the blueprint for cinematic science fiction.",
    archiveId: "ecatma-METROPOLIS_1927_FRITZ_LANG_-_The_Old_Time_Movie_Show-5bGLAUtWiqE",
    file: "METROPOLIS_1927_FRITZ_LANG_-_The_Old_Time_Movie_Show-5bGLAUtWiqE.mp4",
    featured: true,
    fameRank: 2,
  },
  {
    id: "nosferatu",
    title: "Nosferatu",
    year: 1922,
    director: "F. W. Murnau",
    cast: ["Max Schreck", "Gustav von Wangenheim", "Greta Schröder"],
    runtimeMin: 93,
    genres: ["Horror", "Silent", "Fantasy"],
    tagline: "A symphony of horror.",
    synopsis:
      "The unauthorised, unforgettable retelling of Dracula that nearly vanished in the courts. Max Schreck's Count Orlok — rat-toothed, shadow-stalking — remains the most genuinely frightening vampire ever filmed.",
    archiveId: "Nosferatu1922VHS",
    file: "Nosferatu (1922).mp4",
    featured: true,
    fameRank: 3,
  },
  {
    id: "the-general",
    title: "The General",
    year: 1926,
    director: "Buster Keaton & Clyde Bruckman",
    cast: ["Buster Keaton", "Marion Mack", "Glen Cavender"],
    runtimeMin: 75,
    genres: ["Comedy", "Silent", "Adventure"],
    tagline: "One man. One locomotive. No stunt doubles.",
    synopsis:
      "Buster Keaton chases his stolen train — and his girl — across enemy lines in the Civil War, performing death-defying stunts with a deadpan face. A century later, this is still arguably the greatest action-comedy ever made.",
    archiveId: "The_General_Buster_Keaton",
    file: "The_General.mp4",
    featured: true,
    fameRank: 4,
  },
  {
    id: "charade",
    title: "Charade",
    year: 1963,
    director: "Stanley Donen",
    cast: ["Cary Grant", "Audrey Hepburn", "Walter Matthau"],
    runtimeMin: 113,
    genres: ["Mystery", "Romance", "Thriller"],
    tagline: "Everyone she meets has a different name.",
    synopsis:
      "Audrey Hepburn is pursued through Paris by four men after her murdered husband's stolen fortune — and the only person she can almost trust is Cary Grant, who keeps changing his name. The wittiest Hitchcock film Hitchcock never made.",
    archiveId: "ecatma-Old_Time_Movie_Show_-_Charade_1963",
    file: "Old_Time_Movie_Show_-_Charade_1963.mp4",
    featured: true,
    fameRank: 5,
  },
  {
    id: "his-girl-friday",
    title: "His Girl Friday",
    year: 1940,
    director: "Howard Hawks",
    cast: ["Cary Grant", "Rosalind Russell", "Ralph Bellamy"],
    runtimeMin: 88,
    genres: ["Comedy", "Romance"],
    tagline: "The fastest dialogue ever recorded.",
    synopsis:
      "A newspaper editor will do anything — legal or otherwise — to stop his star reporter and ex-wife from quitting the paper and remarrying. Overlapping dialogue delivered at machine-gun speed; the blueprint for the modern screwball comedy.",
    archiveId: "HisGirlFriday-1940",
    file: "CaryGrant-1940-HisGirlFriday.mp4",
    fameRank: 6,
  },
  {
    id: "plan-9-from-outer-space",
    title: "Plan 9 from Outer Space",
    year: 1959,
    director: "Ed Wood",
    cast: ["Gregory Walcott", "Mona McKinnon", "Bela Lugosi"],
    runtimeMin: 78,
    genres: ["Sci-Fi", "Horror"],
    tagline: "The best worst movie ever made.",
    synopsis:
      "Aliens resurrect the dead of California to stop humanity from destroying the universe. Wobbling tombstones, paper-plate saucers and Bela Lugosi's final appearance — lovingly inept, endlessly rewatchable, and historically a monument.",
    archiveId: "plan-9-from-outer-space-1959_ed-wood",
    file: "PLAN 9 FROM OUTER SPACE 1959.ia.mp4",
    fameRank: 7,
  },
  {
    id: "house-on-haunted-hill",
    title: "House on Haunted Hill",
    year: 1959,
    director: "William Castle",
    cast: ["Vincent Price", "Carol Ohmart", "Richard Long"],
    runtimeMin: 75,
    genres: ["Horror", "Mystery"],
    tagline: "Survive the night. Win $10,000.",
    synopsis:
      "Eccentric millionaire Vincent Price invites five strangers to a supposedly haunted mansion: stay until morning, take home ten thousand dollars. Blood-dripping ceilings, vengeful wives and the master of macabre at his velvet-smooth best.",
    archiveId: "The_House_On_Haunted_Hill",
    file: "The_House_On_Haunted_Hill.mp4",
    fameRank: 8,
  },
  {
    id: "carnival-of-souls",
    title: "Carnival of Souls",
    year: 1962,
    director: "Herk Harvey",
    cast: ["Candace Hilligoss", "Frances Feist", "Sidney Berger"],
    runtimeMin: 78,
    genres: ["Horror", "Mystery"],
    tagline: "She escaped the crash. Something escaped with her.",
    synopsis:
      "The lone survivor of a drag-race crash takes a job as a church organist and is drawn, again and again, to an abandoned carnival pavilion. Eerie, dreamlike and utterly one of a kind — the cult film that taught a generation of filmmakers what atmosphere means.",
    archiveId: "CarnivalOfSouls1962",
    file: "Carnival_of_Souls.mp4",
    fameRank: 9,
  },
  {
    id: "the-last-man-on-earth",
    title: "The Last Man on Earth",
    year: 1964,
    director: "Sidney Salkow",
    cast: ["Vincent Price", "Franca Bettoia", "Emma Danieli"],
    runtimeMin: 86,
    genres: ["Horror", "Sci-Fi"],
    tagline: "Alone. And not alone.",
    synopsis:
      "The first screen version of Richard Matheson's I Am Legend. Vincent Price boards up his house by day and hunts the plague-turned vampire-creatures by night — the direct ancestor of every zombie apocalypse story since.",
    archiveId: "lastmanonearth-1964",
    file: "lastmanonearth-1964.mp4",
    fameRank: 10,
  },
  {
    id: "the-stranger",
    title: "The Stranger",
    year: 1946,
    director: "Orson Welles",
    cast: ["Orson Welles", "Edward G. Robinson", "Loretta Young"],
    runtimeMin: 95,
    genres: ["Noir", "Thriller", "Drama"],
    tagline: "A Nazi in hiding. A clock that won't stop ticking.",
    synopsis:
      "A war-crimes investigator tracks a fugitive Nazi mastermind to a sleepy Connecticut town, where he has quietly married and become a beloved professor. Orson Welles directs and stars in a knife-tight game of cat and mouse.",
    archiveId: "the_stranger_film",
    file: "the_stranger.mp4",
  },
  {
    id: "detour",
    title: "Detour",
    year: 1945,
    director: "Edgar G. Ulmer",
    cast: ["Tom Neal", "Ann Savage", "Claudia Drake"],
    runtimeMin: 68,
    genres: ["Noir", "Crime"],
    tagline: "Fate sticks out a foot to trip him.",
    synopsis:
      "A broke nightclub pianist hitchhikes to Los Angeles and into the worst luck in film history: two freak accidents and Vera, the blackest-hearted femme fatale ever put on screen. Poverty-row filmmaking raised to opera — a true noir masterpiece.",
    archiveId: "Detour",
    file: "Detour.mp4",
  },
  {
    id: "d-o-a",
    title: "D.O.A.",
    year: 1949,
    director: "Rudolph Maté",
    cast: ["Edmond O'Brien", "Pamela Britton", "Luther Adler"],
    runtimeMin: 83,
    genres: ["Noir", "Crime", "Mystery"],
    tagline: "He's been murdered — he just doesn't know it yet.",
    synopsis:
      "An accountant walks into a police station to report a murder: his own. Poisoned with a slow luminous toxin, he has days to find out who killed him and why. One of the great high-concept noir premises, executed at a dead sprint.",
    archiveId: "d.-o.-a.-1950",
    file: "D.O.A. (1949).mp4",
  },
  {
    id: "the-hitch-hiker",
    title: "The Hitch-Hiker",
    year: 1953,
    director: "Ida Lupino",
    cast: ["Edmond O'Brien", "Frank Lovejoy", "William Talman"],
    runtimeMin: 71,
    genres: ["Noir", "Thriller"],
    tagline: "Never stop for strangers.",
    synopsis:
      "Directed by Ida Lupino — the first American woman to direct a film noir. Two friends on a fishing trip pick up a murderous escaped convict who promises to kill them both before the ride ends. Lean, merciless, based on a true killing spree.",
    archiveId: "the-hitch-hiker-1953_202510",
    file: "The Hitch-Hiker (1953)/The Hitch-Hiker - 1953.mp4",
  },
  {
    id: "suddenly",
    title: "Suddenly",
    year: 1954,
    director: "Lewis Allen",
    cast: ["Frank Sinatra", "Sterling Hayden", "James Gleason"],
    runtimeMin: 75,
    genres: ["Noir", "Crime", "Thriller"],
    tagline: "Sinatra as you've never dared see him.",
    synopsis:
      "Three gunmen seize a family's living room and wait for the President's train to pass the window. Frank Sinatra plays the triggerman with a chilling grin in one of his most startling performances.",
    archiveId: "suddenly",
    file: "suddenly.mp4",
  },
  {
    id: "sherlock-jr",
    title: "Sherlock Jr.",
    year: 1924,
    director: "Buster Keaton",
    cast: ["Buster Keaton", "Kathryn McGuire", "Joe Keaton"],
    runtimeMin: 45,
    genres: ["Comedy", "Silent"],
    tagline: "The projectionist who walked into the movie.",
    synopsis:
      "A daydreaming cinema projectionist falls asleep and literally steps into the film he is showing, becoming the world's greatest detective. Stunts that still defy explanation — the greatest meta-comedy of the silent era.",
    archiveId: "sherlock-jr.-1924",
    file: "Sherlock Jr.1924.mp4",
  },
  {
    id: "steamboat-bill-jr",
    title: "Steamboat Bill, Jr.",
    year: 1928,
    director: "Charles Reisner",
    cast: ["Buster Keaton", "Tom McGuire", "Ernest Torrence"],
    runtimeMin: 70,
    genres: ["Comedy", "Silent"],
    tagline: "The one with the falling house.",
    synopsis:
      "A dandy college boy must win over his gruff steamboat-captain father — while a cyclone flattens the town around them. Includes the most famous stunt in silent film: an entire house facade falling on Keaton, missing him by inches through one tiny window.",
    archiveId: "steamboat-bill-jr_1928",
    file: "steamboat-bill-jr_1928.ia.mp4",
  },
  {
    id: "the-thief-of-bagdad",
    title: "The Thief of Bagdad",
    year: 1924,
    director: "Raoul Walsh",
    cast: ["Douglas Fairbanks", "Julanne Johnston", "Snitz Edwards"],
    runtimeMin: 150,
    genres: ["Adventure", "Fantasy", "Silent"],
    tagline: "Magic carpets before there were special effects.",
    synopsis:
      "Douglas Fairbanks swashbuckles and grins through a fantasy Baghdad of flying carpets, invisibility powder and genies — the spectacular epic that invented the special-effects adventure film, honored in the National Film Registry.",
    archiveId: "ThiefOfBagdad1924",
    file: "ThiefofBagdad1924_512kb.mp4",
  },
  {
    id: "the-cabinet-of-dr-caligari",
    title: "The Cabinet of Dr. Caligari",
    year: 1920,
    director: "Robert Wiene",
    cast: ["Werner Krauss", "Conrad Veidt", "Lil Dagover"],
    runtimeMin: 76,
    genres: ["Horror", "Silent", "Mystery"],
    tagline: "You must become Caligari.",
    synopsis:
      "A fairground hypnotist and his prophecy-speaking sleepwalker leave a trail of murders through a town of painted shadows and jagged impossible walls. German Expressionism at its purest — horror's first true masterpiece.",
    archiveId: "TheCabinetOfDr.Caligari1920FULLMOVIE",
    file: "The Cabinet of Dr. Caligari (1920) FULL MOVIE.mp4",
  },
  {
    id: "meet-john-doe",
    title: "Meet John Doe",
    year: 1941,
    director: "Frank Capra",
    cast: ["Gary Cooper", "Barbara Stanwyck", "Walter Brennan"],
    runtimeMin: 122,
    genres: ["Drama", "Comedy"],
    tagline: "A made-up hero becomes a very real movement.",
    synopsis:
      "A desperate reporter invents a suicidal everyman called John Doe. Then a homeless ballplayer is hired to play him, and the fake letter becomes a national movement that politicians want to own. Capra's darkest, sharpest comedy about America.",
    archiveId: "meet_john_doe",
    file: "meet_john_doe.mp4",
  },
  {
    id: "angel-and-the-badman",
    title: "Angel and the Badman",
    year: 1947,
    director: "James Edward Grant",
    cast: ["John Wayne", "Gail Russell", "Harry Carey"],
    runtimeMin: 100,
    genres: ["Western", "Romance"],
    tagline: "The fastest gun in the territory, healed by kindness.",
    synopsis:
      "A wounded outlaw gunslinger is nursed back to health by a Quaker family — and their daughter's gentleness starts to disarm the man who never put his gun down for anyone. John Wayne's most tender Western.",
    archiveId: "angel_and_the_badman",
    file: "angel_and_the_badman.mp4",
  },
];

/* ---------- derived helpers ---------- */

export const filmById = (id: string) => FILMS.find((f) => f.id === id);

export const GENRE_ORDER = [
  "Horror",
  "Noir",
  "Sci-Fi",
  "Comedy",
  "Thriller",
  "Mystery",
  "Silent",
  "Romance",
  "Drama",
  "Adventure",
  "Western",
  "Crime",
  "Fantasy",
];

export const filmsByGenre = (genre: string) =>
  FILMS.filter((f) => f.genres.includes(genre));

export const hallOfFame = FILMS.filter((f) => f.fameRank).sort(
  (a, b) => (a.fameRank ?? 99) - (b.fameRank ?? 99)
);

export const spotlight = FILMS.filter((f) => f.featured);

export function videoUrl(f: Film): string {
  const path = f.file.split("/").map(encodeURIComponent).join("/");
  return D(`${f.archiveId}/${path}`);
}
