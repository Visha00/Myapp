import { ArrowUpRight, Check, RotateCcw, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  BAND_OPTIONS,
  CUT_OPTIONS,
  METAL_OPTIONS,
  RING_SIZES,
  SETTING_OPTIONS,
  SPECIES_OPTIONS,
} from '../data/catalogAndGems';
import type { RingConfiguration, TrackedGemstone } from '../types/jewellery';
import { computeLiveConfigHash, formatUsd, truncateHash } from '../utils/cryptoLedger';
import { RingBlueprintSVG, type StudioViewAngle } from './RingBlueprintSVG';

interface RingConfiguratorStudioProps {
  config: RingConfiguration;
  onChangeConfig: (next: RingConfiguration) => void;
  trackedGemstones: TrackedGemstone[];
  onAddToBag: (
    config: RingConfiguration,
    unitPriceUsd: number,
    leadTimeDays: number
  ) => void;
  onMintDesignCertificate: (
    config: RingConfiguration,
    linkedGem: TrackedGemstone | undefined,
    recipientInitials: string
  ) => Promise<void>;
  onInspectGemstone: (traceId: string) => void;
}

export function RingConfiguratorStudio({
  config,
  onChangeConfig,
  trackedGemstones,
  onAddToBag,
  onMintDesignCertificate,
  onInspectGemstone,
}: RingConfiguratorStudioProps) {
  const [viewAngle, setViewAngle] = useState<StudioViewAngle>('top');
  const [liveHash, setLiveHash] = useState<string>('Computing SHA-256...');
  const [recipientInitials, setRecipientInitials] = useState<string>('A. & M.');
  const [mintSuccessMessage, setMintSuccessMessage] = useState<string | null>(null);
  const [bagAddedToast, setBagAddedToast] = useState(false);

  const linkedGem = useMemo(
    () => trackedGemstones.find((g) => g.traceId === config.linkedGemTraceId),
    [trackedGemstones, config.linkedGemTraceId]
  );

  const pricing = useMemo(() => {
    const metalSpec = METAL_OPTIONS.find((m) => m.id === config.metal) ?? METAL_OPTIONS[0];
    const settingSpec = SETTING_OPTIONS.find((s) => s.id === config.setting) ?? SETTING_OPTIONS[0];
    const bandSpec = BAND_OPTIONS.find((b) => b.id === config.bandProfile) ?? BAND_OPTIONS[0];
    const speciesSpec = SPECIES_OPTIONS.find((sp) => sp.id === config.species) ?? SPECIES_OPTIONS[0];

    const mountUsd = metalSpec.priceDelta + settingSpec.priceDelta + bandSpec.priceDelta;
    const stoneUsd = linkedGem
      ? linkedGem.priceUsd
      : Math.round(config.carat * config.carat * 0.45 * speciesSpec.basePerCaratUsd + config.carat * speciesSpec.basePerCaratUsd * 0.55);
    const totalUsd = mountUsd + stoneUsd;
    const leadTimeDays = settingSpec.leadDays + (config.engraving.trim() ? 1 : 0);

    return {
      mountUsd,
      stoneUsd,
      totalUsd,
      leadTimeDays,
      metalLabel: metalSpec.label,
      settingLabel: settingSpec.label,
      bandLabel: bandSpec.label,
      speciesLabel: speciesSpec.label,
    };
  }, [config, linkedGem]);

  useEffect(() => {
    let cancelled = false;
    computeLiveConfigHash(config, linkedGem).then((hash) => {
      if (!cancelled) setLiveHash(hash);
    });
    return () => {
      cancelled = true;
    };
  }, [config, linkedGem]);

  const handleSelectTrackedGem = (traceId: string) => {
    if (!traceId) {
      onChangeConfig({ ...config, linkedGemTraceId: undefined });
      return;
    }
    const found = trackedGemstones.find((g) => g.traceId === traceId);
    if (!found) return;
    onChangeConfig({
      ...config,
      linkedGemTraceId: found.traceId,
      cut: found.cut,
      species: found.species,
      carat: found.carat,
    });
  };

  const handleReset = () => {
    onChangeConfig({
      id: `custom-reset-${Date.now()}`,
      name: 'Bespoke Atelier Ring',
      metal: 'platinum',
      setting: 'six-prong-solitaire',
      cut: 'round',
      species: 'natural-diamond',
      carat: 1.85,
      bandProfile: 'knife-edge',
      ringSize: 'US 6',
      engraving: 'A · M · 2026',
      linkedGemTraceId: trackedGemstones[0]?.traceId,
    });
  };

  const handleMintCertificate = async () => {
    await onMintDesignCertificate(config, linkedGem, recipientInitials.trim() || 'BESPOKE');
    setMintSuccessMessage('Design fingerprint anchored to Blockchain Registry below.');
    window.setTimeout(() => setMintSuccessMessage(null), 4000);
  };

  return (
    <section id="studio" className="py-20 border-b border-[#E6E3DC] bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#575550] mb-2">
              Interactive CAD Workbench
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#141413] text-balance">
              Custom Engagement Ring Studio
            </h2>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#575550] hover:text-[#141413] px-3 py-2 border border-[#E6E3DC] rounded-md self-start md:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Benchmark Solitaire
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Columns: Precision CAD Viewport & Live Spec Ledger */}
          <div className="lg:col-span-7 space-y-5 lg:sticky lg:top-24">
            <div className="border border-[#E6E3DC] rounded-lg overflow-hidden bg-[#F7F5F0]">
              <div className="px-5 py-3 bg-[#F2F0EC] border-b border-[#E6E3DC] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-0.5 bg-[#E6E3DC]/70 rounded-md">
                  {(
                    [
                      { id: 'top', label: 'Top Crown' },
                      { id: 'profile', label: 'Side Gallery' },
                      { id: 'scale', label: 'On-Hand Scale' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setViewAngle(tab.id)}
                      className={`px-3 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        viewAngle === tab.id
                          ? 'bg-white text-[#141413] shadow-xs'
                          : 'text-[#575550] hover:text-[#141413]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <span className="text-xs font-mono text-[#575550] tabular-nums">
                  {config.carat.toFixed(2)} ct · {config.ringSize}
                </span>
              </div>

              <div className="aspect-[440/310] w-full">
                <RingBlueprintSVG config={config} viewAngle={viewAngle} />
              </div>

              <div className="px-5 py-3.5 bg-white border-t border-[#E6E3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-[#575550]">
                  <span className="text-[#141413] font-medium">Live Design SHA-256: </span>
                  <span className="font-mono tabular-nums">{truncateHash(liveHash, 14, 10)}</span>
                </div>
                {linkedGem ? (
                  <button
                    type="button"
                    onClick={() => onInspectGemstone(linkedGem.traceId)}
                    className="text-xs font-medium text-[#0F4C3A] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Stone {linkedGem.traceId} · {linkedGem.giaReportId}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="text-xs text-[#575550]">
                    Bespoke Stone Allocation upon Order
                  </span>
                )}
              </div>
            </div>

            {/* Technical Specification Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-[#F9F8F6] border border-[#E6E3DC] rounded-lg">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#575550]">Alloy</p>
                <p className="text-sm font-semibold text-[#141413] mt-0.5">{pricing.metalLabel}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#575550]">Architecture</p>
                <p className="text-sm font-semibold text-[#141413] mt-0.5">{pricing.settingLabel}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#575550]">Band</p>
                <p className="text-sm font-semibold text-[#141413] mt-0.5">{pricing.bandLabel}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#575550]">Centre Stone</p>
                <p className="text-sm font-semibold text-[#141413] mt-0.5 tabular-nums">
                  {config.carat.toFixed(2)} ct {pricing.speciesLabel.split(' ')[0]}
                </p>
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Configuration Controls */}
          <div className="lg:col-span-5 space-y-6 bg-[#F9F8F6] border border-[#E6E3DC] rounded-lg p-6">
            <div>
              <label
                htmlFor="studio-ring-title"
                className="block text-xs font-semibold uppercase tracking-wider text-[#575550] mb-2"
              >
                01. Commission Title &amp; Metal Alloy
              </label>
              <input
                id="studio-ring-title"
                type="text"
                value={config.name}
                onChange={(e) => onChangeConfig({ ...config, name: e.target.value })}
                placeholder="e.g., Aurelia Bespoke Solitaire"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E6E3DC] rounded-md text-[#141413] mb-3 focus:outline-none focus:border-[#0F4C3A]"
              />
              <div className="grid grid-cols-2 gap-2.5">
                {METAL_OPTIONS.map((metal) => {
                  const active = config.metal === metal.id;
                  return (
                    <button
                      key={metal.id}
                      type="button"
                      onClick={() => onChangeConfig({ ...config, metal: metal.id })}
                      className={`px-3 py-2.5 text-left border rounded-md transition-colors flex items-center gap-2.5 cursor-pointer ${
                        active
                          ? 'bg-white border-[#0F4C3A] text-[#141413]'
                          : 'bg-white/60 border-[#E6E3DC] text-[#575550] hover:border-[#141413]/40'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: metal.swatchHex }}
                      />
                      <span className="text-xs font-medium truncate">{metal.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 02. Setting Architecture */}
            <div className="pt-4 border-t border-[#E6E3DC]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#575550] mb-2.5">
                02. Setting Architecture
              </p>
              <div className="space-y-2">
                {SETTING_OPTIONS.map((setting) => {
                  const active = config.setting === setting.id;
                  return (
                    <button
                      key={setting.id}
                      type="button"
                      onClick={() => onChangeConfig({ ...config, setting: setting.id })}
                      className={`w-full px-3.5 py-2.5 text-left border rounded-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-white border-[#0F4C3A]'
                          : 'bg-white/60 border-[#E6E3DC] hover:border-[#141413]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#141413]">
                          {setting.label}
                        </span>
                        <span className="text-xs font-mono text-[#575550] tabular-nums">
                          +{formatUsd(setting.priceDelta)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#575550] mt-0.5">{setting.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 03. Tracked Gemstone Pairing or Custom Stone Spec */}
            <div className="pt-4 border-t border-[#E6E3DC] space-y-3.5">
              <div>
                <label
                  htmlFor="studio-tracked-stone"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#575550] mb-2"
                >
                  03. Pair Certified Vault Stone (Optional)
                </label>
                <select
                  id="studio-tracked-stone"
                  value={config.linkedGemTraceId ?? ''}
                  onChange={(e) => handleSelectTrackedGem(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#E6E3DC] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C3A]"
                >
                  <option value="">Custom Stone Specification (Atelier Sourced)</option>
                  {trackedGemstones.map((gem) => (
                    <option key={gem.traceId} value={gem.traceId}>
                      {gem.traceId} — {gem.carat.toFixed(2)} ct {gem.cut} ({gem.originCountry}) ·{' '}
                      {formatUsd(gem.priceUsd)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="text-xs font-medium text-[#575550] mb-1.5">Gemstone Cut</p>
                <div className="grid grid-cols-3 gap-2">
                  {CUT_OPTIONS.map((cut) => {
                    const active = config.cut === cut.id;
                    return (
                      <button
                        key={cut.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig({
                            ...config,
                            cut: cut.id,
                            linkedGemTraceId: undefined,
                          })
                        }
                        className={`px-2.5 py-2 text-xs font-medium border rounded-md transition-colors cursor-pointer truncate ${
                          active
                            ? 'bg-[#0F4C3A] text-white border-[#0F4C3A]'
                            : 'bg-white text-[#141413] border-[#E6E3DC] hover:border-[#141413]/40'
                        }`}
                      >
                        {cut.label.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#575550] mb-1.5">Gemstone Species</p>
                <div className="grid grid-cols-2 gap-2">
                  {SPECIES_OPTIONS.map((sp) => {
                    const active = config.species === sp.id;
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig({
                            ...config,
                            species: sp.id,
                            linkedGemTraceId: undefined,
                          })
                        }
                        className={`px-3 py-2 text-xs font-medium border rounded-md text-left transition-colors cursor-pointer truncate ${
                          active
                            ? 'bg-[#0F4C3A] text-white border-[#0F4C3A]'
                            : 'bg-white text-[#141413] border-[#E6E3DC] hover:border-[#141413]/40'
                        }`}
                      >
                        {sp.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="studio-carat-range" className="font-medium text-[#575550]">
                    Carat Weight
                  </label>
                  <span className="font-mono font-semibold text-[#141413] tabular-nums">
                    {config.carat.toFixed(2)} ct
                  </span>
                </div>
                <input
                  id="studio-carat-range"
                  type="range"
                  min={0.8}
                  max={3.5}
                  step={0.05}
                  value={config.carat}
                  onChange={(e) =>
                    onChangeConfig({
                      ...config,
                      carat: parseFloat(e.target.value),
                      linkedGemTraceId: undefined,
                    })
                  }
                  className="w-full accent-[#0F4C3A] cursor-pointer"
                />
              </div>
            </div>

            {/* 04. Band, Size & Personalization */}
            <div className="pt-4 border-t border-[#E6E3DC] space-y-3.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#575550]">
                04. Band, Sizing &amp; Laser Engraving
              </p>

              <div className="grid grid-cols-2 gap-2">
                {BAND_OPTIONS.map((band) => {
                  const active = config.bandProfile === band.id;
                  return (
                    <button
                      key={band.id}
                      type="button"
                      onClick={() => onChangeConfig({ ...config, bandProfile: band.id })}
                      className={`px-3 py-2 text-left border rounded-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-white border-[#0F4C3A] text-[#141413]'
                          : 'bg-white/60 border-[#E6E3DC] text-[#575550]'
                      }`}
                    >
                      <span className="block text-xs font-medium text-[#141413] truncate">
                        {band.label}
                      </span>
                      <span className="text-[11px] font-mono text-[#575550]">{band.widthMm}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="studio-ring-size"
                    className="block text-xs font-medium text-[#575550] mb-1"
                  >
                    Ring Size
                  </label>
                  <select
                    id="studio-ring-size"
                    value={config.ringSize}
                    onChange={(e) => onChangeConfig({ ...config, ringSize: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E6E3DC] rounded-md text-[#141413]"
                  >
                    {RING_SIZES.map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="studio-initials"
                    className="block text-xs font-medium text-[#575550] mb-1"
                  >
                    Holder Initials (Ledger)
                  </label>
                  <input
                    id="studio-initials"
                    type="text"
                    maxLength={14}
                    value={recipientInitials}
                    onChange={(e) => setRecipientInitials(e.target.value)}
                    placeholder="E.g. A. & M."
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E6E3DC] rounded-md text-[#141413]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="studio-engraving"
                  className="block text-xs font-medium text-[#575550] mb-1"
                >
                  Inside-Band Micro-Engraving (max 24 chars)
                </label>
                <input
                  id="studio-engraving"
                  type="text"
                  maxLength={24}
                  value={config.engraving}
                  onChange={(e) => onChangeConfig({ ...config, engraving: e.target.value })}
                  placeholder="Optional inscription..."
                  className="w-full px-3 py-2 text-xs bg-white border border-[#E6E3DC] rounded-md text-[#141413]"
                />
              </div>
            </div>

            {/* Valuation & Commission Actions */}
            <div className="pt-4 border-t border-[#E6E3DC] space-y-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#575550]">
                  <span>Hand-Forged Mount &amp; Setting</span>
                  <span className="font-mono tabular-nums">{formatUsd(pricing.mountUsd)}</span>
                </div>
                <div className="flex justify-between text-[#575550]">
                  <span>
                    {linkedGem ? `Vault Stone (${linkedGem.traceId})` : 'Certified Centre Stone'}
                  </span>
                  <span className="font-mono tabular-nums">{formatUsd(pricing.stoneUsd)}</span>
                </div>
                <div className="flex justify-between text-base font-semibold text-[#141413] pt-2 border-t border-[#E6E3DC]">
                  <span>Total Bespoke Commission</span>
                  <span className="font-mono tabular-nums">{formatUsd(pricing.totalUsd)}</span>
                </div>
                <p className="text-[11px] text-[#575550] tabular-nums">
                  Estimated crafting lead time: {pricing.leadTimeDays} days · Includes SHA-256 Ledger Certificate
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onAddToBag(
                      { ...config, id: `custom-${Date.now()}` },
                      pricing.totalUsd,
                      pricing.leadTimeDays
                    );
                    setBagAddedToast(true);
                    window.setTimeout(() => setBagAddedToast(false), 2000);
                  }}
                  className="w-full px-4 py-3 text-sm font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3B2D] rounded-md transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  {bagAddedToast ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added to Commission Bag
                    </>
                  ) : (
                    'Add Custom Ring to Bag'
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleMintCertificate}
                  className="w-full px-4 py-2.5 text-xs font-semibold text-[#141413] bg-white border border-[#E6E3DC] hover:border-[#141413] rounded-md transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-[#0F4C3A]" />
                  Mint Provisional Design Hash on Ledger
                </button>

                {mintSuccessMessage && (
                  <p className="text-xs text-[#0F4C3A] font-medium text-center">
                    {mintSuccessMessage}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
