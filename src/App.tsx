import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BlockchainAuthSection } from './components/BlockchainAuthSection';
import { CommissionBagDrawer } from './components/CommissionBagDrawer';
import { FooterNewsletter } from './components/FooterNewsletter';
import { GemstoneTracker } from './components/GemstoneTracker';
import { Header } from './components/Header';
import { RingConfiguratorStudio } from './components/RingConfiguratorStudio';
import { SignatureCollections } from './components/SignatureCollections';
import {
  ASSETS,
  INITIAL_TRACKED_GEMSTONES,
  METAL_OPTIONS,
  SEED_CERTIFICATE_PAYLOADS,
  SETTING_OPTIONS,
} from './data/catalogAndGems';
import type {
  BlockchainCertificateRecord,
  CommissionBagItem,
  ConfirmedCommissionOrder,
  PaymentDetails,
  RingConfiguration,
  TrackedGemstone,
} from './types/jewellery';
import { createCertificateRecord } from './utils/cryptoLedger';

const STORAGE_BAG_KEY = 'maison_aurelia_bag_v1';
const STORAGE_CERTS_KEY = 'maison_aurelia_certs_v1';

export default function App() {
  const [heroImgError, setHeroImgError] = useState(false);

  const [trackedGemstones, setTrackedGemstones] = useState<TrackedGemstone[]>(
    INITIAL_TRACKED_GEMSTONES
  );
  const [selectedTraceId, setSelectedTraceId] = useState<string>(
    INITIAL_TRACKED_GEMSTONES[0].traceId
  );

  const [studioConfig, setStudioConfig] = useState<RingConfiguration>({
    id: 'studio-initial',
    name: 'Aurelia Six-Prong Solitaire',
    metal: 'platinum',
    setting: 'six-prong-solitaire',
    cut: 'round',
    species: 'natural-diamond',
    carat: 1.85,
    bandProfile: 'knife-edge',
    ringSize: 'US 6',
    engraving: 'A · M · 2026',
    linkedGemTraceId: INITIAL_TRACKED_GEMSTONES[0].traceId,
  });

  const [bagItems, setBagItems] = useState<CommissionBagItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_BAG_KEY);
      return raw ? (JSON.parse(raw) as CommissionBagItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isBagOpen, setIsBagOpen] = useState(false);

  const [certificates, setCertificates] = useState<BlockchainCertificateRecord[]>([]);
  const [activeCertificateId, setActiveCertificateId] = useState<string>(
    SEED_CERTIFICATE_PAYLOADS[0].certificateId
  );

  // Hydrate initial Web Crypto SHA-256 certificate records
  useEffect(() => {
    let cancelled = false;
    async function initCertificates() {
      let storedExtra: BlockchainCertificateRecord[] = [];
      try {
        const raw = localStorage.getItem(STORAGE_CERTS_KEY);
        if (raw) {
          storedExtra = JSON.parse(raw) as BlockchainCertificateRecord[];
        }
      } catch {
        storedExtra = [];
      }

      const seeded = await Promise.all(
        SEED_CERTIFICATE_PAYLOADS.map((payload, idx) =>
          createCertificateRecord(payload, 'Verified Authentic', idx * 14)
        )
      );

      if (cancelled) return;
      const seededIds = new Set(seeded.map((s) => s.certificateId));
      const merged = [
        ...seeded,
        ...storedExtra.filter((c) => !seededIds.has(c.certificateId)),
      ];
      setCertificates(merged);
    }
    initCertificates();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BAG_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [bagItems]);

  const persistExtraCertificates = (allCerts: BlockchainCertificateRecord[]) => {
    try {
      const seedIds = new Set(SEED_CERTIFICATE_PAYLOADS.map((s) => s.certificateId));
      const extra = allCerts.filter((c) => !seedIds.has(c.certificateId));
      localStorage.setItem(STORAGE_CERTS_KEY, JSON.stringify(extra));
    } catch {
      // Ignore storage quota errors
    }
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddToBag = (
    config: RingConfiguration,
    unitPriceUsd: number,
    leadTimeDays: number,
    imageUrl?: string
  ) => {
    const linkedGem = trackedGemstones.find((g) => g.traceId === config.linkedGemTraceId);
    const newItem: CommissionBagItem = {
      bagItemId: `bag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      config,
      unitPriceUsd,
      quantity: 1,
      gemTraceId: linkedGem?.traceId ?? 'ATELIER-ALLOCATED',
      giaReportId: linkedGem?.giaReportId ?? 'GIA-PENDING-ASSAY',
      leadTimeDays,
      imageUrl,
    };
    setBagItems((prev) => [...prev, newItem]);
    setIsBagOpen(true);
  };

  const handleCustomizeRing = (config: RingConfiguration) => {
    setStudioConfig(config);
    scrollToSection('studio');
  };

  const handleInspectGemstone = (traceId: string) => {
    setSelectedTraceId(traceId);
    scrollToSection('tracker');
  };

  const handleUseGemInStudio = (gem: TrackedGemstone) => {
    setStudioConfig((prev) => ({
      ...prev,
      name: `Bespoke ${gem.name.split(' ')[0]} Ring`,
      cut: gem.cut,
      species: gem.species,
      carat: gem.carat,
      linkedGemTraceId: gem.traceId,
    }));
    scrollToSection('studio');
  };

  const handleMintCertificate = async (
    config: RingConfiguration,
    linkedGem: TrackedGemstone | undefined,
    recipientInitials: string,
    status: 'Verified Authentic' | 'Provisional Draft' = 'Provisional Draft'
  ) => {
    const metalLabel = METAL_OPTIONS.find((m) => m.id === config.metal)?.label ?? config.metal;
    const settingLabel =
      SETTING_OPTIONS.find((s) => s.id === config.setting)?.label ?? config.setting;
    const certNumber = String(certificates.length + 1).padStart(3, '0');
    const certificateId = `AUR-CERT-2026-${certNumber}`;

    const record = await createCertificateRecord(
      {
        certificateId,
        ringName: config.name.trim() || 'Bespoke Engagement Ring',
        recipientInitials,
        metal: metalLabel,
        setting: settingLabel,
        cut: config.cut,
        carat: config.carat,
        gemTraceId: linkedGem?.traceId ?? 'CUSTOM-ALLOCATION',
        giaReportId: linkedGem?.giaReportId ?? 'GIA-PENDING-INSCRIPTION',
        laserInscription: linkedGem?.laserInscription ?? `AURELIA ${certNumber}`,
        engraving: config.engraving.trim() || 'None',
        issuedAt: new Date().toISOString(),
      },
      status,
      certificates.length * 19
    );

    setCertificates((prev) => {
      const next = [...prev, record];
      persistExtraCertificates(next);
      return next;
    });
    setActiveCertificateId(record.certificateId);
    return record;
  };

  const handleConfirmOrder = async (details: {
    clientName: string;
    clientEmail: string;
    recipientInitials: string;
    deliveryMethod: 'insured-courier' | 'atelier-pickup';
    deliveryAddress: string;
    payment: PaymentDetails;
  }): Promise<ConfirmedCommissionOrder> => {
    const mintedIds: string[] = [];
    const newRecords: BlockchainCertificateRecord[] = [];

    for (let i = 0; i < bagItems.length; i++) {
      const item = bagItems[i];
      const linkedGem = trackedGemstones.find((g) => g.traceId === item.config.linkedGemTraceId);
      const metalLabel =
        METAL_OPTIONS.find((m) => m.id === item.config.metal)?.label ?? item.config.metal;
      const settingLabel =
        SETTING_OPTIONS.find((s) => s.id === item.config.setting)?.label ?? item.config.setting;
      const seq = certificates.length + i + 1;
      const certificateId = `AUR-CERT-2026-${String(seq).padStart(3, '0')}`;

      const record = await createCertificateRecord(
        {
          certificateId,
          ringName: item.config.name,
          recipientInitials: details.recipientInitials,
          metal: metalLabel,
          setting: settingLabel,
          cut: item.config.cut,
          carat: item.config.carat,
          gemTraceId: linkedGem?.traceId ?? item.gemTraceId,
          giaReportId: linkedGem?.giaReportId ?? item.giaReportId,
          laserInscription: linkedGem?.laserInscription ?? `AURELIA-${seq}`,
          engraving: item.config.engraving.trim() || 'None',
          issuedAt: new Date().toISOString(),
        },
        'Verified Authentic',
        seq * 17
      );

      mintedIds.push(certificateId);
      newRecords.push(record);
    }

    const totalUsd = bagItems.reduce((sum, it) => sum + it.unitPriceUsd * it.quantity, 0);
    setCertificates((prev) => {
      const next = [...prev, ...newRecords];
      persistExtraCertificates(next);
      return next;
    });
    if (mintedIds[0]) {
      setActiveCertificateId(mintedIds[0]);
    }
    setBagItems([]);

    return {
      orderNumber: `Commission #AUR-${1040 + certificates.length + 1}`,
      clientName: details.clientName,
      clientEmail: details.clientEmail,
      deliveryMethod: details.deliveryMethod,
      deliveryAddress: details.deliveryAddress,
      totalUsd,
      createdAt: new Date().toISOString(),
      mintedCertificateIds: mintedIds,
      payment: details.payment,
    };
  };

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#141413]">
      <Header bagCount={totalBagCount} onOpenBag={() => setIsBagOpen(true)} />

      <main className="flex-1">
        {/* Section 1: Editorial Split-Screen Storefront Hero */}
        <section className="border-b border-[#E6E3DC] bg-[#F9F8F6]">
          <div className="max-w-[1200px] mx-auto px-6 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <p className="text-xs uppercase tracking-[0.18em] text-[#575550]">
                  Geneva &amp; Antwerp Atelier · Ethical Provenance
                </p>

                <h1 className="font-display text-[clamp(2.4rem,4vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#141413] text-balance">
                  Bespoke Engagement Rings with Verified Stone Provenance
                </h1>

                <p className="text-base text-[#575550] leading-relaxed max-w-xl">
                  Design your personalised engagement ring around certified diamonds and unheated
                  sapphires. Track every gemstone from ethical recovery to our goldsmith bench, and
                  secure lifelong ownership on an immutable SHA-256 blockchain ledger.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => scrollToSection('studio')}
                    className="px-6 py-3 text-sm font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3B2D] rounded-md transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    Open Ring Studio
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('authentication')}
                    className="px-5 py-3 text-sm font-medium text-[#141413] bg-white border border-[#E6E3DC] hover:border-[#141413] rounded-md transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#0F4C3A]" />
                    Verify Certificate
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col">
                <div className="flex-1 rounded-lg overflow-hidden border border-[#E6E3DC] bg-[#EFECE6] min-h-[320px]">
                  {!heroImgError ? (
                    <img
                      src={ASSETS.heroSolitaire}
                      alt="Platinum solitaire diamond engagement ring beside an uncut natural diamond crystal on travertine stone"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full object-cover lg:h-full"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-10 text-center text-[#575550]">
                      Maison Aurelia Solitaire Collection
                    </div>
                  )}
                </div>
                <div className="pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#575550]">
                  <span>Pt950 Platinum · 1.85 ct Jwaneng Rough-to-Brilliant</span>
                  <span className="font-mono tabular-nums">AUR-BOT-2026-084 · Block #19,408,211</span>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Atelier & Provenance Proof Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-12 pt-8 border-t border-[#E6E3DC]">
              <div>
                <p className="font-display text-2xl font-semibold text-[#141413] tabular-nums">
                  100%
                </p>
                <p className="text-xs text-[#575550] mt-1">
                  Mine-to-finger custody checkpoints recorded
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#141413] tabular-nums">
                  SHA-256
                </p>
                <p className="text-xs text-[#575550] mt-1">
                  Cryptographic ring &amp; engraving authentication
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#141413] tabular-nums">
                  14–21 Days
                </p>
                <p className="text-xs text-[#575550] mt-1">
                  Hand-forged goldsmith casting &amp; setting
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#141413] tabular-nums">
                  GIA / SSEF
                </p>
                <p className="text-xs text-[#575550] mt-1">
                  Micro-laser girdle inscriptions on every stone
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Curated Signature Engagement Rings */}
        <SignatureCollections
          trackedGemstones={trackedGemstones}
          onCustomizeRing={handleCustomizeRing}
          onAddToBag={handleAddToBag}
          onInspectGemstone={handleInspectGemstone}
        />

        {/* Section 3: Interactive Custom Ring Configurator Studio */}
        <RingConfiguratorStudio
          config={studioConfig}
          onChangeConfig={setStudioConfig}
          trackedGemstones={trackedGemstones}
          onAddToBag={(cfg, price, days) => handleAddToBag(cfg, price, days)}
          onMintDesignCertificate={async (cfg, gem, initials) => {
            await handleMintCertificate(cfg, gem, initials, 'Provisional Draft');
          }}
          onInspectGemstone={handleInspectGemstone}
        />

        {/* Section 4: Real-Time Gemstone Provenance Tracker */}
        <GemstoneTracker
          gemstones={trackedGemstones}
          selectedTraceId={selectedTraceId}
          onSelectTraceId={setSelectedTraceId}
          onUpdateGemstone={(updated) =>
            setTrackedGemstones((prev) =>
              prev.map((g) => (g.traceId === updated.traceId ? updated : g))
            )
          }
          onUseInStudio={handleUseGemInStudio}
        />

        {/* Section 5: Craftsmanship & Blockchain Authentication Console */}
        <BlockchainAuthSection
          certificates={certificates}
          activeCertificateId={activeCertificateId}
          onSelectCertificateId={setActiveCertificateId}
        />
      </main>

      {/* Quiet Editorial Footer with Private Ledger Alerts */}
      <footer className="bg-[#F9F8F6] py-14 border-t border-[#E6E3DC] no-print">
        <div className="max-w-[1200px] mx-auto px-6">
          <FooterNewsletter />

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="font-display text-xl font-semibold text-[#141413]">Maison Aurelia</p>
              <p className="text-xs text-[#575550] mt-1">
                Rue du Rhône 42, Geneva · Hoveniersstraat 30, Antwerp
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#575550]">
              <a href="#collections" className="hover:text-[#141413]">
                Signature Rings
              </a>
              <a href="#studio" className="hover:text-[#141413]">
                Ring Studio
              </a>
              <a href="#tracker" className="hover:text-[#141413]">
                Gemstone Provenance
              </a>
              <a href="#authentication" className="hover:text-[#141413]">
                Ledger Verification
              </a>
            </div>

            <p className="text-xs text-[#7A766E]">
              © {new Date().getFullYear()} Maison Aurelia Haute Joaillerie
            </p>
          </div>
        </div>
      </footer>

      <CommissionBagDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        items={bagItems}
        onUpdateQuantity={(bagItemId, delta) =>
          setBagItems((prev) =>
            prev
              .map((item) =>
                item.bagItemId === bagItemId
                  ? { ...item, quantity: item.quantity + delta }
                  : item
              )
              .filter((item) => item.quantity > 0)
          )
        }
        onRemoveItem={(bagItemId) =>
          setBagItems((prev) => prev.filter((item) => item.bagItemId !== bagItemId))
        }
        onConfirmOrder={handleConfirmOrder}
        onInspectCertificate={(certId) => {
          setActiveCertificateId(certId);
          scrollToSection('authentication');
        }}
      />
    </div>
  );
}
