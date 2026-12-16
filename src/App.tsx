import React, { useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { AnimatedNumber, EASE_PREMIUM, LiveDot, ScrollProgress } from './components/ui/motion';
import {
  Box,
  GitBranch,
  Globe,
  HeartHandshake,
  Home,
  LayoutDashboard,
  Map as MapIcon,
  RotateCcw,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { Language, UserRole } from './types';
import { AnnaSevaProvider, useAnnaSeva } from './store/useAnnaSevaStore';
import { TRANSLATIONS } from './i18n/translations';
import { OverviewLanding } from './components/OverviewLanding';
import { FoodTwinModule } from './components/FoodTwinModule';
import { RestaurantModule } from './components/RestaurantModule';
import { AreaPoolModule } from './components/AreaPoolModule';
import { BengaluruMapModule } from './components/BengaluruMapModule';
import { CentresModule } from './components/CentresModule';
import { DriverModule } from './components/DriverModule';
import { HubModule } from './components/HubModule';
import { AdminModule } from './components/AdminModule';

type PrimaryTab =
  | 'overview'
  | 'workspace'
  | 'foodTwin'
  | 'areaPool'
  | 'bengaluruMap';

const ROLES: UserRole[] = ['restaurant', 'centre', 'driver', 'hub', 'admin'];
const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
];

const AnnaSevaShell: React.FC = () => {
  const {
    state,
    toasts,
    dismissToast,
    setActiveRole,
    setLanguage,
    openBatchTwin,
    resetDemo,
    startEveningSimulation,
  } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];

  const [activeTab, setActiveTab] = useState<PrimaryTab>('overview');
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 12));

  const handleOpenTwin = (batchId: string) => {
    openBatchTwin(batchId);
    setActiveTab('foodTwin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToMap = () => {
    setActiveTab('bengaluruMap');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRole = (role: UserRole) => {
    setActiveRole(role);
    setActiveTab('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunEveningSim = () => {
    startEveningSimulation();
    setActiveTab('bengaluruMap');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmedPoolServings = useMemo(
    () =>
      state.batches
        .filter(
          (b) =>
            b.areaId === state.activeAreaId &&
            (b.stage === 'Confirmed' || b.stage === 'Matched'),
        )
        .reduce((s, b) => s + b.confirmedServings, 0),
    [state.batches, state.activeAreaId],
  );

  const unackAlarms = state.alarms.filter((a) => !a.acknowledged).length;

  const viewKey =
    activeTab === 'workspace' ? `workspace-${state.activeRole}` : activeTab;

  return (
    <div className="grain relative min-h-screen flex flex-col bg-[#FAF8F3] text-[#16241E] pb-18 md:pb-0 overflow-x-clip">
      <ScrollProgress />
      {/* Ambient warm light drifting behind every view */}
      <div aria-hidden="true" className="ambient-orb w-[42vw] h-[42vw] -top-[12vw] -right-[10vw] bg-[#F5A623]/25" />
      <div aria-hidden="true" className="ambient-orb w-[36vw] h-[36vw] top-[40vh] -left-[14vw] bg-[#28745B]/15" style={{ animationDelay: '-9s' }} />

      {/* Frosted sticky header — tightens and deepens once the page scrolls */}
      <header
        className={`sticky top-0 z-30 text-[#FAF8F3] border-b transition-[background-color,box-shadow,border-color] duration-500 ${
          scrolled
            ? 'glass-dark border-white/10 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)]'
            : 'bg-[#0F2D23] border-transparent'
        }`}
      >
        <div
          className={`max-w-7xl mx-auto px-3 sm:px-6 flex items-center justify-between gap-3 md:gap-6 transition-[height] duration-500 ${
            scrolled ? 'h-12 md:h-14' : 'h-13 md:h-16'
          }`}
        >
          {/* Brand */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('overview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-base sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer"
          >
            <motion.span
              whileHover={{ rotate: -12, scale: 1.08 }}
              transition={{ type: 'spring', stiffness: 400, damping: 14 }}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-[#F5A623] to-[#C86D0B] text-white flex items-center justify-center shadow-[0_0_0_3px_rgba(245,166,35,0.18),0_6px_16px_-4px_rgba(230,138,18,0.6)]"
            >
              <HeartHandshake className="w-4 h-4" />
            </motion.span>
            <span>{t.appName}</span>
          </button>

          {/* Header Role Switcher (Clean single-line text links) */}
          <nav
            aria-label="Role switcher"
            className="hidden lg:flex items-center gap-7"
          >
            {ROLES.map((role) => {
              const isRoleActive =
                state.activeRole === role && activeTab === 'workspace';
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleSelectRole(role)}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isRoleActive
                      ? 'text-[#F5A623] font-semibold'
                      : 'text-[#DCE8E2] hover:text-white'
                  }`}
                >
                  {t.roles[role]}
                  {isRoleActive && (
                    <motion.span
                      layoutId="activeRoleUnderline"
                      className="absolute left-0 right-0 -bottom-[1px] h-0.5 rounded-full bg-[#F5A623]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Mobile Role Select + Compact Language Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <select
              value={state.activeRole}
              onChange={(e) => handleSelectRole(e.target.value as UserRole)}
              aria-label="Switch Role"
              className="lg:hidden min-h-[34px] px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-semibold text-white max-w-[110px]"
            >
              {ROLES.map((r) => (
                <option key={r} value={r} className="text-[#16241E]">
                  {t.roles[r]}
                </option>
              ))}
            </select>

            <div className="flex items-center bg-white/8 rounded-full p-0.5 border border-white/10">
              <Globe className="w-3.5 h-3.5 text-[#F5A623] ml-2 mr-1 hidden sm:block" />
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`min-h-[26px] sm:min-h-[30px] px-2 sm:px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    state.language === lang.code
                      ? 'bg-[#E68A12] text-white'
                      : 'text-[#D0E2DA] hover:text-white'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Canvas (Compact mobile spacing, spacious desktop) */}
      <main className="relative flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3 md:pt-5 pb-6 md:pb-10 space-y-3.5 md:space-y-6">
        {/* Airy Inline View Switcher */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 md:gap-4">
          <div className="hidden md:flex items-center gap-1 p-1 bg-[#EFEAE0]/80 backdrop-blur rounded-full border border-[#E7E1D5]/70">
            {(
              [
                ['overview', 'Home', Home],
                ['workspace', `${t.roles[state.activeRole]} Desk`, LayoutDashboard],
                ['foodTwin', t.tabs.foodTwin, Box],
                ['areaPool', t.tabs.areaPool, GitBranch],
                ['bengaluruMap', t.tabs.bengaluruMap, MapIcon],
              ] as const
            ).map(([tabKey, label, Icon]) => {
              const isActive = activeTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`relative min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive ? 'text-[#154334]' : 'text-[#4B5D54] hover:text-[#16241E]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktopTabPill"
                      className="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgba(21,67,52,0.08),0_6px_16px_-8px_rgba(21,67,52,0.3)]"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon className="relative w-3.5 h-3.5" />
                  <span className="relative">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-[11px] sm:text-xs text-[#4B5D54] w-full md:w-auto justify-between md:justify-end">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#C86D0B]">
                <LiveDot color="#E68A12" />
                {t.demoDataLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Pool <strong className="text-[#154334]"><AnimatedNumber value={confirmedPoolServings} /></strong>
              </span>
              {unackAlarms > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => handleSelectRole('admin')}
                    className="font-semibold text-[#B91C1C] underline cursor-pointer"
                  >
                    {unackAlarms} alarm{unackAlarms > 1 ? 's' : ''}
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={resetDemo}
              className="min-h-[30px] sm:min-h-[34px] px-2.5 py-1 rounded-full hover:bg-[#EFEAE0] text-[11px] sm:text-xs font-medium text-[#4B5D54] inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>{t.common.resetDemo}</span>
            </button>
          </div>
        </div>

        {/* Fluid Animated View Switching */}
        <AnimatePresence mode="wait">
          <motion.div
            key={viewKey}
            className="relative z-10"
            initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
            transition={{ duration: 0.42, ease: EASE_PREMIUM }}
          >
            {activeTab === 'overview' && (
              <OverviewLanding
                onSelectRole={handleSelectRole}
                onOpenTab={(tab) => {
                  setActiveTab(tab);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenBatchTwin={handleOpenTwin}
                onRunEveningSim={handleRunEveningSim}
              />
            )}
            {activeTab === 'foodTwin' && <FoodTwinModule />}
            {activeTab === 'areaPool' && (
              <AreaPoolModule onOpenTwin={handleOpenTwin} />
            )}
            {activeTab === 'bengaluruMap' && (
              <BengaluruMapModule onOpenTwin={handleOpenTwin} />
            )}
            {activeTab === 'workspace' && (
              <>
                {state.activeRole === 'restaurant' && (
                  <RestaurantModule onOpenTwin={handleOpenTwin} />
                )}
                {state.activeRole === 'centre' && (
                  <CentresModule onOpenTwin={handleOpenTwin} />
                )}
                {state.activeRole === 'driver' && (
                  <DriverModule onOpenTwin={handleOpenTwin} />
                )}
                {state.activeRole === 'hub' && (
                  <HubModule onOpenTwin={handleOpenTwin} />
                )}
                {state.activeRole === 'admin' && (
                  <AdminModule
                    onOpenTwin={handleOpenTwin}
                    onJumpToMap={handleJumpToMap}
                  />
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Quiet Dark Forest Editorial Footer */}
      <footer className="relative z-10 hidden md:block bg-[#0F2D23] text-[#DCE8E2] mt-10 overflow-hidden">
        <div aria-hidden="true" className="absolute -top-24 right-10 w-96 h-96 rounded-full bg-[#F5A623]/10 blur-3xl" />
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-6 space-y-3">
            <div className="font-display text-lg font-bold text-white flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#E68A12] text-white flex items-center justify-center">
                <HeartHandshake className="w-4 h-4" />
              </span>
              <span>{t.appName}</span>
            </div>
            <p className="text-sm text-[#C7DDD4] max-w-md leading-relaxed">
              {t.tagline}
            </p>
            <p className="text-xs text-[#F5A623] inline-flex items-start gap-2 pt-1 max-w-lg">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{t.safetyNote}</span>
            </p>
          </div>

          <div className="md:col-span-3 space-y-2">
            <div className="text-xs font-bold text-white">Roles</div>
            <div className="flex flex-col items-start gap-1.5 text-xs">
              {ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleSelectRole(r)}
                  className="hover:text-[#F5A623] transition-colors cursor-pointer"
                >
                  {t.roles[r]}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-2">
            <div className="text-xs font-bold text-white">Modules</div>
            <div className="flex flex-col items-start gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('foodTwin');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-[#F5A623] transition-colors cursor-pointer"
              >
                3D Food Twin
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('areaPool');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-[#F5A623] transition-colors cursor-pointer"
              >
                Area Pool
              </button>
              <button
                type="button"
                onClick={handleJumpToMap}
                className="hover:text-[#F5A623] transition-colors cursor-pointer"
              >
                Bengaluru Map &amp; Simulation
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Thumb-Zone Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-2 left-2 right-2 z-40 glass border border-white/70 rounded-2xl shadow-[0_12px_32px_-10px_rgba(12,37,29,0.35)] grid grid-cols-5 h-15 pb-[env(safe-area-inset-bottom)]"
      >
        {(
          [
            ['overview', 'Home', Home],
            ['workspace', 'Desk', LayoutDashboard],
            ['foodTwin', '3D Twin', Box],
            ['areaPool', 'Pool', GitBranch],
            ['bengaluruMap', 'Map', MapIcon],
          ] as const
        ).map(([tabKey, label, Icon]) => {
          const isActive = activeTab === tabKey;
          return (
            <button
              key={tabKey}
              type="button"
              onClick={() => setActiveTab(tabKey)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                isActive ? 'text-[#C86D0B]' : 'text-[#66756D]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobileNavPill"
                  className="absolute inset-1 rounded-xl bg-[#FEF1DC]"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                />
              )}
              <motion.span
                className="relative"
                animate={{ y: isActive ? -1 : 0, scale: isActive ? 1.1 : 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 22 }}
              >
                <Icon className="w-5 h-5" />
              </motion.span>
              <span className="relative truncate max-w-[68px]">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Non-Blocking Toast Notifications */}
      <AnimatePresence>
        {toasts.length > 0 && (
          <div
            aria-live="polite"
            className="fixed bottom-20 md:bottom-5 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
          >
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.92, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 60, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className={`pointer-events-auto rounded-2xl p-3.5 shadow-[0_18px_40px_-14px_rgba(12,37,29,0.45)] backdrop-blur border flex items-start justify-between gap-3 ${
                  toast.tone === 'danger'
                    ? 'bg-[#B91C1C] text-white border-[#991B1B]'
                    : toast.tone === 'warning'
                      ? 'bg-[#FFF9EF] text-[#78350F] border-[#F5A623]/50'
                      : toast.tone === 'success'
                        ? 'bg-[#0F2D23] text-white border-[#154334]'
                        : 'bg-white text-[#16241E] border-[#E7E1D5]'
                }`}
              >
                <div className="text-xs space-y-0.5">
                  <div className="font-bold">{toast.title}</div>
                  <div className="opacity-90">{toast.message}</div>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className="p-1 rounded-md hover:bg-black/10 shrink-0"
                  aria-label="Dismiss notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AnnaSevaProvider>
        <AnnaSevaShell />
      </AnnaSevaProvider>
    </MotionConfig>
  );
}
