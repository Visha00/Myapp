import { ArrowUpRight, Check, Gem, Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { RING_SIZES, SIGNATURE_RINGS } from '../data/catalogAndGems';
import type { RingConfiguration, SignatureRing, TrackedGemstone } from '../types/jewellery';
import { formatUsd } from '../utils/cryptoLedger';
import { RingBlueprintSVG } from './RingBlueprintSVG';

interface SignatureCollectionsProps {
  trackedGemstones: TrackedGemstone[];
  onCustomizeRing: (config: RingConfiguration) => void;
  onAddToBag: (
    config: RingConfiguration,
    unitPriceUsd: number,
    leadTimeDays: number,
    imageUrl?: string
  ) => void;
  onInspectGemstone: (traceId: string) => void;
}

const CATEGORIES = ['All Settings', 'Solitaire', 'Architectural Bezel', 'Coloured Gemstones'] as const;

export function SignatureCollections({
  trackedGemstones,
  onCustomizeRing,
  onAddToBag,
  onInspectGemstone,
}: SignatureCollectionsProps) {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All Settings');
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [activeRing, setActiveRing] = useState<SignatureRing | null>(null);
  const [modalSize, setModalSize] = useState('US 6');
  const [modalEngraving, setModalEngraving] = useState('');
  const [addedRingId, setAddedRingId] = useState<string | null>(null);

  const filteredRings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SIGNATURE_RINGS.filter((ring) => {
      const matchesCat =
        selectedCategory === 'All Settings' || ring.category === selectedCategory;
      const matchesSearch =
        !q ||
        ring.name.toLowerCase().includes(q) ||
        ring.subtitle.toLowerCase().includes(q) ||
        ring.description.toLowerCase().includes(q) ||
        ring.linkedGemTraceId.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const activeLinkedGem = useMemo(() => {
    if (!activeRing) return undefined;
    return trackedGemstones.find((g) => g.traceId === activeRing.linkedGemTraceId);
  }, [activeRing, trackedGemstones]);

  const handleOpenModal = (ring: SignatureRing) => {
    setActiveRing(ring);
    setModalSize(ring.defaultConfig.ringSize);
    setModalEngraving(ring.defaultConfig.engraving);
  };

  const handleQuickAdd = (ring: SignatureRing) => {
    onAddToBag(
      {
        id: `${ring.id}-${Date.now()}`,
        name: ring.name,
        ...ring.defaultConfig,
      },
      ring.priceUsd,
      ring.leadTimeDays,
      ring.imageUrl
    );
    setAddedRingId(ring.id);
    window.setTimeout(() => setAddedRingId(null), 1600);
  };

  return (
    <section id="collections" className="py-20 border-b border-[#E6E3DC] bg-[#F9F8F6]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#575550] mb-2">
              Curated Atelier Settings
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#141413] text-balance">
              Signature Engagement Commissions
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#575550] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ring, cut, or trace ID"
                aria-label="Search signature engagement rings"
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-white border border-[#E6E3DC] rounded-md text-[#141413] placeholder:text-[#7A766E] focus:outline-none focus:border-[#0F4C3A]"
              />
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Engagement ring setting categories"
          className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F0EC] rounded-lg w-fit mb-10 border border-[#E6E3DC]"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#141413] shadow-xs'
                    : 'text-[#575550] hover:text-[#141413]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* 3-Column Product Grid */}
        {filteredRings.length === 0 ? (
          <div className="py-16 text-center bg-white border border-[#E6E3DC] rounded-lg">
            <p className="text-base text-[#141413] font-medium mb-2">
              No engagement commissions match "{searchQuery}".
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All Settings');
              }}
              className="text-sm text-[#0F4C3A] underline underline-offset-4 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredRings.map((ring) => {
              const showImage = ring.imageUrl && !failedImages[ring.id];
              const isRecentlyAdded = addedRingId === ring.id;

              return (
                <article
                  key={ring.id}
                  className="group bg-white border border-[#E6E3DC] rounded-lg overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => handleOpenModal(ring)}
                    className="block w-full aspect-[4/3] bg-[#F4F2EE] overflow-hidden relative text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F4C3A]"
                  >
                    {showImage ? (
                      <img
                        src={ring.imageUrl}
                        alt={`${ring.name} — ${ring.subtitle}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [ring.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#F7F5F0] p-4">
                        <RingBlueprintSVG config={ring.defaultConfig} viewAngle="top" />
                      </div>
                    )}
                  </button>

                  <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                    <div>
                      <p className="text-xs uppercase tracking-[0.12em] text-[#575550] mb-1.5">
                        {ring.category} · {ring.linkedGemTraceId}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleOpenModal(ring)}
                        className="text-left cursor-pointer group-hover:text-[#0F4C3A] transition-colors"
                      >
                        <h3 className="text-lg font-semibold text-[#141413] leading-snug">
                          {ring.name}
                        </h3>
                      </button>
                      <p className="text-sm text-[#575550] mt-1">{ring.subtitle}</p>
                    </div>

                    <div className="pt-4 border-t border-[#E6E3DC] flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[15px] font-semibold text-[#141413] tabular-nums">
                          {formatUsd(ring.priceUsd)}
                        </span>
                        <span className="block text-xs text-[#575550] tabular-nums">
                          {ring.leadTimeDays} days · Chain Verified
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onCustomizeRing({
                              id: `custom-${ring.id}-${Date.now()}`,
                              name: `${ring.name} Bespoke`,
                              ...ring.defaultConfig,
                            })
                          }
                          title="Customize this setting in Ring Studio"
                          className="p-2 text-[#575550] hover:text-[#141413] border border-[#E6E3DC] hover:border-[#141413] rounded-md transition-colors cursor-pointer"
                          aria-label={`Customize ${ring.name} in studio`}
                        >
                          <SlidersHorizontal className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(ring)}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3B2D] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
                        >
                          {isRecentlyAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Added
                            </>
                          ) : (
                            'Add to Bag'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {activeRing && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-ring-title"
        >
          <div className="bg-white border border-[#E6E3DC] rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2">
            <div className="bg-[#F4F2EE] aspect-[4/3] md:aspect-auto md:h-full relative">
              {activeRing.imageUrl && !failedImages[activeRing.id] ? (
                <img
                  src={activeRing.imageUrl}
                  alt={activeRing.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6">
                  <RingBlueprintSVG config={activeRing.defaultConfig} viewAngle="top" />
                </div>
              )}
            </div>

            <div className="p-7 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#575550] mb-1">
                      {activeRing.category} · {activeRing.leadTimeDays} Days Craftsmanship
                    </p>
                    <h3
                      id="modal-ring-title"
                      className="font-display text-3xl font-semibold text-[#141413]"
                    >
                      {activeRing.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveRing(null)}
                    aria-label="Close ring detail"
                    className="p-2 text-[#575550] hover:text-[#141413] rounded-md hover:bg-[#F2F0EC] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-xl font-semibold text-[#141413] mt-3 tabular-nums">
                  {formatUsd(activeRing.priceUsd)}
                </p>
                <p className="text-sm text-[#575550] leading-relaxed mt-3">
                  {activeRing.description}
                </p>

                {activeLinkedGem && (
                  <div className="mt-5 p-4 bg-[#F9F8F6] border border-[#E6E3DC] rounded-md">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-[#141413] flex items-center gap-1.5">
                        <Gem className="w-3.5 h-3.5 text-[#0F4C3A]" />
                        Tracked Centre Stone
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const traceId = activeLinkedGem.traceId;
                          setActiveRing(null);
                          onInspectGemstone(traceId);
                        }}
                        className="text-xs font-medium text-[#0F4C3A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        Inspect Provenance
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#575550] font-mono tabular-nums">
                      {activeLinkedGem.traceId} · {activeLinkedGem.giaReportId} ·{' '}
                      {activeLinkedGem.originCountry}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 mt-5">
                  <div>
                    <label
                      htmlFor="modal-ring-size"
                      className="block text-xs font-medium text-[#575550] mb-1.5"
                    >
                      Ring Size
                    </label>
                    <select
                      id="modal-ring-size"
                      value={modalSize}
                      onChange={(e) => setModalSize(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E6E3DC] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C3A]"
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
                      htmlFor="modal-ring-engraving"
                      className="block text-xs font-medium text-[#575550] mb-1.5"
                    >
                      Inside-Band Engraving
                    </label>
                    <input
                      id="modal-ring-engraving"
                      type="text"
                      maxLength={24}
                      value={modalEngraving}
                      onChange={(e) => setModalEngraving(e.target.value)}
                      placeholder="Optional initials or date"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E6E3DC] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C3A]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-[#E6E3DC]">
                <button
                  type="button"
                  onClick={() => {
                    onAddToBag(
                      {
                        id: `${activeRing.id}-${Date.now()}`,
                        name: activeRing.name,
                        ...activeRing.defaultConfig,
                        ringSize: modalSize,
                        engraving: modalEngraving,
                      },
                      activeRing.priceUsd,
                      activeRing.leadTimeDays,
                      activeRing.imageUrl
                    );
                    setActiveRing(null);
                  }}
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3B2D] rounded-md transition-colors cursor-pointer"
                >
                  Commission This Ring
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const base = activeRing;
                    setActiveRing(null);
                    onCustomizeRing({
                      id: `custom-${base.id}-${Date.now()}`,
                      name: `${base.name} Bespoke`,
                      ...base.defaultConfig,
                      ringSize: modalSize,
                      engraving: modalEngraving,
                    });
                  }}
                  className="px-4 py-2.5 text-sm font-medium text-[#141413] bg-[#F2F0EC] hover:bg-[#E6E3DC] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  Edit in Ring Studio
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
