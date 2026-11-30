import { AlertTriangle, CheckCircle2, FileCheck2, Lock, Printer, Search, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ASSETS } from '../data/catalogAndGems';
import type { BlockchainCertificateRecord } from '../types/jewellery';
import { truncateHash, verifyCertificateIntegrity } from '../utils/cryptoLedger';

interface BlockchainAuthSectionProps {
  certificates: BlockchainCertificateRecord[];
  activeCertificateId: string;
  onSelectCertificateId: (id: string) => void;
}

export function BlockchainAuthSection({
  certificates,
  activeCertificateId,
  onSelectCertificateId,
}: BlockchainAuthSectionProps) {
  const [lookupInput, setLookupInput] = useState(activeCertificateId);
  const [verificationState, setVerificationState] = useState<{
    checked: boolean;
    valid: boolean;
    recomputedHash: string;
    message: string;
  }>({
    checked: false,
    valid: true,
    recomputedHash: '',
    message: '',
  });
  const [benchImgError, setBenchImgError] = useState(false);
  const [showDossierModal, setShowDossierModal] = useState(false);
  const [tamperSimulationActive, setTamperSimulationActive] = useState(false);

  const selectedRecord =
    certificates.find(
      (c) =>
        c.certificateId.toLowerCase() === activeCertificateId.toLowerCase() ||
        c.sha256Hash.toLowerCase() === activeCertificateId.toLowerCase()
    ) ?? certificates[0];

  useEffect(() => {
    setLookupInput(activeCertificateId);
    setTamperSimulationActive(false);
  }, [activeCertificateId]);

  useEffect(() => {
    if (!selectedRecord) return;
    let cancelled = false;
    const recordToVerify = tamperSimulationActive
      ? {
          ...selectedRecord,
          payload: {
            ...selectedRecord.payload,
            carat: selectedRecord.payload.carat + 0.5,
          },
        }
      : selectedRecord;

    verifyCertificateIntegrity(recordToVerify).then((res) => {
      if (cancelled) return;
      setVerificationState({
        checked: true,
        valid: res.valid,
        recomputedHash: res.recomputedHash,
        message: res.valid
          ? 'SHA-256 payload digest matches immutable ledger anchor.'
          : 'Digest mismatch detected: certificate metadata altered from on-chain record.',
      });
    });

    return () => {
      cancelled = true;
    };
  }, [selectedRecord, tamperSimulationActive]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = lookupInput.trim();
    if (!trimmed) return;
    const match = certificates.find(
      (c) =>
        c.certificateId.toLowerCase() === trimmed.toLowerCase() ||
        c.sha256Hash.toLowerCase() === trimmed.toLowerCase() ||
        c.payload.gemTraceId.toLowerCase() === trimmed.toLowerCase() ||
        c.payload.giaReportId.toLowerCase() === trimmed.toLowerCase()
    );
    if (match) {
      setTamperSimulationActive(false);
      onSelectCertificateId(match.certificateId);
    } else {
      setVerificationState({
        checked: true,
        valid: false,
        recomputedHash: 'NO-LEDGER-ENTRY',
        message: `No certificate or transaction hash matching "${trimmed}" exists on the Aurelia Registry.`,
      });
    }
  };

  return (
    <section id="authentication" className="py-20 bg-[#F9F8F6] border-b border-[#E6E3DC]">
      <div className="max-w-[1200px] mx-auto px-6 space-y-16">
        {/* Part 1: Craftsmanship & Micro-Laser Hallmarking Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 rounded-lg overflow-hidden border border-[#E6E3DC] bg-[#EFECE6] min-h-[300px]">
            {!benchImgError ? (
              <img
                src={ASSETS.atelierBench}
                alt="Master goldsmith workbench with calipers, wax ring carving model, and gold wire"
                referrerPolicy="no-referrer"
                onError={() => setBenchImgError(true)}
                className="w-full h-full object-cover lg:h-full"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-10 text-center text-[#575550]">
                Maison Aurelia Geneva Goldsmith Bench
              </div>
            )}
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-5 lg:pl-4">
            <p className="text-xs uppercase tracking-[0.16em] text-[#575550]">
              Atelier Craft &amp; Cryptographic Proof
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#141413] text-balance">
              Master Goldsmithing Meets Immutable Blockchain Authentication
            </h2>
            <p className="text-sm text-[#575550] leading-relaxed">
              Before a bespoke engagement ring leaves our Geneva bench, the inside shank receives a
              microscopic laser hallmark alongside the centre gemstone&apos;s GIA inscription. We
              compute a canonical SHA-256 fingerprint of the ring&apos;s metallurgy, carat weight,
              stone trace ID, and recipient inscription, anchoring it permanently to our verification
              ledger.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#E6E3DC]">
              <div>
                <p className="text-lg font-semibold text-[#141413] font-mono tabular-nums">
                  256-bit
                </p>
                <p className="text-xs text-[#575550]">Web Crypto SHA-256 Registry Verification</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-[#141413] font-mono tabular-nums">
                  10 µm
                </p>
                <p className="text-xs text-[#575550]">Cold-Laser Shank &amp; Girdle Hallmarking</p>
              </div>
            </div>
          </div>
        </div>

        {/* Part 2: Interactive Blockchain Authentication Console */}
        <div className="bg-white border border-[#E6E3DC] rounded-lg p-6 md:p-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E6E3DC]">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-[#575550] mb-1">
                Public Verification Console
              </p>
              <h3 className="font-display text-2xl md:text-3xl font-semibold text-[#141413]">
                Authenticate Engagement Ring Certificate
              </h3>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto"
            >
              <div className="relative flex-1 sm:w-80">
                <Search className="w-4 h-4 text-[#575550] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="Enter Certificate ID, GIA #, or SHA-256 hash"
                  aria-label="Certificate ID or SHA-256 hash"
                  className="w-full pl-9 pr-3 py-2 text-xs font-mono bg-[#F9F8F6] border border-[#E6E3DC] rounded-md text-[#141413] focus:outline-none focus:border-[#0F4C3A]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3B2D] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Verify Hash
              </button>
            </form>
          </div>

          {/* Ledger Quick Selectors */}
          <div className="py-4 border-b border-[#E6E3DC] flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#575550] mr-1">Registered Certificates:</span>
            {certificates.map((cert) => {
              const active = selectedRecord?.certificateId === cert.certificateId;
              return (
                <button
                  key={cert.certificateId}
                  type="button"
                  onClick={() => {
                    setTamperSimulationActive(false);
                    onSelectCertificateId(cert.certificateId);
                  }}
                  className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-[#141413] text-white border-[#141413]'
                      : 'bg-[#F9F8F6] text-[#575550] border-[#E6E3DC] hover:text-[#141413]'
                  }`}
                >
                  {cert.certificateId}
                </button>
              );
            })}
          </div>

          {/* Verification Result & Certificate Breakdown */}
          {selectedRecord && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
              <div className="lg:col-span-7 space-y-5">
                {/* Explicit Icon + Text Cryptographic Integrity Status (never color alone) */}
                <div
                  className={`p-4 rounded-md border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    verificationState.valid
                      ? 'bg-[#F2F7F4] border-[#0F4C3A]/30 text-[#0F4C3A]'
                      : 'bg-[#FEF2F2] border-[#B91C1C]/30 text-[#991B1B]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {verificationState.valid ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="text-sm font-semibold">
                        {verificationState.valid
                          ? `${selectedRecord.status} · Cryptographic Match`
                          : 'Verification Failed · Integrity Alert'}
                      </p>
                      <p className="text-xs mt-0.5 opacity-90">{verificationState.message}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setTamperSimulationActive((prev) => !prev)}
                    className="px-3 py-1.5 text-[11px] font-medium bg-white/80 hover:bg-white border border-current/25 rounded-md cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                  >
                    {tamperSimulationActive ? 'Restore Original Record' : 'Test Tamper Detection'}
                  </button>
                </div>

                {/* Payload Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <p className="text-[#575550]">Commission Piece</p>
                    <p className="font-semibold text-[#141413] mt-0.5">
                      {selectedRecord.payload.ringName}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#575550]">Registered Holders</p>
                    <p className="font-semibold text-[#141413] mt-0.5">
                      {selectedRecord.payload.recipientInitials}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#575550]">Alloy &amp; Setting</p>
                    <p className="font-semibold text-[#141413] mt-0.5">
                      {selectedRecord.payload.metal} · {selectedRecord.payload.setting}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#575550]">Centre Stone</p>
                    <p className="font-semibold text-[#141413] mt-0.5 tabular-nums">
                      {(tamperSimulationActive
                        ? selectedRecord.payload.carat + 0.5
                        : selectedRecord.payload.carat
                      ).toFixed(2)}{' '}
                      ct {selectedRecord.payload.cut}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#575550]">Stone Trace &amp; GIA</p>
                    <p className="font-mono text-[#141413] mt-0.5 tabular-nums">
                      {selectedRecord.payload.gemTraceId}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#575550]">Shank Engraving</p>
                    <p className="font-mono text-[#141413] mt-0.5">
                      {selectedRecord.payload.engraving || 'None'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right 5 Columns: On-Chain Digest & Printable Dossier */}
              <div className="lg:col-span-5 bg-[#F9F8F6] border border-[#E6E3DC] rounded-lg p-5 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#141413] inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#0F4C3A]" />
                    On-Chain Anchor Proof
                  </span>
                  <span className="font-mono text-[#575550] tabular-nums">
                    Block #{selectedRecord.blockNumber.toLocaleString('en-US')}
                  </span>
                </div>

                <div className="space-y-2.5 text-[11px] font-mono">
                  <div>
                    <p className="text-[#575550]">Anchored SHA-256 Digest</p>
                    <p className="text-[#141413] break-all bg-white p-2 rounded border border-[#E6E3DC] mt-1">
                      {selectedRecord.sha256Hash}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#575550]">Live Recomputed Digest</p>
                    <p
                      className={`break-all p-2 rounded border mt-1 ${
                        verificationState.valid
                          ? 'bg-white border-[#E6E3DC] text-[#0F4C3A]'
                          : 'bg-[#FEF2F2] border-[#B91C1C]/30 text-[#991B1B]'
                      }`}
                    >
                      {verificationState.recomputedHash || selectedRecord.sha256Hash}
                    </p>
                  </div>
                  <div className="flex justify-between text-[#575550] pt-1">
                    <span>Merkle Root</span>
                    <span className="text-[#141413]">
                      {truncateHash(selectedRecord.merkleRoot, 10, 8)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDossierModal(true)}
                  className="w-full px-4 py-2.5 text-xs font-semibold text-[#141413] bg-white border border-[#E6E3DC] hover:border-[#141413] rounded-md transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <FileCheck2 className="w-4 h-4 text-[#0F4C3A]" />
                  Open Formal Provenance Dossier
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Printable Provenance Certificate Dossier Modal */}
      {showDossierModal && selectedRecord && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-title"
        >
          <div className="bg-white border border-[#E6E3DC] rounded-lg max-w-2xl w-full p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-[#E6E3DC] pb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#575550]">
                  Maison Aurelia · Geneva Registry
                </p>
                <h3
                  id="dossier-title"
                  className="font-display text-3xl font-semibold text-[#141413] mt-1"
                >
                  Certificate of Provenance &amp; Ownership
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDossierModal(false)}
                aria-label="Close dossier"
                className="p-2 text-[#575550] hover:text-[#141413] rounded-md hover:bg-[#F2F0EC] cursor-pointer no-print"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div>
                <p className="text-xs text-[#575550]">Certificate Serial</p>
                <p className="font-mono font-semibold text-[#141413] tabular-nums">
                  {selectedRecord.certificateId}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#575550]">Registered Holders</p>
                <p className="font-semibold text-[#141413]">
                  {selectedRecord.payload.recipientInitials}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#575550]">Bespoke Design</p>
                <p className="font-medium text-[#141413]">{selectedRecord.payload.ringName}</p>
              </div>
              <div>
                <p className="text-xs text-[#575550]">Metallurgy &amp; Setting</p>
                <p className="font-medium text-[#141413]">
                  {selectedRecord.payload.metal} · {selectedRecord.payload.setting}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#575550]">Centre Gemstone</p>
                <p className="font-medium text-[#141413] tabular-nums">
                  {selectedRecord.payload.carat.toFixed(2)} ct {selectedRecord.payload.cut}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#575550]">Micro-Laser Inscription</p>
                <p className="font-mono text-xs text-[#141413] mt-0.5">
                  {selectedRecord.payload.laserInscription}
                </p>
              </div>
            </div>

            <div className="p-4 bg-[#F9F8F6] border border-[#E6E3DC] rounded-md space-y-2 text-xs font-mono">
              <div className="flex items-center gap-2 text-[#0F4C3A] font-sans font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>{selectedRecord.network} · Block #{selectedRecord.blockNumber}</span>
              </div>
              <p className="text-[#575550] break-all">SHA-256: {selectedRecord.sha256Hash}</p>
              <p className="text-[#575550] break-all">Merkle: {selectedRecord.merkleRoot}</p>
            </div>

            <div className="flex justify-end gap-3 pt-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F4C3A] hover:bg-[#0B3B2D] rounded-md cursor-pointer inline-flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
