import type {
  BlockchainCertificatePayload,
  BlockchainCertificateRecord,
  RingConfiguration,
  TrackedGemstone,
} from '../types/jewellery';

export async function computeSha256Hex(input: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return '0x' + hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic fallback if Web Crypto subtle is unavailable in non-secure context
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `0x${part1}${part2}${part1}${part2}${part1}${part2}${part1}${part2}`.slice(0, 66);
}

export function serializeCertificatePayload(payload: BlockchainCertificatePayload): string {
  return JSON.stringify({
    certificateId: payload.certificateId,
    ringName: payload.ringName,
    recipientInitials: payload.recipientInitials,
    metal: payload.metal,
    setting: payload.setting,
    cut: payload.cut,
    carat: Number(payload.carat.toFixed(2)),
    gemTraceId: payload.gemTraceId,
    giaReportId: payload.giaReportId,
    laserInscription: payload.laserInscription,
    engraving: payload.engraving,
    issuedAt: payload.issuedAt,
  });
}

export async function createCertificateRecord(
  payload: BlockchainCertificatePayload,
  status: 'Verified Authentic' | 'Provisional Draft' = 'Verified Authentic',
  blockOffset = 0
): Promise<BlockchainCertificateRecord> {
  const serialized = serializeCertificatePayload(payload);
  const sha256Hash = await computeSha256Hex(serialized);
  const merkleRoot = await computeSha256Hex(`${sha256Hash}|MAISON_AURELIA_MERKLE_ANCHOR`);
  return {
    certificateId: payload.certificateId,
    sha256Hash,
    merkleRoot,
    blockNumber: 19408211 + blockOffset,
    network: 'Polygon PoS · Aurelia Registry',
    status,
    payload,
  };
}

export async function verifyCertificateIntegrity(
  record: BlockchainCertificateRecord
): Promise<{ valid: boolean; recomputedHash: string }> {
  const serialized = serializeCertificatePayload(record.payload);
  const recomputedHash = await computeSha256Hex(serialized);
  return {
    valid: recomputedHash.toLowerCase() === record.sha256Hash.toLowerCase(),
    recomputedHash,
  };
}

export async function computeLiveConfigHash(
  config: RingConfiguration,
  linkedGem?: TrackedGemstone
): Promise<string> {
  const canonical = JSON.stringify({
    metal: config.metal,
    setting: config.setting,
    cut: config.cut,
    species: config.species,
    carat: Number(config.carat.toFixed(2)),
    bandProfile: config.bandProfile,
    ringSize: config.ringSize,
    engraving: config.engraving.trim(),
    gemTraceId: linkedGem?.traceId ?? config.linkedGemTraceId ?? 'CUSTOM-ALLOCATION',
  });
  return computeSha256Hex(canonical);
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function truncateHash(hash: string, start = 10, end = 8): string {
  if (hash.length <= start + end + 3) return hash;
  return `${hash.slice(0, start)}…${hash.slice(-end)}`;
}
