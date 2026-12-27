import { useState, useEffect, useRef } from 'react';
import {
  Bell,
  ChevronDown,
  Menu,
  X,
  Share2,
  Search,
  Home,
  Clapperboard,
  Compass,
  Bookmark,
  Users,
  Sparkles,
  Settings2,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SearchBar } from '@/components/SearchBar';
import { AiSearchPanel } from '@/components/AiSearchPanel';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { motion, AnimatePresence } from 'framer-motion';
import { useDevice } from '@/context/DeviceContext';
import { useNavbarSearchRegistry } from '@/context/NavbarSearchContext';
import { useIsMobile } from '@/hooks/use-mobile';

const MOBILE_MENU_ID = 'mobile-nav-menu';
const ADS_ENABLED_KEY = 'manyflix_ads_enabled';
const ADS_DISABLED_UNTIL_KEY = 'manyflix_ads_disabled_until';
const LEGACY_ADS_ENABLED_KEY = 'moonflix_ads_enabled';
const LEGACY_ADS_DISABLED_UNTIL_KEY = 'moonflix_ads_disabled_until';
const ADS_DISABLE_DURATION_MS = 12 * 60 * 60 * 1000;

const getAdsStateFromStorage = () => {
  if (typeof window === 'undefined') {
    return { enabled: true, disabledUntil: null as number | null };
  }

  const storedValue = localStorage.getItem(ADS_ENABLED_KEY)
    ?? localStorage.getItem(LEGACY_ADS_ENABLED_KEY);
  const disabledUntilRaw = localStorage.getItem(ADS_DISABLED_UNTIL_KEY)
    ?? localStorage.getItem(LEGACY_ADS_DISABLED_UNTIL_KEY);
  if (localStorage.getItem(ADS_ENABLED_KEY) === null && storedValue !== null) {
    localStorage.setItem(ADS_ENABLED_KEY, storedValue);
    localStorage.removeItem(LEGACY_ADS_ENABLED_KEY);
  }
  if (localStorage.getItem(ADS_DISABLED_UNTIL_KEY) === null && disabledUntilRaw !== null) {
    localStorage.setItem(ADS_DISABLED_UNTIL_KEY, disabledUntilRaw);
    localStorage.removeItem(LEGACY_ADS_DISABLED_UNTIL_KEY);
  }
  const disabledUntil = disabledUntilRaw ? Number(disabledUntilRaw) : null;

  if (storedValue === 'false' && disabledUntil && Date.now() >= disabledUntil) {
    localStorage.removeItem(ADS_ENABLED_KEY);
    localStorage.removeItem(ADS_DISABLED_UNTIL_KEY);
    localStorage.removeItem(LEGACY_ADS_ENABLED_KEY);
    localStorage.removeItem(LEGACY_ADS_DISABLED_UNTIL_KEY);
    return { enabled: true, disabledUntil: null };
  }

  return { enabled: storedValue !== 'false', disabledUntil };
};

const NAV_ITEMS = [
  { name: 'Home', path: '/browse' },
  { name: 'Movies', path: '/movies' },
  { name: 'TV Shows', path: '/tv-shows' },
  { name: 'Anime', path: '/anime' },
  { name: 'Discover', path: '/discover' },
  { name: 'My List', path: '/my-list' },
];

const EXTRA_MENU_ITEMS = [
  { name: 'New & Popular', path: '/new-popular' },
  { name: 'AI Search', path: '/ai-search' },
  { name: 'ManyFlix Wrapped', path: '/wrapped' },
  { name: 'About', path: '/about' },
];

/* ─────────────────────────── Mobile bottom navigation ───────────────────── */
const BOTTOM_NAV = [
  { name: 'Home', path: '/browse', icon: Home, end: true },
  { name: 'Movies', path: '/movies', icon: Clapperboard },
  { name: 'Search', path: '/search', icon: Search, elevated: true },
  { name: 'Discover', path: '/discover', icon: Compass },
  { name: 'My List', path: '/my-list', icon: Bookmark },
];

