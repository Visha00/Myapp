import { CheckCircle2, Clock, Compass, Gem, MapPin, RefreshCw, Search, Shield } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ASSETS } from '../data/catalogAndGems';
import type { TrackedGemstone } from '../types/jewellery';
import { computeSha256Hex, formatUsd, truncateHash } from '../utils/cryptoLedger';

interface GemstoneTrackerProps {
  gemstones: TrackedGemstone[];
  selectedTraceId: string;
  onSelectTraceId: (traceId: string) => void;
  onUpdateGemstone: (updated: TrackedGemstone) => void;
  onUseInStudio: (gem: TrackedGemstone) => void;
}

const STAGE_FILTERS = ['All Stages', 'Vault Ready', 'GIA Certified', 'At Master Cutter', 'In Transit'] as const;

export function GemstoneTracker({
  gemstones,
  selectedTraceId,
  onSelectTraceId,
  onUpdateGemstone,
  onUseInStudio,
}: GemstoneTrackerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<(typeof STAGE_FILTERS)[number]>('All Stages');
  const [vaultImgError, setVaultImgError] = useState(false);
  const [isRefreshingTelemetry, setIsRefreshingTelemetry] = useState(false);

  const filteredGemstones = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return gemstones.filter((gem) => {
      const matchesStage = stageFilter === 'All Stages' || gem.currentStage === stageFilter;
      const matchesQuery =
        !q ||
        gem.traceId.toLowerCase().includes(q) ||
        gem.giaReportId.toLowerCase().includes(q) ||
        gem.name.toLowerCase().includes(q) ||
        gem.originCountry.toLowerCase().includes(q) ||
        gem.cut.toLowerCase().includes(q);
      return matchesStage && matchesQuery;
    });
  }, [gemstones, searchQuery, stageFilter]);

  const activeGem = useMemo(() => {
    return (
      gemstones.find((g) => g.traceId === selectedTraceId) ??
      filteredGemstones[0] ??
      gemstones[0]
    );
  }, [gemstones, selectedTraceId, filteredGemstones]);

  const handleRefreshCustodyTelemetry = async () => {
    if (!activeGem) return;
    setIsRefreshingTelemetry(true);
    const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    const nextCheckpoints = activeGem.checkpoints.map((cp) => ({ ...cp }));
    const pendingIdx = nextCheckpoints.findIndex((cp) => cp.status === 'pending');
    const activeIdx = nextCheckpoints.findIndex((cp) => cp.status === 'active');

    let nextStage = activeGem.currentStage;
    if (activeIdx !== -1) {
      const signedHash = await computeSha256Hex(
        `${activeGem.traceId}|${nextCheckpoints[activeIdx].title}|${nowIso}`
      );
      nextCheckpoints[activeIdx] = {
        ...nextCheckpoints[activeIdx],
        status: 'completed',
        timestamp: nowIso,
        verificationHash: signedHash.slice(0, 42),
      };
      if (pendingIdx !== -1) {
        nextCheckpoints[pendingIdx] = {
          ...nextCheckpoints[pendingIdx],
          status: 'active',
          timestamp: nowIso,
        };
      } else {
        // Add final Vault Arrival checkpoint if all were completed
        const arrivalHash = await computeSha256Hex(
          `${activeGem.traceId}|Geneva Vault Receipt|${nowIso}`
        );
        nextCheckpoints.push({
          id: `cp-${nextCheckpoints.length + 1}`,
          stageNumber: nextCheckpoints.length + 1,
          title: 'Maison Aurelia Geneva Vault Receipt',
          location: 'Maison Aurelia Vault, Geneva',
          coordinates: '46.2044° N, 6.1432° E',
          timestamp: nowIso,
          custodian: 'Maison Aurelia Head Gemologist',
          verificationHash: arrivalHash.slice(0, 42),
          notes: 'Biometric seal verified and cleared for bespoke setting allocation.',
          status: 'completed',
        });
        nextStage = 'Vault Ready';
      }
    } else {
      // Re-verify latest completed checkpoint timestamp
      const lastIdx = nextCheckpoints.length - 1;
      const reverifyHash = await computeSha256Hex(
        `${activeGem.traceId}|CUSTODY-AUDIT|${nowIso}`
      );
      nextCheckpoints[lastIdx] = {
        ...nextCheckpoints[lastIdx],
        notes: `${nextCheckpoints[lastIdx].notes} Custody seal re-audited ${nowIso}.`,
        verificationHash: reverifyHash.slice(0, 42),
      };
    }

    onUpdateGemstone({
      ...activeGem,
      currentStage: nextStage,
      checkpoints: nextCheckpoints,
    });
    window.setTimeout(() => setIsRefreshingTelemetry(false), 350);
  };

  return (
    <section id="tracker" className="py-20 border-b border-[#E6E3DC] bg-[#18181B] text-[#F9F8F6]">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Header Split with Macro Gemstone Provenance Photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#A1A1AA] mb-2">
                Real-Time Supply Chain Ledger
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-white text-balance">
                Mine-to-Finger Gemstone Tracking
              </h2>
              <p className="text-sm text-[#D4D4D8] leading-relaxed mt-4 max-w-xl">
                Every diamond, sapphire, and emerald curated by Maison Aurelia carries a permanent
                micro-laser girdle inscription paired with cryptographic custody checkpoints from
                ethical extraction through Geneva vault allocation.
              </p>
            </div>

            {/* Search + Stage Filter */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Lookup by Trace ID (e.g. AUR-BOT-2026-084), GIA #, or origin"
                  aria-label="Search tracked gemstones"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#27272A] border border-[#3F3F46] rounded-md text-white placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#4ADE80]"
                />
              </div>

              <div
                role="tablist"
                aria-label="Filter gemstones by custody stage"
                className="flex flex-wrap gap-1.5"
              >
                {STAGE_FILTERS.map((stage) => {
                  const active = stageFilter === stage;
                  return (
                    <button
                      key={stage}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => setStageFilter(stage)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#0F4C3A] text-white'
                          : 'bg-[#27272A] text-[#D4D4D8] hover:text-white'
                      }`}
                    >
                      {stage}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-lg overflow-hidden border border-[#3F3F46] min-h-[260px]">
            {!vaultImgError ? (
              <img
                src={ASSETS.gemstoneVault}
                alt="Loose certified faceted diamonds with 10x brass jeweller loupe and kimberlite mineral specimen"
                referrerPolicy="no-referrer"
                onError={() => setVaultImgError(true)}
                className="w-full h-full object-cover lg:h-full"
              />
            ) : (
              <div className="w-full h-full bg-[#27272A] flex flex-col items-center justify-center p-8 text-center">
                <Gem className="w-8 h-8 text-[#D4D4D8] mb-2" />
                <p className="text-sm font-medium text-white">Geneva Gemological Inspection Vault</p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-6">
              <div className="text-xs text-[#E4E4E7] flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums">
                <span>10× Sarine &amp; ASET Optics</span>
                <span aria-hidden="true">·</span>
                <span>Kimberlite &amp; Alluvial Parcels</span>
                <span aria-hidden="true">·</span>
                <span>{gemstones.length} Active Tracked Lots</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Interactive Tracker Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 4 Columns: Selectable Tracked Gemstone Ledger */}
          <div className="lg:col-span-4 space-y-2.5">
            {filteredGemstones.length === 0 ? (
              <div className="p-6 bg-[#27272A] border border-[#3F3F46] rounded-lg text-center">
                <p className="text-sm text-[#E4E4E7]">No gemstone lots match your search.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStageFilter('All Stages');
                  }}
                  className="mt-2 text-xs text-[#6EE7B7] underline cursor-pointer"
                >
                  Show all lots
                </button>
              </div>
            ) : (
              filteredGemstones.map((gem) => {
                const isSelected = activeGem?.traceId === gem.traceId;
                return (
                  <button
                    key={gem.traceId}
                    type="button"
                    onClick={() => onSelectTraceId(gem.traceId)}
                    className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#27272A] border-[#34D399]'
                        : 'bg-[#1F1F23] border-[#3F3F46] hover:border-[#71717A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#A1A1AA] mb-1 tabular-nums">
                      <span>{gem.traceId}</span>
                      <span className={gem.currentStage === 'Vault Ready' ? 'text-[#6EE7B7]' : 'text-[#FCD34D]'}>
                        {gem.currentStage}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-white leading-snug">{gem.name}</p>
                    <p className="text-xs text-[#D4D4D8] mt-1 tabular-nums">
                      {gem.carat.toFixed(2)} ct · {gem.colorGrade} · {gem.originCountry}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          {/* Right 8 Columns: Active Stone Provenance & Custody Timeline */}
          {activeGem && (
            <div className="lg:col-span-8 bg-[#202024] border border-[#3F3F46] rounded-lg p-6 md:p-8 space-y-7">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-[#3F3F46]">
                <div>
                  <p className="text-xs font-mono text-[#A1A1AA] tabular-nums mb-1">
                    {activeGem.traceId} · {activeGem.giaReportId} · Laser: {activeGem.laserInscription}
                  </p>
                  <h3 className="font-display text-2xl md:text-3xl font-semibold text-white">
                    {activeGem.name}
                  </h3>
                  <p className="text-xs text-[#D4D4D8] mt-1.5">
                    {activeGem.originMine}, {activeGem.originCountry} · {activeGem.ethicalStandard}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleRefreshCustodyTelemetry}
                    className="px-3.5 py-2 text-xs font-medium text-[#E4E4E7] bg-[#27272A] hover:bg-[#3F3F46] border border-[#3F3F46] rounded-md transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isRefreshingTelemetry ? 'animate-spin' : ''}`}
                    />
                    {activeGem.currentStage === 'Vault Ready'
                      ? 'Re-Audit Custody Seal'
                      : 'Verify Next Checkpoint'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUseInStudio(activeGem)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0F4C3A] hover:bg-[#14644C] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Set Stone in Ring Studio
                  </button>
                </div>
              </div>

              {/* Tabular Gemological & Yield Telemetry */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3.5 bg-[#18181B] border border-[#3F3F46] rounded-md">
                  <p className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">Polished / Rough</p>
                  <p className="text-sm font-mono font-semibold text-white mt-1 tabular-nums">
                    {activeGem.carat.toFixed(2)} / {activeGem.roughCarat.toFixed(2)} ct
                  </p>
                </div>
                <div className="p-3.5 bg-[#18181B] border border-[#3F3F46] rounded-md">
                  <p className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">Colour &amp; Clarity</p>
                  <p className="text-sm font-semibold text-white mt-1">
                    {activeGem.colorGrade} · {activeGem.clarityGrade}
                  </p>
                </div>
                <div className="p-3.5 bg-[#18181B] border border-[#3F3F46] rounded-md">
                  <p className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">Dimensions</p>
                  <p className="text-sm font-mono text-white mt-1 tabular-nums">
                    {activeGem.dimensionsMm}
                  </p>
                </div>
                <div className="p-3.5 bg-[#18181B] border border-[#3F3F46] rounded-md">
                  <p className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">Valuation &amp; CO₂e</p>
                  <p className="text-sm font-mono font-semibold text-white mt-1 tabular-nums">
                    {formatUsd(activeGem.priceUsd)} · {activeGem.carbonFootprintKg} kg
                  </p>
                </div>
              </div>

              {/* Custody Checkpoint Timeline */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A1A1AA] mb-4">
                  Chronological Chain-of-Custody Checkpoints
                </h4>

                <ol className="space-y-4">
                  {activeGem.checkpoints.map((cp, index) => {
                    const isCompleted = cp.status === 'completed';
                    const isActive = cp.status === 'active';
                    return (
                      <li
                        key={cp.id}
                        className="relative pl-8 pb-4 border-b border-[#2E2E34] last:border-b-0 last:pb-0"
                      >
                        {index < activeGem.checkpoints.length - 1 && (
                          <span
                            aria-hidden="true"
                            className="absolute left-[9px] top-6 bottom-0 w-px bg-[#3F3F46]"
                          />
                        )}
                        <span className="absolute left-0 top-0.5">
                          {isCompleted ? (
                            <CheckCircle2 className="w-5 h-5 text-[#34D399]" />
                          ) : isActive ? (
                            <Clock className="w-5 h-5 text-[#FCD34D]" />
                          ) : (
                            <Shield className="w-5 h-5 text-[#71717A]" />
                          )}
                        </span>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <p className="text-sm font-semibold text-white">
                            0{cp.stageNumber}. {cp.title}
                          </p>
                          <span className="text-xs font-mono text-[#A1A1AA] tabular-nums">
                            {cp.timestamp}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#D4D4D8] mt-1">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#A1A1AA]" />
                            {cp.location}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-[#A1A1AA]">
                            <Compass className="w-3.5 h-3.5" />
                            {cp.coordinates}
                          </span>
                        </div>

                        <p className="text-xs text-[#A1A1AA] mt-1.5 leading-relaxed">{cp.notes}</p>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-[#A1A1AA] tabular-nums">
                          <span>Custodian: {cp.custodian}</span>
                          <span aria-hidden="true">·</span>
                          <span>Sig: {truncateHash(cp.verificationHash, 12, 8)}</span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
