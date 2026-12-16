import React, { useMemo } from 'react';
import { Box, ArrowRight, Clock } from 'lucide-react';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import { TRANSLATIONS } from '../i18n/translations';
import { evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { StatusIndicator } from './StatusIndicator';
import { AnimatedNumber } from './ui/motion';

interface AreaPoolModuleProps {
  onOpenTwin: (batchId: string) => void;
}

export const AreaPoolModule: React.FC<AreaPoolModuleProps> = ({ onOpenTwin }) => {
  const { state, referenceTimeMs, openBatchTwin } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];
  const [dietFilter, setDietFilter] = React.useState<'all' | 'veg' | 'non-veg'>('all');

  const areaBatches = useMemo(
    () => state.batches.filter((b) => b.areaId === state.activeAreaId),
    [state.batches, state.activeAreaId],
  );

  // Automatically exclude Expired / Cancelled / Delivered from the active available pool
  const activeConfirmed = useMemo(() => {
    return areaBatches
      .filter(
        (b) =>
          b.stage === 'Confirmed' ||
          b.stage === 'Matched' ||
          b.stage === 'Picked up' ||
          b.stage === 'At hub' ||
          b.stage === 'Out for delivery',
      )
      .filter((b) =>
        dietFilter === 'all'
          ? true
          : dietFilter === 'veg'
            ? b.diet === 'veg'
            : b.diet !== 'veg',
      )
      .map((b) => ({
        batch: b,
        spoilage: evaluateBatchSpoilage(b, referenceTimeMs),
      }))
      .filter(({ spoilage }) => spoilage.status !== 'DO_NOT_SERVE');
  }, [areaBatches, referenceTimeMs, dietFilter]);

  // Specifically unallocated/pool-ready confirmed batches (for the classic 20 + 10 + 80 + 60 = 170 visual!)
  const poolConfirmedNodes = useMemo(() => {
    return activeConfirmed.filter(
      ({ batch }) => batch.stage === 'Confirmed' || batch.stage === 'Matched',
    );
  }, [activeConfirmed]);

  const activeExpected = useMemo(() => {
    return areaBatches
      .filter((b) => b.stage === 'Expected')
      .filter((b) =>
        dietFilter === 'all'
          ? true
          : dietFilter === 'veg'
            ? b.diet === 'veg'
            : b.diet !== 'veg',
      )
      .map((b) => ({
        batch: b,
        spoilage: evaluateBatchSpoilage(b, referenceTimeMs),
      }))
      .filter(({ spoilage }) => spoilage.status !== 'DO_NOT_SERVE');
  }, [areaBatches, referenceTimeMs, dietFilter]);

  const expiredBatches = useMemo(
    () => areaBatches.filter((b) => b.stage === 'Expired'),
    [areaBatches],
  );

  const confirmedTotal = poolConfirmedNodes.reduce(
    (sum, item) => sum + item.batch.confirmedServings,
    0,
  );
  const expectedTotal = activeExpected.reduce(
    (sum, item) => sum + item.batch.expectedServings,
    0,
  );

  const vegConfirmed = poolConfirmedNodes
    .filter((i) => i.batch.diet === 'veg')
    .reduce((s, i) => s + i.batch.confirmedServings, 0);
  const nonVegConfirmed = poolConfirmedNodes
    .filter((i) => i.batch.diet !== 'veg')
    .reduce((s, i) => s + i.batch.confirmedServings, 0);

  const vegExpected = activeExpected
    .filter((i) => i.batch.diet === 'veg')
    .reduce((s, i) => s + i.batch.expectedServings, 0);
  const nonVegExpected = activeExpected
    .filter((i) => i.batch.diet !== 'veg')
    .reduce((s, i) => s + i.batch.expectedServings, 0);

  // Safe time left buckets
  const safeBuckets = useMemo(() => {
    let over2h = 0;
    let oneToTwo = 0;
    let under1h = 0;
    poolConfirmedNodes.forEach(({ batch, spoilage }) => {
      if (spoilage.safeTimeLeftMinutes >= 120) over2h += batch.confirmedServings;
      else if (spoilage.safeTimeLeftMinutes >= 60) oneToTwo += batch.confirmedServings;
      else under1h += batch.confirmedServings;
    });
    return { over2h, oneToTwo, under1h };
  }, [poolConfirmedNodes]);

  const additionEquation =
    poolConfirmedNodes.length > 0
      ? `${poolConfirmedNodes.map((n) => n.batch.confirmedServings).join(' + ')} = ${confirmedTotal}`
      : '0';

  // SVG node-to-pool geometry
  const nodeCount = Math.max(1, poolConfirmedNodes.length);
  const svgH = Math.max(230, nodeCount * 66 + 24);
  const poolCenterY = svgH / 2;

  return (
    <div className="space-y-3.5 md:space-y-6">
      {/* Top Split: Confirmed vs Expected Kept Strictly Separate (Compact 2-col on mobile) */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 md:gap-5">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#154334] to-[#0C251D] text-[#FAF8F3] rounded-xl md:rounded-2xl p-3.5 md:p-5 shadow-[0_18px_40px_-20px_rgba(12,37,29,0.7)]">
          <span aria-hidden="true" className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-[#F5A623]/20 blur-2xl" />
          <div className="text-[11px] md:text-xs text-[#C7DDD4]">
            {t.common.confirmed} Pool
          </div>
          <div className="font-mono text-2xl md:text-3xl font-bold mt-1 tabular-nums text-[#F5A623]">
            <AnimatedNumber value={confirmedTotal} />{' '}
            <span className="text-xs md:text-sm font-sans font-medium text-[#FAF8F3]">serv</span>
          </div>
          <div className="font-mono text-[10px] md:text-xs text-[#D5E6DF] mt-1 truncate tabular-nums">
            {additionEquation}
          </div>
          <div className="text-[10px] md:text-xs text-[#C7DDD4] mt-2 pt-2 border-t border-white/15 flex flex-wrap items-center gap-x-2 tabular-nums">
            <span>Veg {vegConfirmed}</span>
            <span aria-hidden="true">·</span>
            <span>Non-Veg {nonVegConfirmed}</span>
          </div>
        </div>

        <div className="editorial-card p-3.5 md:p-5">
          <div className="text-[11px] md:text-xs text-[#66756D]">
            {t.common.expected} (Step A)
          </div>
          <div className="font-mono text-2xl md:text-3xl font-bold mt-1 tabular-nums text-[#C86D0B]">
            <AnimatedNumber value={expectedTotal} />{' '}
            <span className="text-xs md:text-sm font-sans font-medium text-[#4B5D54]">serv</span>
          </div>
          <div className="text-[10px] md:text-xs text-[#4B5D54] mt-1 hidden sm:block">
            Separate from Confirmed until closing photo &amp; cooked time verified.
          </div>
          <div className="text-[10px] md:text-xs text-[#4B5D54] mt-2 pt-2 border-t border-[#EAE4D8] flex flex-wrap items-center gap-x-2 tabular-nums">
            <span>Veg {vegExpected}</span>
            <span aria-hidden="true">·</span>
            <span>Non-Veg {nonVegExpected}</span>
          </div>
        </div>

        <div className="col-span-2 md:col-span-1 editorial-card p-3.5 md:p-5 space-y-2">
          <div className="text-[11px] md:text-xs font-semibold text-[#4B5D54] flex items-center justify-between gap-1.5">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#154334]" />
              <span>Safe Time Left</span>
            </span>
            <span className="text-[10px] text-[#66756D] font-mono">
              Expired removed: {expiredBatches.length}
            </span>
          </div>
          <div className="space-y-1.5 text-[11px] md:text-xs tabular-nums">
            <div className="flex items-center justify-between">
              <span className="text-[#146C38] font-medium">Over 2h safe</span>
              <span className="font-mono font-bold text-[#16241E]">{safeBuckets.over2h} serv</span>
            </div>
            <div className="w-full h-1.5 bg-[#F4F0E7] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#15803D] transition-all duration-500"
                style={{ width: `${confirmedTotal ? (safeBuckets.over2h / confirmedTotal) * 100 : 0}%` }}
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#B45309] font-medium">1–2h safe</span>
              <span className="font-mono font-bold text-[#16241E]">{safeBuckets.oneToTwo} serv</span>
            </div>
            <div className="w-full h-1.5 bg-[#F4F0E7] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#E68A12] transition-all duration-500"
                style={{ width: `${confirmedTotal ? (safeBuckets.oneToTwo / confirmedTotal) * 100 : 0}%` }}
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#B91C1C] font-medium">&lt; 1h (Direct)</span>
              <span className="font-mono font-bold text-[#16241E]">{safeBuckets.under1h} serv</span>
            </div>
          </div>
        </div>
      </div>

      {/* Connected Node Flow Diagram: Restaurants -> Single Area Pool */}
      <div className="editorial-card p-3.5 md:p-5 space-y-3.5 md:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h3 className="font-display text-sm md:text-base font-bold text-[#154334]">
              Live Restaurant Flow Into Area Pool
            </h3>
            <p className="text-[11px] md:text-xs text-[#4B5D54]">
              Tap any batch to open its 3D Food Twin.
            </p>
          </div>

          <div className="flex items-center gap-0.5 p-0.5 bg-[#F4F0E7] rounded-full">
            {(
              [
                ['all', 'All'],
                ['veg', 'Veg'],
                ['non-veg', 'Non-Veg'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setDietFilter(key)}
                className={`min-h-[30px] px-2.5 md:px-3 rounded-full text-[11px] md:text-xs font-semibold transition-colors cursor-pointer ${
                  dietFilter === key
                    ? 'bg-white text-[#154334] shadow-xs'
                    : 'text-[#4B5D54] hover:text-[#16241E]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {poolConfirmedNodes.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#66756D]">
            No confirmed servings match this filter right now.
          </div>
        ) : (
          <>
            {/* Compact Mobile Connected Flow List (< md) */}
            <div className="md:hidden space-y-2">
              <div className="rounded-lg bg-[#0F2D23] text-white px-3 py-2 flex items-center justify-between text-xs">
                <span className="text-[#C7DDD4] font-mono">{additionEquation}</span>
                <span className="font-mono font-bold text-[#F5A623]">{confirmedTotal} total</span>
              </div>
              <div className="divide-y divide-[#EFEAE0] border border-[#EFEAE0] rounded-xl bg-[#FAF8F3]">
                {poolConfirmedNodes.map(({ batch, spoilage }) => (
                  <button
                    key={`m-${batch.id}`}
                    type="button"
                    onClick={() => {
                      openBatchTwin(batch.id);
                      onOpenTwin(batch.id);
                    }}
                    className="w-full p-2.5 flex items-center justify-between gap-2 text-left active:bg-[#EFEAE0]"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#17231D] truncate">
                        {batch.restaurantName}
                      </div>
                      <div className="text-[10px] font-mono text-[#4C5D54] tabular-nums">
                        {batch.id} · {batch.diet.toUpperCase()} · {spoilage.safeTimeLeftMinutes}m left
                      </div>
                    </div>
                    <span className="px-2 py-1 rounded-lg bg-[#154334] text-[#F5C443] font-mono text-xs font-bold shrink-0 tabular-nums">
                      +{batch.confirmedServings}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Desktop Animated SVG Flow Diagram (md+) */}
            <div className="hidden md:block overflow-x-auto">
            <svg
              viewBox={`0 0 820 ${svgH}`}
              className="w-full min-w-[640px] h-auto"
              role="img"
              aria-label={`Area Pool Flow Diagram totalling ${confirmedTotal} confirmed servings`}
            >
              {/* Animated Streaming Flow Edges */}
              {poolConfirmedNodes.map(({ batch, spoilage }, idx) => {
                const ny = 42 + idx * 66;
                const strokeColor =
                  spoilage.status === 'SAFE' ? '#1E5A46' : '#E68A12';
                const strokeW = Math.max(2.5, Math.min(9, batch.confirmedServings / 10));
                const dPath = `M 340 ${ny} C 470 ${ny}, 480 ${poolCenterY}, 590 ${poolCenterY}`;
                return (
                  <g key={`edge-${batch.id}`}>
                    <path
                      d={dPath}
                      fill="none"
                      stroke={strokeColor}
                      strokeOpacity="0.22"
                      strokeWidth={strokeW}
                    />
                    <path
                      d={dPath}
                      fill="none"
                      stroke={strokeColor}
                      strokeOpacity="0.85"
                      strokeWidth={Math.max(2, strokeW * 0.45)}
                      className="animate-flow-stream"
                    />
                    <circle cx="340" cy={ny} r="4.5" fill={strokeColor} />
                    <text
                      x="445"
                      y={(ny + poolCenterY) / 2 - 4}
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="700"
                      fill="#154334"
                    >
                      +{batch.confirmedServings}
                    </text>
                  </g>
                );
              })}

              {/* Restaurant Nodes */}
              {poolConfirmedNodes.map(({ batch, spoilage }, idx) => {
                const ny = 42 + idx * 66;
                return (
                  <g
                    key={`node-${batch.id}`}
                    onClick={() => {
                      openBatchTwin(batch.id);
                      onOpenTwin(batch.id);
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x="10"
                      y={ny - 24}
                      width="330"
                      height="48"
                      rx="10"
                      fill="#FAF8F3"
                      stroke={spoilage.status === 'SAFE' ? '#154334' : '#C9880C'}
                      strokeWidth="1.5"
                    />
                    <text x="24" y={ny - 5} fontSize="13" fontWeight="700" fill="#17231D">
                      {batch.restaurantName}
                    </text>
                    <text x="24" y={ny + 13} fontSize="11" fill="#4C5D54" fontFamily="monospace">
                      {batch.id} · {batch.diet.toUpperCase()} · {spoilage.safeTimeLeftMinutes}m safe left
                    </text>
                    <rect x="274" y={ny - 15} width="54" height="30" rx="6" fill="#154334" />
                    <text
                      x="301"
                      y={ny + 4}
                      fontSize="13"
                      fontWeight="700"
                      fontFamily="monospace"
                      fill="#F5C443"
                      textAnchor="middle"
                    >
                      {batch.confirmedServings}
                    </text>
                  </g>
                );
              })}

              {/* Single Area Pool Hub Node */}
              <g>
                <rect
                  x="590"
                  y={poolCenterY - 62}
                  width="216"
                  height="124"
                  rx="16"
                  fill="#154334"
                />
                <text
                  x="698"
                  y={poolCenterY - 30}
                  fontSize="12"
                  fill="#C7DDD4"
                  textAnchor="middle"
                  fontWeight="600"
                >
                  CONFIRMED AREA POOL
                </text>
                <text
                  x="698"
                  y={poolCenterY + 10}
                  fontSize="38"
                  fill="#F5C443"
                  textAnchor="middle"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {confirmedTotal}
                </text>
                <text
                  x="698"
                  y={poolCenterY + 34}
                  fontSize="12"
                  fill="#FAF8F3"
                  textAnchor="middle"
                >
                  servings ready
                </text>
              </g>
            </svg>
          </div>
          </>
        )}
      </div>

      {/* Detailed Expected vs Confirmed Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 md:gap-5">
        <div className="bg-white border border-[#E5DFD2] rounded-xl p-3.5 md:p-5 space-y-2.5 md:space-y-3">
          <h3 className="font-display text-base font-bold text-[#154334]">
            Confirmed Batches ({poolConfirmedNodes.length})
          </h3>
          <div className="divide-y divide-[#E5DFD2]">
            {poolConfirmedNodes.map(({ batch, spoilage }) => (
              <div key={batch.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-[#66756D] font-mono">
                    {batch.id} · {batch.stage} · {batch.diet}
                  </div>
                  <div className="font-semibold text-sm text-[#17231D] truncate">
                    {batch.restaurantName}
                  </div>
                  <div className="text-xs text-[#4C5D54] truncate">{batch.dishSummary}</div>
                  <div className="mt-1 flex items-center gap-3 text-xs tabular-nums">
                    <StatusIndicator status={spoilage.status} compact />
                    <span className="text-[#4C5D54]">Safe left: {spoilage.safeTimeLeftMinutes}m</span>
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <div className="font-mono text-lg font-bold text-[#154334] tabular-nums">
                    {batch.confirmedServings}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      openBatchTwin(batch.id);
                      onOpenTwin(batch.id);
                    }}
                    className="text-xs font-semibold text-[#154334] hover:underline inline-flex items-center gap-1"
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>3D Twin</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E5DFD2] rounded-xl p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-[#A16A06]">
            Expected Pre-Closing Batches ({activeExpected.length})
          </h3>
          {activeExpected.length === 0 ? (
            <p className="text-sm text-[#66756D] py-4">
              No pending pre-closing estimates in this area.
            </p>
          ) : (
            <div className="divide-y divide-[#E5DFD2]">
              {activeExpected.map(({ batch }) => (
                <div key={batch.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs text-[#66756D] font-mono">
                      {batch.id} · Expected · {batch.diet}
                    </div>
                    <div className="font-semibold text-sm text-[#17231D] truncate">
                      {batch.restaurantName}
                    </div>
                    <div className="text-xs text-[#4C5D54] truncate">{batch.dishSummary}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-lg font-bold text-[#A16A06] tabular-nums">
                      ~{batch.expectedServings}
                    </div>
                    <div className="text-[11px] text-[#66756D] inline-flex items-center gap-0.5">
                      <span>Awaiting Step B</span>
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
