export type MetalAlloy = 'platinum' | 'yellow-gold' | 'rose-gold' | 'white-gold';

export type GemstoneCut = 'round' | 'oval' | 'emerald' | 'cushion' | 'pear' | 'asscher';

export type GemstoneSpecies =
  | 'natural-diamond'
  | 'lab-diamond'
  | 'ceylon-sapphire'
  | 'colombian-emerald';

export type SettingStyle =
  | 'six-prong-solitaire'
  | 'cathedral-trellis'
  | 'architectural-bezel'
  | 'hidden-halo-pave'
  | 'three-stone-baguette';

export type BandProfile = 'knife-edge' | 'comfort-fit' | 'flat-architectural' | 'pave-half-eternity';

export type ProvenanceStageStatus = 'completed' | 'active' | 'pending';

export interface ProvenanceCheckpoint {
  id: string;
  stageNumber: number;
  title: string;
  location: string;
  coordinates: string;
  timestamp: string;
  custodian: string;
  verificationHash: string;
  notes: string;
  status: ProvenanceStageStatus;
}

export interface TrackedGemstone {
  traceId: string;
  giaReportId: string;
  laserInscription: string;
  name: string;
  species: GemstoneSpecies;
  cut: GemstoneCut;
  carat: number;
  roughCarat: number;
  colorGrade: string;
  clarityGrade: string;
  cutGrade: string;
  dimensionsMm: string;
  originMine: string;
  originCountry: string;
  recoveryDate: string;
  currentStage: 'In Transit' | 'At Master Cutter' | 'GIA Certified' | 'Vault Ready';
  ethicalStandard: string;
  carbonFootprintKg: number;
  priceUsd: number;
  checkpoints: ProvenanceCheckpoint[];
}

export interface RingConfiguration {
  id: string;
  name: string;
  metal: MetalAlloy;
  setting: SettingStyle;
  cut: GemstoneCut;
  species: GemstoneSpecies;
  carat: number;
  bandProfile: BandProfile;
  ringSize: string;
  engraving: string;
  linkedGemTraceId?: string;
}

export interface SignatureRing {
  id: string;
  slug: string;
  name: string;
  category: 'Solitaire' | 'Architectural Bezel' | 'Coloured Gemstones';
  subtitle: string;
  description: string;
  imageUrl?: string;
  priceUsd: number;
  leadTimeDays: number;
  linkedGemTraceId: string;
  defaultConfig: Omit<RingConfiguration, 'id' | 'name'>;
}

export interface BlockchainCertificatePayload {
  certificateId: string;
  ringName: string;
  recipientInitials: string;
  metal: string;
  setting: string;
  cut: string;
  carat: number;
  gemTraceId: string;
  giaReportId: string;
  laserInscription: string;
  engraving: string;
  issuedAt: string;
}

export interface BlockchainCertificateRecord {
  certificateId: string;
  sha256Hash: string;
  merkleRoot: string;
  blockNumber: number;
  network: string;
  status: 'Verified Authentic' | 'Provisional Draft';
  payload: BlockchainCertificatePayload;
}

export interface CommissionBagItem {
  bagItemId: string;
  config: RingConfiguration;
  unitPriceUsd: number;
  quantity: number;
  gemTraceId: string;
  giaReportId: string;
  leadTimeDays: number;
  imageUrl?: string;
}

export type PaymentMethodType =
  | 'phonepe'
  | 'paytm'
  | 'gpay'
  | 'credit-card'
  | 'debit-card';

export interface PaymentDetails {
  method: PaymentMethodType;
  methodLabel: string;
  transactionRef: string;
  recipientUpiId: string;
  payerUpiOrCard?: string;
  inrAmount: number;
  upiId?: string;
  cardLast4?: string;
  cardholderName?: string;
  paidAt: string;
}

export interface ConfirmedCommissionOrder {
  orderNumber: string;
  clientName: string;
  clientEmail: string;
  deliveryMethod: 'insured-courier' | 'atelier-pickup';
  deliveryAddress: string;
  totalUsd: number;
  createdAt: string;
  mintedCertificateIds: string[];
  payment?: PaymentDetails;
}