export const MobileBottomNav = () => {
  const location = useLocation();
  const isMobile = useIsMobile();

  // Fullscreen search on phones has its own chrome; keep the bar elsewhere.
  if (location.pathname === '/search') return null;

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="fixed inset-x-0 bottom-0 z-50 lg:hidden"
    >
      <div className="glass-strong border-x-0 border-b-0 !rounded-none pb-safe">
        <ul className="grid grid-cols-5 items-end px-2 pt-1.5 pb-1.5">
          {BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (!item.end && location.pathname.startsWith(`${item.path}/`));
            return (
              <li key={item.path} className="flex justify-center">
                <NavLink
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className="group flex min-h-[52px] w-full flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[10px] font-semibold tracking-wide transition-colors"
                >
                  {item.elevated ? (
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-cinema-red text-white shadow-[0_8px_24px_-6px_rgba(242,48,75,0.7)] transition-transform duration-300 ${
                        isActive ? 'scale-105' : 'group-active:scale-95'
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={2.4} />
                    </span>
                  ) : (
                    <span className="relative flex h-7 w-10 items-center justify-center">
                      {isActive && (
                        <motion.span
                          layoutId="bottom-nav-active"
                          className="absolute inset-0 rounded-full bg-cinema-red/15 ring-1 ring-cinema-red/40"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        />
                      )}
                      <Icon
                        className={`relative h-[19px] w-[19px] transition-colors ${
                          isActive ? 'text-cinema-red' : 'text-white/55 group-hover:text-white'
                        }`}
                        strokeWidth={isActive ? 2.4 : 1.9}
                      />
                    </span>
                  )}
                  <span
                    className={
                      item.elevated
                        ? 'text-white'
                        : isActive
                          ? 'text-white'
                          : 'text-white/50'
                    }
                  >
                    {item.name}
                  </span>
                </NavLink>
              </li>
            );
          })}
        </ul>
        {isMobile && <div className="h-0" aria-hidden="true" />}
      </div>
    </nav>
  );
};

