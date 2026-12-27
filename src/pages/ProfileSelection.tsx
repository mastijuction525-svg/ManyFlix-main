import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, X, Check } from 'lucide-react';
import { identifyHeapUser } from '@/lib/heap';

interface Profile {
  id: string;
  name: string;
  avatar: string;
  isKids?: boolean;
}

const ME_AVATAR = '/lovable-uploads/a8918201-a815-4479-ae74-1fce99787310.png';
const PROFILE_STORAGE_KEYS = {
  profiles: 'manyflix_profiles',
  activeProfile: 'manyflix_active_profile',
  lastVisit: 'manyflix_last_visit',
};
const LEGACY_PROFILE_STORAGE_KEYS = {
  profiles: 'moonflix_profiles',
  activeProfile: 'moonflix_active_profile',
  lastVisit: 'moonflix_last_visit',
};

const DEFAULT_AVATARS = [
  '/lovable-uploads/a8918201-a815-4479-ae74-1fce99787310.png',
  '/lovable-uploads/6687140f-57cf-4ac7-9e12-e54a2bb9e14f.png',
  '/lovable-uploads/8cd6d8fc-7af0-4a3e-b16c-cc4046308648.png',
  '/lovable-uploads/b39cfe51-d347-4b50-924c-4a5d672ff09c.png',
];

const AVATAR_COLORS = [
  '#F2304B', '#8B7CF6', '#3B82F6',
  '#F97316', '#2DD4BF', '#22C55E',
  '#EAB308', '#EC4899',
];

const getColor = (name: string) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const getInitial = (name: string) => name.trim().charAt(0).toUpperCase();

