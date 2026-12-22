export interface Operator {
  id: number;
  slug: string;
  name: string;
  corridor: string;
  indieGuide: boolean;
  certification: string;
  guideRatio: string;
  trustScore: number;
  safetyGearScore: number;
  medicalCertScore: number;
  refundComplianceScore: number;
  incidentFreeYears: number;
  oxygenVerified: boolean;
  insuranceVerified: boolean;
  totalExpeditions: number;
  bio: string;
}

export interface Trek {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  corridor: 'WESTERN_GHATS' | 'UTTARAKHAND' | 'HIMACHAL' | 'INTERNATIONAL' | string;
  location: string;
  maxAltitudeM: number;
  requiredTierM: number;
  durationDays: number;
  distanceKm: number;
  elevationGainM: number;
  difficulty: 'EASY' | 'MODERATE' | 'CHALLENGING' | 'EXPEDITION' | string;
  basePriceInr: number;
  permitFeeInr: number;
  permitAuthority: string;
  permitSummary: string;
  bestSeason: string;
  refundPolicySummary: string;
  themeVariant: string;
  elevationProfileCsv: string;
  highlightsCsv: string;
  tagsCsv: string;
  summary: string;
  featured: boolean;
  rating: number;
  verifiedCompletions: number;
  sosChannel: string;
  operator: Operator;
}

export interface TrekBatch {
  id: number;
  trekId: number;
  trekTitle: string;
  startDate: string;
  endDate: string;
  maxSeats: number;
  bookedSeats: number;
  priceInr: number;
  leadGuide: string;
  weatherStatus: 'CLEAR' | 'CAUTION' | 'ADVISORY' | string;
  alertMessage: string;
  status: 'OPEN' | 'LOW_SEATS' | 'FULL' | 'COMPLETED' | 'CANCELLED' | string;
}

export interface Booking {
  id: number;
  referenceCode: string;
  hikerId: number;
  hikerName: string;
  hikerEmail: string;
  trekId: number;
  trekSlug: string;
  trekTitle: string;
  trekCorridor: string;
  trekAltitudeM: number;
  trekDistanceKm: number;
  trekElevationGainM: number;
  batchId: number;
  startDate: string;
  endDate: string;
  travelers: number;
  baseAmountInr: number;
  permitFeeInr: number;
  totalAmountInr: number;
  escrowStatus: 'HELD_IN_ESCROW' | 'RELEASED_TO_OPERATOR' | 'REFUNDED_FULL' | 'REFUNDED_PARTIAL' | string;
  bookingStatus: 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | string;
  waiverSigned: boolean;
  waiverTimestamp: string;
  permitBundleStatus: string;
  emergencyContact: string;
  refundReason?: string;
  refundAmountInr: number;
  createdAt: string;
}

export interface TrailReport {
  id: number;
  trekId: number;
  trekTitle: string;
  trekSlug: string;
  authorName: string;
  verifiedHiker: boolean;
  category: string;
  severity: 'INFO' | 'CAUTION' | 'CRITICAL' | string;
  kmMarker: string;
  summary: string;
  upvotes: number;
  reportedAt: string;
}

export interface GpxRoute {
  id: number;
  trekId: number;
  trekTitle: string;
  title: string;
  authorName: string;
  distanceKm: number;
  elevationGainM: number;
  downloads: number;
  rating: number;
  gpxTag: string;
  notes: string;
  uploadedAt: string;
}

export interface GearReview {
  id: number;
  trekId: number;
  trekTitle: string;
  authorName: string;
  gearName: string;
  category: string;
  rating: number;
  verdict: string;
  verifiedCompletion: boolean;
  conditionsTested: string;
  createdAt: string;
}

export interface HikerProfile {
  id: number;
  handle: string;
  displayName: string;
  homeBase: string;
  email: string;
  bloodGroup: string;
  emergencyContact: string;
  maxVerifiedAltitudeM: number;
  totalDistanceKm: number;
  totalElevationGainM: number;
  verifiedSummitsCount: number;
  bio: string;
}

export interface ChecklistItem {
  id: number;
  hikerId: number;
  label: string;
  category: string;
  weightGrams: number;
  packed: boolean;
}

export interface AltitudeTier {
  label: string;
  altitudeM: number;
  unlocked: boolean;
  perks: string;
}

export interface TrekDetailPayload {
  trek: Trek;
  batches: TrekBatch[];
  reports: TrailReport[];
  gpxRoutes: GpxRoute[];
  gearReviews: GearReview[];
}

export interface ProfilePayload {
  profile: HikerProfile;
  bookings: Booking[];
  checklist: ChecklistItem[];
  tiers: AltitudeTier[];
}

export interface OperatorWorkspacePayload {
  operators: Operator[];
  batches: TrekBatch[];
  bookings: Booking[];
  treks: Trek[];
  heldInEscrowInr: number;
  releasedPayoutsInr: number;
  refundedInr: number;
  waiversSigned: number;
}

export interface PlatformStats {
  totalTreks: number;
  verifiedOperators: number;
  indieGuides: number;
  avgTrustScore: number;
  liveReports: number;
  gpxRoutes: number;
  escrowProtectedInr: number;
}

