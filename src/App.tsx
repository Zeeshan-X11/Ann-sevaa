import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Box,
  GitBranch,
  Home,
  LayoutDashboard,
  Map as MapIcon,
  Play,
  RotateCcw,
  UtensilsCrossed,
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

const ROLE_ALLOWED_TABS: Record<UserRole, PrimaryTab[]> = {
  restaurant: ['overview', 'workspace', 'foodTwin'],
  centre: ['overview', 'workspace', 'bengaluruMap'],
  driver: ['overview', 'workspace', 'bengaluruMap'],
  hub: ['overview', 'workspace', 'areaPool', 'bengaluruMap', 'foodTwin'],
  admin: ['overview', 'workspace', 'foodTwin', 'areaPool', 'bengaluruMap'],
};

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
    const allowed = ROLE_ALLOWED_TABS[role];
    if (!allowed.includes(activeTab)) {
      setActiveTab('workspace');
    } else if (activeTab !== 'overview') {
      setActiveTab('workspace');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunEveningSim = () => {
    startEveningSimulation();
    setActiveTab('bengaluruMap');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deskLabel = t.tabs.deskByRole[state.activeRole];
  const allowedTabs = ROLE_ALLOWED_TABS[state.activeRole];

  const visibleTabEntries = useMemo(() => {
    const twinLabel =
      state.activeRole === 'restaurant' ? t.tabs.myFoodTwin : t.tabs.foodTwin;

    const mapLabel =
      state.activeRole === 'driver'
        ? t.tabs.routeMap
        : state.activeRole === 'centre'
          ? t.tabs.deliveryMap
          : state.activeRole === 'hub'
            ? t.tabs.hubMap
            : t.tabs.bengaluruMap;

    const catalog: Array<{
      key: PrimaryTab;
      label: string;
      mobileLabel: string;
      Icon: typeof Home;
    }> = [
      { key: 'overview', label: t.tabs.home, mobileLabel: t.tabs.home, Icon: Home },
      {
        key: 'workspace',
        label: deskLabel,
        mobileLabel: t.tabs.mobileDesk,
        Icon: LayoutDashboard,
      },
      {
        key: 'foodTwin',
        label: twinLabel,
        mobileLabel: t.tabs.mobileTwin,
        Icon: Box,
      },
      {
        key: 'areaPool',
        label: t.tabs.areaPool,
        mobileLabel: t.tabs.mobilePool,
        Icon: GitBranch,
      },
      {
        key: 'bengaluruMap',
        label: mapLabel,
        mobileLabel: t.tabs.mobileMap,
        Icon: MapIcon,
      },
    ];

    return catalog.filter((item) => allowedTabs.includes(item.key));
  }, [allowedTabs, deskLabel, state.activeRole, t]);

  const showSystemControls =
    state.activeRole === 'admin' || state.activeRole === 'hub';

  const confirmedPoolServings = useMemo(
    () =>
      state.batches
        .filter(
          (b) =>
            b.areaId === state.activeAreaId &&
            (b.stage === 'Confirmed' ||
              b.stage === 'Matched' ||
              b.stage === 'Picked up' ||
              b.stage === 'At hub'),
        )
        .reduce((s, b) => s + b.confirmedServings, 0),
    [state.batches, state.activeAreaId],
  );

  const unackAlarms = state.alarms.filter((a) => !a.acknowledged).length;

  const viewKey =
    activeTab === 'workspace' ? `workspace-${state.activeRole}` : activeTab;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#2A2F38] pb-20 md:pb-0">
      {/* Crisp Light Minimalist 3-Zone Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#EAE6DD]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-2 sm:gap-4 md:gap-8">
          {/* Zone 1: Clean Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('overview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-[15px] sm:text-lg font-bold tracking-tight text-[#2A2F38] whitespace-nowrap shrink-0 flex items-center gap-1.5 sm:gap-2 cursor-pointer"
          >
            <span className="w-6.5 h-6.5 sm:w-7 sm:h-7 rounded-lg bg-[#E6F8F3] border border-[#1BBF96]/40 text-[#139A78] flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </span>
            <span>{t.appName}</span>
          </button>

          {/* Zone 2: Clean Single-Line Role Links */}
          <nav
            aria-label={t.nav.rolesTitle}
            className="hidden lg:flex items-center gap-7"
          >
            {ROLES.map((role) => {
              const isRoleActive = state.activeRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleSelectRole(role)}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isRoleActive
                      ? 'text-[#EA6C53] font-semibold'
                      : 'text-[#6B7280] hover:text-[#2A2F38]'
                  }`}
                >
                  {t.roles[role]}
                  {isRoleActive && (
                    <motion.span
                      layoutId="activeRoleUnderline"
                      className="absolute left-0 right-0 -bottom-[1px] h-0.5 rounded-full bg-[#EA6C53]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language / Role Mobile + Primary CTA */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0">
            <select
              value={state.activeRole}
              onChange={(e) => handleSelectRole(e.target.value as UserRole)}
              aria-label={t.nav.rolesTitle}
              className="lg:hidden min-h-[32px] px-2 py-1 rounded-md border border-[#EAE6DD] bg-[#FBF9F5] text-[11px] font-semibold text-[#2A2F38] max-w-[104px] truncate"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {t.roles[r]}
                </option>
              ))}
            </select>

            <div className="flex items-center rounded-md border border-[#EAE6DD] bg-[#FBF9F5] p-0.5 shrink-0">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`min-h-[26px] sm:min-h-[28px] px-1.5 sm:px-2 rounded text-[10px] sm:text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    state.language === lang.code
                      ? 'bg-white text-[#2A2F38] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#2A2F38]'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            {(showSystemControls || !state.demoStarted) && (
              <button
                type="button"
                onClick={handleRunEveningSim}
                className="inline-flex min-h-[32px] sm:min-h-[36px] px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-md bg-[#EA6C53] hover:bg-[#D85840] text-white text-[11px] sm:text-xs font-bold items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                <span>{t.common.startDemo}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3 md:pt-5 pb-6 md:pb-12 space-y-4 md:space-y-6">
        {/* Clean Inline Role-Scoped View Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 md:gap-4">
          <div className="hidden md:flex items-center gap-1 p-1 bg-[#F3EFE7] rounded-lg border border-[#EAE6DD]">
            {visibleTabEntries.map(({ key, label, Icon }) => {
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`min-h-[34px] px-3.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#2A2F38] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#2A2F38]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-[#139A78]" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 text-[11px] sm:text-xs text-[#6B7280] w-full md:w-auto justify-between md:justify-end">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#EA6C53]">{t.demoDataLabel}</span>
              {showSystemControls && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {t.nav.pool}{' '}
                    <strong className="text-[#2A2F38]">{confirmedPoolServings}</strong>
                  </span>
                </>
              )}
              {showSystemControls && unackAlarms > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => handleSelectRole('admin')}
                    className="font-semibold text-[#DC2626] underline cursor-pointer"
                  >
                    {unackAlarms}{' '}
                    {unackAlarms > 1 ? t.nav.alarms : t.nav.alarm}
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={resetDemo}
              className="min-h-[30px] px-2.5 py-1 rounded-md border border-[#EAE6DD] bg-white hover:bg-[#F5F2EC] text-[11px] sm:text-xs font-medium text-[#4A5260] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t.common.resetDemo}</span>
            </button>
          </div>
        </div>

        {/* Fluid Animated View Switching */}
        <AnimatePresence mode="wait">
          <motion.div
            key={viewKey}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'overview' && (
              <OverviewLanding
                onSelectRole={handleSelectRole}
                onOpenTab={(tab) => {
                  if (allowedTabs.includes(tab)) {
                    setActiveTab(tab);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                onOpenBatchTwin={handleOpenTwin}
                onRunEveningSim={handleRunEveningSim}
              />
            )}
            {activeTab === 'foodTwin' && (
              <FoodTwinModule
                deskLabel={deskLabel}
                onBackToDesk={() => {
                  setActiveTab('workspace');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
            {activeTab === 'areaPool' && (
              <AreaPoolModule
                onOpenTwin={handleOpenTwin}
                onOpenMap={handleJumpToMap}
              />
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

      {/* Quiet Light Editorial Footer (Role-Scoped Modules) */}
      <footer className="hidden md:block bg-white border-t border-[#EAE6DD] text-[#4A5260] mt-8">
        <div className="max-w-7xl mx-auto px-6 py-9 grid grid-cols-12 gap-8">
          <div className="col-span-6 space-y-2.5">
            <div className="font-display text-base font-bold text-[#2A2F38] flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-[#E6F8F3] text-[#139A78] flex items-center justify-center">
                <UtensilsCrossed className="w-3.5 h-3.5" />
              </span>
              <span>{t.appName}</span>
            </div>
            <p className="text-xs text-[#6B7280] max-w-md leading-relaxed">
              {t.tagline}
            </p>
          </div>

          <div className="col-span-3 space-y-2">
            <div className="text-xs font-bold text-[#2A2F38]">
              {t.nav.rolesTitle}
            </div>
            <div className="flex flex-col items-start gap-1.5 text-xs">
              {ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleSelectRole(r)}
                  className="hover:text-[#EA6C53] transition-colors cursor-pointer"
                >
                  {t.roles[r]}
                </button>
              ))}
            </div>
          </div>

          <div className="col-span-3 space-y-2">
            <div className="text-xs font-bold text-[#2A2F38]">
              {t.nav.modulesTitle}
            </div>
            <div className="flex flex-col items-start gap-1.5 text-xs">
              {visibleTabEntries
                .filter((entry) => entry.key !== 'overview')
                .map(({ key, label }) => (
                  <button
                    key={`foot-${key}`}
                    type="button"
                    onClick={() => {
                      setActiveTab(key);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[#EA6C53] transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Thumb-Zone Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/98 backdrop-blur-sm border-t border-[#EAE6DD] flex items-stretch justify-around h-15 shadow-[0_-6px_20px_-10px_rgba(0,0,0,0.08)]"
      >
        {visibleTabEntries.map(({ key, mobileLabel, Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveTab(key);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`relative flex-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                isActive ? 'text-[#EA6C53]' : 'text-[#6B7280]'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 w-8 h-0.5 rounded-full bg-[#EA6C53]" />
              )}
              <Icon className="w-4.5 h-4.5" />
              <span className="truncate max-w-[74px] px-0.5">{mobileLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Non-Blocking Toast Notifications */}
      <AnimatePresence>
        {toasts.length > 0 && (
          <div
            aria-live="polite"
            className="fixed bottom-16 md:bottom-5 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
          >
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.18 }}
                className={`pointer-events-auto rounded-xl p-3 shadow-lg border flex items-start justify-between gap-3 ${
                  toast.tone === 'danger'
                    ? 'bg-[#DC2626] text-white border-[#B91C1C]'
                    : toast.tone === 'warning'
                      ? 'bg-[#FFF9EF] text-[#92400E] border-[#F59E0B]/40'
                      : toast.tone === 'success'
                        ? 'bg-[#139A78] text-white border-[#0F7D61]'
                        : 'bg-white text-[#2A2F38] border-[#EAE6DD]'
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
    <AnnaSevaProvider>
      <AnnaSevaShell />
    </AnnaSevaProvider>
  );
}