/* ──────────────────────────────── Navbar ────────────────────────────────── */
export const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [profileName, setProfileName] = useState('ME');
  const [profileAvatar, setProfileAvatar] = useState('/lovable-uploads/a8918201-a815-4479-ae74-1fce99787310.png');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [adsEnabled, setAdsEnabled] = useState(() => getAdsStateFromStorage().enabled);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isTV } = useDevice();
  const { onMoreInfo } = useNavbarSearchRegistry();
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  const isHome = location.pathname === '/browse';
  const isTransparent = isHome && !isScrolled && !isMobileMenuOpen;

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('userProfile');
      if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        if (profile?.name) setProfileName(profile.name);
        if (profile?.avatar) setProfileAvatar(profile.avatar);
      }
    } catch {
      /* ignore malformed profile */
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const { enabled, disabledUntil } = getAdsStateFromStorage();

    if (!enabled && disabledUntil) {
      const delay = disabledUntil - Date.now();

      if (delay <= 0) {
        setAdsEnabled(true);
        localStorage.removeItem(ADS_ENABLED_KEY);
        localStorage.removeItem(ADS_DISABLED_UNTIL_KEY);
        window.location.reload();
        return;
      }

      const timer = window.setTimeout(() => {
        setAdsEnabled(true);
        localStorage.setItem(ADS_ENABLED_KEY, 'true');
        localStorage.removeItem(ADS_DISABLED_UNTIL_KEY);
        window.location.reload();
      }, delay);

      return () => window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node) && isMobileMenuOpen) {
        const menuButton = document.querySelector('[data-menu-button]');
        if (menuButton && !menuButton.contains(event.target as Node)) {
          setIsMobileMenuOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) setIsMobileMenuOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const menu = mobileMenuRef.current;
    if (!menu) return;
    const focusable = menu.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    first?.focus();

    const trapFocus = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || focusable.length === 0) return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else if (document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', trapFocus);
    return () => document.removeEventListener('keydown', trapFocus);
  }, [isMobileMenuOpen]);

  const isItemActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  const handleNameSave = () => {
    setIsEditingName(false);
    const profile = { id: '1', name: profileName, avatar: profileAvatar };
    localStorage.setItem('userProfile', JSON.stringify(profile));
  };

  const handleNameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleNameSave();
    if (e.key === 'Escape') setIsEditingName(false);
  };

  const handleAdsToggle = (checked: boolean) => {
    if (checked) {
      setAdsEnabled(true);
      localStorage.setItem(ADS_ENABLED_KEY, 'true');
      localStorage.removeItem(ADS_DISABLED_UNTIL_KEY);
      window.location.reload();
      return;
    }

    setAdsEnabled(false);
    const disabledUntil = Date.now() + ADS_DISABLE_DURATION_MS;
    localStorage.setItem(ADS_ENABLED_KEY, 'false');
    localStorage.setItem(ADS_DISABLED_UNTIL_KEY, String(disabledUntil));
    window.location.reload();
  };

  return (
    <>
      <motion.header
        className={`fixed top-0 left-0 right-0 z-50 pt-safe transition-[background-color,border-color,box-shadow] duration-500 ${
          isTransparent
            ? 'bg-gradient-to-b from-black/80 via-black/35 to-transparent border-b border-transparent'
            : 'glass border-b border-white/[0.07] shadow-[0_12px_40px_-20px_rgba(0,0,0,0.9)]'
        }`}
        initial={{ y: -72, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      >
        <nav
          aria-label="Primary"
          className="shell-wide flex h-[var(--nav-height)] items-center justify-between gap-3"
        >
          {/* Left: brand + desktop nav */}
          <div className="flex min-w-0 items-center gap-7 xl:gap-10">
            <Link
              to="/browse"
              aria-label="ManyFlix home"
              className="flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cinema-red/70"
            >
              <motion.img
                src="/manyflix-logo.svg"
                alt="ManyFlix"
                className="h-[22px] w-auto object-contain sm:h-[26px] lg:h-[30px]"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
              />
            </Link>

            <ul className="hidden items-center gap-0.5 lg:flex xl:gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isItemActive(item.path);
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      aria-current={active ? 'page' : undefined}
                      className={`relative rounded-full px-3 py-2 text-[13.5px] font-medium tracking-[-0.01em] transition-colors duration-200 tv-focus-ring xl:px-3.5 xl:text-sm ${
                        active ? 'text-white' : 'text-white/60 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="desktop-nav-active"
                          className="absolute inset-0 -z-10 rounded-full border border-white/10 bg-white/[0.07]"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        />
                      )}
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right: search, AI, notifications, profile */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 lg:gap-2">
            {/* Search is compact icon-only below xl; full width at xl */}
            <div className="relative w-full md:w-[300px] lg:w-[260px] xl:w-[220px] max-w-full">
              <SearchBar
                onSearchOpen={() => {}}
              />
            </div>
            <AiSearchPanel />

            {/* Notifications & preferences */}
            <Popover open={isNotificationOpen} onOpenChange={setIsNotificationOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Notifications and preferences"
                  className="relative hidden h-10 w-10 rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white md:inline-flex"
                >
                  <Bell className="h-[18px] w-[18px]" />
                  <span className="absolute right-2 top-2 flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cinema-red opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-cinema-red" />
                  </span>
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-[min(92vw,380px)] overflow-hidden border border-white/10 bg-[#0E1117]/95 p-0 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
                align="end"
                sideOffset={12}
              >
                <div className="border-b border-white/[0.07] px-5 py-4">
                  <p className="eyebrow !text-[10px] text-cinema-red">Updates</p>
                  <h2 className="mt-1 font-display text-base font-bold text-white">Notifications</h2>
                  <p className="mt-0.5 text-xs text-white/50">Share ManyFlix &amp; tune your experience</p>
                </div>

                <div className="border-b border-white/[0.07] px-5 py-4">
                  <div className="mb-3 flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF5468] via-[#F2304B] to-[#B0122C] shadow-[0_8px_24px_-8px_rgba(242,48,75,0.7)]">
                      <Share2 className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-white">Share ManyFlix</h3>
                      <p className="text-xs text-white/50">Spread the word with people you love</p>
                    </div>
                  </div>

                  <p className="mb-3 text-[13px] leading-relaxed text-white/60">
                    Share ManyFlix with friends and family.
                  </p>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      className="h-10 flex-1 rounded-full bg-gradient-to-r from-[#FF5468] to-[#D91C38] text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(242,48,75,0.7)] hover:brightness-110"
                      onClick={async () => {
                        const shareUrl = window.location.origin;
                        const shareText = 'Discover movies and TV shows with ManyFlix';
                        if (navigator.share) {
                          try {
                            await navigator.share({ title: 'ManyFlix', text: shareText, url: shareUrl });
                          } catch {
                            /* user cancelled */
                          }
                        } else {
                          await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
                        }
                        setIsNotificationOpen(false);
                      }}
                    >
                      <Share2 className="mr-1.5 h-4 w-4" />
                      Share Site
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-10 flex-1 rounded-full border-white/15 bg-white/[0.04] text-sm font-medium text-white hover:bg-white/10 hover:text-white"
                      onClick={async () => {
                        await navigator.clipboard.writeText(window.location.origin);
                        setIsNotificationOpen(false);
                      }}
                    >
                      Copy Link
                    </Button>
                  </div>
                </div>

                <div className="px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/60">
                        <Settings2 className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-white">Ad preferences</h3>
                        <p className="text-xs leading-snug text-white/50">Optional ads help keep the service running.</p>
                      </div>
                    </div>
                    <Switch checked={adsEnabled} onCheckedChange={handleAdsToggle} />
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {/* Profile cluster (desktop) */}
            <div className="hidden items-center gap-1.5 md:flex">
              <div className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] py-1 pl-1 pr-2 transition-colors hover:border-white/20 hover:bg-white/[0.09]">
                <Link
                  to="/profiles"
                  aria-label="Switch profile"
                  className="relative block rounded-full ring-2 ring-transparent transition-all hover:ring-cinema-red/70"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={profileAvatar} alt={profileName} />
                    <AvatarFallback className="bg-gradient-to-br from-[#FF5468] to-[#B0122C] text-xs font-bold text-white">
                      {profileName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Link>

                {isEditingName ? (
                  <Input
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    onBlur={handleNameSave}
                    onKeyDown={handleNameKeyDown}
                    aria-label="Profile name"
                    autoFocus
                    maxLength={24}
                    className="h-7 w-24 border-white/15 bg-black/40 px-2 text-xs text-white"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsEditingName(true)}
                    title="Edit profile name"
                    className="max-w-[92px] truncate text-xs font-semibold text-white/85 transition-colors hover:text-white"
                  >
                    {profileName}
                  </button>
                )}
                <ChevronDown className="hidden h-3.5 w-3.5 text-white/40 xl:block" aria-hidden />
              </div>
              <button
                type="button"
                onClick={() => navigate('/profiles')}
                aria-label="Switch profile"
                title="Switch profile"
                className="hidden h-9 w-9 items-center justify-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white xl:inline-flex"
              >
                <Users className="h-4 w-4" />
              </button>
            </div>

            {/* Mobile menu trigger */}
            <Button
              ref={mobileMenuButtonRef}
              variant="ghost"
              size="icon"
              className={`h-10 w-10 rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white lg:hidden ${isTV ? 'min-h-11 min-w-11' : ''}`}
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              data-menu-button
              aria-expanded={isMobileMenuOpen}
              aria-controls={MOBILE_MENU_ID}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </nav>

        {/* Mobile / tablet slide-down menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              id={MOBILE_MENU_ID}
              ref={mobileMenuRef}
              role="navigation"
              aria-label="Mobile navigation"
              className="glass-strong max-h-[calc(100dvh-var(--nav-height)-var(--safe-top)-var(--safe-bottom))] overflow-y-auto border-x-0 border-b-0 !rounded-none lg:hidden"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="shell-wide grid gap-6 py-6 sm:grid-cols-2">
                <div>
                  <p className="eyebrow mb-3 !text-[10px]">Browse</p>
                  <ul className="grid grid-cols-2 gap-2 sm:grid-cols-1">
                    {NAV_ITEMS.map((item) => {
                      const active = isItemActive(item.path);
                      return (
                        <li key={item.path}>
                          <Link
                            to={item.path}
                            onClick={() => setIsMobileMenuOpen(false)}
                            aria-current={active ? 'page' : undefined}
                            className={`flex min-h-[48px] items-center justify-between rounded-2xl border px-4 text-[15px] font-semibold transition-colors tv-focus-ring ${
                              active
                                ? 'border-cinema-red/50 bg-cinema-red/15 text-white'
                                : 'border-white/[0.07] bg-white/[0.03] text-white/80 hover:bg-white/[0.07] hover:text-white'
                            }`}
                          >
                            {item.name}
                            {active && <span className="h-1.5 w-1.5 rounded-full bg-cinema-red" />}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="space-y-5">
                  <div>
                    <p className="eyebrow mb-3 !text-[10px]">More on ManyFlix</p>
                    <ul className="flex flex-wrap gap-2">
                      {EXTRA_MENU_ITEMS.map((item) => (
                        <li key={item.path}>
                          <Link
                            to={item.path}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="chip h-10 px-4 text-[13px]"
                          >
                            {item.path === '/ai-search' && <Sparkles className="h-3.5 w-3.5 text-[#54b9c5]" />}
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-11 w-11">
                        <AvatarImage src={profileAvatar} alt={profileName} />
                        <AvatarFallback className="bg-gradient-to-br from-[#FF5468] to-[#B0122C] text-sm font-bold text-white">
                          {profileName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{profileName}</p>
                        <p className="text-xs text-white/50">Watching on ManyFlix</p>
                      </div>
                      <Link
                        to="/profiles"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                      >
                        Switch
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <MobileBottomNav />
    </>
  );
};