const createProfileId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `p-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
};

const migrateLegacyProfileStorage = () => {
  for (const key of Object.keys(PROFILE_STORAGE_KEYS) as Array<keyof typeof PROFILE_STORAGE_KEYS>) {
    const newKey = PROFILE_STORAGE_KEYS[key];
    const legacyKey = LEGACY_PROFILE_STORAGE_KEYS[key];
    const legacyValue = localStorage.getItem(legacyKey);
    if (localStorage.getItem(newKey) === null && legacyValue !== null) {
      localStorage.setItem(newKey, legacyValue);
    }
    localStorage.removeItem(legacyKey);
  }
};

/* Ambient backdrop shared by the gate screens */
const AmbientBackdrop = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(242,48,75,0.22),transparent_55%),radial-gradient(ellipse_at_85%_85%,rgba(64,87,158,0.20),transparent_55%)]" />
    <div className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-cinema-red/10 blur-3xl" />
    <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#3F569E]/15 blur-3xl" />
    <div className="absolute inset-0 bg-grain opacity-50" />
    <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#08090C] to-transparent" />
  </div>
);

/* ══════════════════════════════════════
   FIRST VISIT OVERLAY
══════════════════════════════════════ */
const FirstVisitPrompt = ({ onComplete }: { onComplete: (name: string) => void }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 400);
  }, []);

  const handleSubmit = () => {
    const t = name.trim();
    if (!t) { setError('Please enter your name to continue.'); return; }
    if (t.length > 30) { setError('Name must be 30 characters or less.'); return; }
    onComplete(t);
  };

  const previewBg = name.trim() ? getColor(name.trim()) : '#1C212B';

  return (
    <motion.div
      className="fixed inset-0 z-[999] flex flex-col items-center justify-center overflow-hidden bg-[#08090C] px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <AmbientBackdrop />

      {/* Logo */}
      <div className="absolute left-5 top-5 z-10 sm:left-10 sm:top-8">
        <img src="/manyflix-logo.svg" alt="ManyFlix" className="h-6 object-contain sm:h-8" />
      </div>

      <motion.div
        className="relative z-10 flex w-full max-w-[380px] flex-col items-center gap-6"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <p className="eyebrow text-center text-cinema-red">Your cinema. Your world.</p>

        {/* Live avatar preview */}
        <div className="relative h-28 w-28">
          <div
            aria-hidden="true"
            className="absolute -inset-2 rounded-[28px] bg-gradient-to-br from-cinema-red/50 via-transparent to-transparent opacity-70 blur-lg"
          />
          <img
            src={ME_AVATAR}
            alt="Your avatar"
            className="relative h-full w-full rounded-2xl border border-white/15 object-cover shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]"
          />
          <motion.div
            className="absolute inset-0 flex select-none items-center justify-center rounded-2xl border border-white/15 text-4xl font-black text-white"
            style={{ backgroundColor: previewBg }}
            animate={{ opacity: name.trim() ? 0 : 1 }}
            transition={{ duration: 0.2 }}
          >
            ?
          </motion.div>
        </div>

        {/* Heading */}
        <div className="space-y-2 text-center">
          <h1 className="display-title text-[clamp(1.9rem,6vw,2.5rem)] text-white">
            Who’s watching?
          </h1>
          <p className="text-sm leading-relaxed text-white/50">
            Enter your name to create your profile — it’s saved on this device only.
          </p>
        </div>

        {/* Input */}
        <div className="w-full space-y-1.5">
          <input
            ref={inputRef}
            type="text"
            value={name}
            maxLength={30}
            onChange={(e) => { setName(e.target.value); setError(''); }}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="Your name"
            aria-label="Your name"
            aria-invalid={Boolean(error)}
            className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-[15px] text-white outline-none backdrop-blur-md transition-colors placeholder:text-white/30 focus:border-cinema-red/60 focus:ring-2 focus:ring-cinema-red/25"
          />
          {error ? (
            <p className="pl-1 text-xs text-[#FF8795]" role="alert">{error}</p>
          ) : (
            <p className="text-right text-[11px] tabular-nums text-white/25">{name.length}/30</p>
          )}
        </div>

        {/* CTA */}
        <button
          onClick={handleSubmit}
          disabled={!name.trim()}
          className="btn-primary-cinema h-12 w-full text-[15px] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          Get Started
        </button>

        <p className="text-center text-xs text-white/30">
          You can add more profiles or change your name later.
        </p>
      </motion.div>
    </motion.div>
  );
};

/* ══════════════════════════════════════
   ADD PROFILE INLINE CARD
══════════════════════════════════════ */
const AddCard = ({ onAdd }: { onAdd: (name: string) => void }) => {
  const [step, setStep] = useState<'idle' | 'naming'>('idle');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === 'naming') setTimeout(() => inputRef.current?.focus(), 60);
  }, [step]);

  const confirm = () => {
    const t = name.trim();
    if (!t) { setError('Please enter a name.'); return; }
    if (t.length > 30) { setError('Max 30 characters.'); return; }
    onAdd(t);
    setStep('idle');
    setName('');
    setError('');
  };

  const cancel = () => { setStep('idle'); setName(''); setError(''); };

  if (step === 'idle') {
    return (
      <motion.div
        layout
        className="group flex cursor-pointer flex-col items-center gap-4"
        onClick={() => setStep('naming')}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
      >
        <div className="flex h-[104px] w-[104px] items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.03] transition-all duration-300 group-hover:border-cinema-red/60 group-hover:bg-cinema-red/10 sm:h-[132px] sm:w-[132px] lg:h-[156px] lg:w-[156px]">
          <Plus className="h-8 w-8 text-white/30 transition-colors duration-300 group-hover:text-cinema-red sm:h-10 sm:w-10" />
        </div>
        <span className="text-sm font-medium text-white/45 transition-colors duration-300 group-hover:text-white sm:text-[15px]">
          Add Profile
        </span>
      </motion.div>
    );
  }

  const previewBg = name.trim() ? getColor(name.trim()) : '#1C212B';
  const previewInitial = name.trim() ? getInitial(name.trim()) : '?';

  return (
    <motion.div layout className="flex flex-col items-center gap-4">
      <motion.div
        className="flex h-[104px] w-[104px] select-none items-center justify-center rounded-2xl border border-white/15 text-4xl font-black text-white shadow-cinema-card sm:h-[132px] sm:w-[132px] sm:text-5xl lg:h-[156px] lg:w-[156px]"
        animate={{ backgroundColor: previewBg }}
        transition={{ duration: 0.2 }}
        style={{ backgroundColor: previewBg }}
      >
        {previewInitial}
      </motion.div>

      <div className="flex w-[160px] flex-col items-center gap-2 sm:w-[176px]">
        <input
          ref={inputRef}
          type="text"
          value={name}
          maxLength={30}
          onChange={(e) => { setName(e.target.value); setError(''); }}
          onKeyDown={(e) => { if (e.key === 'Enter') confirm(); if (e.key === 'Escape') cancel(); }}
          placeholder="Name"
          aria-label="Profile name"
          className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-center text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-cinema-red/60"
        />
        {error && <p className="text-center text-[11px] text-[#FF8795]">{error}</p>}

        <div className="mt-0.5 flex w-full gap-2">
          <button
            onClick={confirm}
            disabled={!name.trim()}
            className="flex h-9 flex-1 items-center justify-center rounded-lg bg-white text-xs font-bold text-[#0A0B0F] transition-all hover:bg-white/90 active:scale-95 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/25"
          >
            Continue
          </button>
          <button
            onClick={cancel}
            className="flex h-9 flex-1 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-xs font-semibold text-white/70 transition-all hover:bg-white/10 hover:text-white active:scale-95"
          >
            Cancel
          </button>
        </div>
      </div>
    </motion.div>
  );
};

/* ══════════════════════════════════════
   PROFILE CARD
══════════════════════════════════════ */
const ProfileCard = ({
  profile,
  isEditMode,
  onSelect,
  onDelete,
}: {
  profile: Profile;
  isEditMode: boolean;
  onSelect: (p: Profile) => void;
  onDelete: (id: string) => void;
}) => {
  const hasImage = profile.avatar && !profile.avatar.includes('placeholder');

  return (
    <motion.div
      layout
      role="button"
      tabIndex={0}
      aria-label={
        isEditMode ? `${profile.name} — remove profile` : `Continue as ${profile.name}`
      }
      className="group flex cursor-pointer flex-col items-center gap-4 focus-visible:outline-none"
      onClick={() => !isEditMode && onSelect(profile)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (isEditMode) onDelete(profile.id);
          else onSelect(profile);
        }
      }}
      whileHover={!isEditMode ? { scale: 1.04 } : {}}
      whileTap={!isEditMode ? { scale: 0.97 } : {}}
      initial={{ opacity: 0, scale: 0.85, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85, y: -16 }}
      transition={{ duration: 0.3 }}
    >
      <div className="relative">
        <div
          aria-hidden="true"
          className={`absolute -inset-1.5 rounded-[22px] bg-gradient-to-br from-cinema-red/45 via-transparent to-transparent opacity-0 blur-lg transition-opacity duration-300 ${
            !isEditMode ? 'group-hover:opacity-80 group-focus-visible:opacity-80' : ''
          }`}
        />
        {hasImage ? (
          <img
            src={profile.avatar}
            alt={profile.name}
            className={`relative h-[104px] w-[104px] rounded-2xl border object-cover transition-all duration-300 sm:h-[132px] sm:w-[132px] lg:h-[156px] lg:w-[156px] ${
              !isEditMode
                ? 'border-white/10 group-hover:border-white/40 group-focus-visible:border-white/40'
                : 'border-white/10 brightness-[0.35]'
            }`}
          />
        ) : (
          <div
            className={`relative flex h-[104px] w-[104px] select-none items-center justify-center rounded-2xl border text-4xl font-black text-white transition-all duration-300 sm:h-[132px] sm:w-[132px] sm:text-5xl lg:h-[156px] lg:w-[156px] lg:text-6xl ${
              !isEditMode
                ? 'border-white/10 group-hover:border-white/40'
                : 'border-white/10 brightness-[0.35]'
            }`}
            style={{ backgroundColor: getColor(profile.name) }}
          >
            {getInitial(profile.name)}
          </div>
        )}

        {/* Edit overlay */}
        <AnimatePresence>
          {isEditMode && (
            <motion.div
              className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-2xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={(e) => { e.stopPropagation(); onDelete(profile.id); }}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-black/40">
                <Pencil className="h-4 w-4 text-white" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Delete X */}
        <AnimatePresence>
          {isEditMode && (
            <motion.button
              className="absolute -right-2 -top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-lg transition-colors hover:bg-white/85"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              onClick={(e) => { e.stopPropagation(); onDelete(profile.id); }}
              aria-label={`Remove ${profile.name}`}
            >
              <X className="h-3.5 w-3.5 text-black" strokeWidth={3} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Kids badge */}
        {profile.isKids && (
          <div className="absolute -left-1.5 -top-1.5 select-none rounded-lg bg-cinema-red px-2 py-0.5 text-[10px] font-black tracking-wide text-white shadow-glow-red">
            KIDS
          </div>
        )}
      </div>

      <span
        className={`max-w-[150px] truncate text-center text-sm font-medium transition-colors duration-200 sm:text-[15px] ${
          isEditMode ? 'text-white/50' : 'text-white/55 group-hover:text-white'
        }`}
      >
        {profile.name}
      </span>
    </motion.div>
  );
};

/* ══════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════ */
const ProfileSelection = () => {
  const navigate = useNavigate();

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [showFirstVisit, setShowFirstVisit] = useState(false);

  /* ── bootstrap ── */
  useEffect(() => {
    migrateLegacyProfileStorage();
    const lastVisit = localStorage.getItem(PROFILE_STORAGE_KEYS.lastVisit);
    const activeProfile = localStorage.getItem(PROFILE_STORAGE_KEYS.activeProfile);
    const now = Date.now();
    const DAY = 24 * 60 * 60 * 1000;

    // Auto-skip to browse only if visited within last 24h
    if (lastVisit && activeProfile && now - parseInt(lastVisit) < DAY) {
      try {
        const profile: Profile = JSON.parse(activeProfile);
        if (profile.id) {
          identifyHeapUser(profile.id, { profile_name: profile.name });
        }
      } catch { /* ignore malformed profile data */ }

      navigate('/browse');
      return;
    }

    // Past 24h — clear active so they must pick again
    localStorage.removeItem(PROFILE_STORAGE_KEYS.activeProfile);

    const saved = localStorage.getItem(PROFILE_STORAGE_KEYS.profiles);
    if (saved) {
      try {
        const parsed: Profile[] = JSON.parse(saved);
        if (parsed.length > 0) {
          setProfiles(parsed);
          setIsReady(true);
          return;
        }
      } catch { /* fall through */ }
    }

    // No saved profiles → first visit
    setShowFirstVisit(true);
    setIsReady(true);
  }, [navigate]);

  /* ── first visit complete ── */
  const handleFirstVisitComplete = (name: string) => {
    const profile: Profile = {
      id: createProfileId(),
      name,
      avatar: ME_AVATAR,
    };
    const updated = [profile];
    setProfiles(updated);
    localStorage.setItem(PROFILE_STORAGE_KEYS.profiles, JSON.stringify(updated));
    setShowFirstVisit(false);
  };

  /* ── select ── */
  const handleSelect = (profile: Profile) => {
    setIsExiting(true);
    localStorage.setItem(PROFILE_STORAGE_KEYS.activeProfile, JSON.stringify(profile));
    localStorage.setItem(PROFILE_STORAGE_KEYS.lastVisit, Date.now().toString());
    identifyHeapUser(profile.id, { profile_name: profile.name });
    setTimeout(() => navigate('/browse'), 350);
  };

  /* ── add ── */
  const handleAdd = (name: string) => {
    if (profiles.length >= 5) return;
    const newProfile: Profile = {
      id: createProfileId(),
      name,
      avatar: DEFAULT_AVATARS[profiles.length % DEFAULT_AVATARS.length],
    };
    const updated = [...profiles, newProfile];
    setProfiles(updated);
    localStorage.setItem(PROFILE_STORAGE_KEYS.profiles, JSON.stringify(updated));
  };

  /* ── delete ── */
  const handleDelete = (id: string) => {
    if (profiles.length <= 1) return;
    const updated = profiles.filter((p) => p.id !== id);
    setProfiles(updated);
    localStorage.setItem(PROFILE_STORAGE_KEYS.profiles, JSON.stringify(updated));
  };

  if (!isReady) return null;

  return (
    <>
      <AnimatePresence>
        {showFirstVisit && (
          <FirstVisitPrompt onComplete={handleFirstVisitComplete} />
        )}
      </AnimatePresence>

      <motion.div
        className={`relative flex min-h-dvh min-h-dvh-fallback flex-col overflow-hidden bg-[#08090C] pb-safe pt-safe ${
          showFirstVisit ? 'pointer-events-none' : ''
        }`}
        initial={{ opacity: 0 }}
        animate={{ opacity: isExiting ? 0 : 1 }}
        transition={{ duration: 0.4 }}
        aria-hidden={showFirstVisit}
      >
        <AmbientBackdrop />

        {/* Top bar */}
        <div className="relative z-10 flex items-center justify-between px-5 py-5 sm:px-10 sm:py-7 lg:px-16">
          <img src="/manyflix-logo.svg" alt="ManyFlix" className="h-6 object-contain sm:h-8" />
          {profiles.length > 0 && (
            <button
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 text-[13px] font-semibold text-white/65 backdrop-blur-md transition-all duration-200 hover:border-white/30 hover:text-white"
              onClick={() => setIsEditMode((m) => !m)}
            >
              {isEditMode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-cinema-red" />
                  Done
                </>
              ) : (
                'Manage Profiles'
              )}
            </button>
          )}
        </div>

        {/* Center */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-10">
          <p className="eyebrow mb-3 text-center text-cinema-red">
            Your cinema. Your world.
          </p>
          <h1 className="display-title mb-10 text-center text-[clamp(2rem,5vw,3.2rem)] text-white sm:mb-14">
            {isEditMode ? (
              <>
                Manage your <span className="text-gradient">profiles</span>
              </>
            ) : (
              <>
                Who’s <span className="text-gradient">watching?</span>
              </>
            )}
          </h1>

          <div className="mb-12 flex flex-wrap items-start justify-center gap-6 sm:gap-8 lg:gap-10">
            <AnimatePresence>
              {profiles.map((profile) => (
                <ProfileCard
                  key={profile.id}
                  profile={profile}
                  isEditMode={isEditMode}
                  onSelect={handleSelect}
                  onDelete={handleDelete}
                />
              ))}
              {!isEditMode && profiles.length < 5 && (
                <AddCard key="add" onAdd={handleAdd} />
              )}
            </AnimatePresence>
          </div>

          {!isEditMode && (
            <button
              className="rounded-full border border-white/12 bg-white/[0.04] px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white/55 backdrop-blur-md transition-all duration-200 hover:border-white/30 hover:text-white"
              onClick={() => setIsEditMode(true)}
            >
              Manage Profiles
            </button>
          )}
          {isEditMode && (
            <p className="text-center text-xs text-white/35">
              Select the × on a profile to remove it — at least one profile must remain.
            </p>
          )}
        </div>
      </motion.div>
    </>
  );
};

export default ProfileSelection;
