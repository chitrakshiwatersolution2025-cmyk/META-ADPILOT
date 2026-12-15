import type { CurrencyCode } from './campaign';

export type MetaSuiteTab = 'reporting' | 'audiences' | 'settings' | 'billing';

export type AdPerformanceVerdict =
  | 'SCALE'
  | 'MONITOR'
  | 'REFRESH_CREATIVE'
  | 'FIX_CONVERSION'
  | 'PAUSE';

export interface AdsReportRowInput {
  id: string;
  campaignName: string;
  adSetName: string;
  adName: string;
  amountSpent: number;
  impressions: number;
  reach: number;
  linkClicks: number;
  results: number;
  resultType?: string;
  revenue?: number;
  frequency?: number | null;
}

export interface EvaluatedAdRow extends AdsReportRowInput {
  ctr: number | null; // %
  cpc: number | null; // currency per link click
  cpm: number | null; // currency per 1,000 impressions
  cpl: number | null; // cost per result (CPL / CPA / Cost per Message)
  clickToResultRate: number | null; // %
  computedFrequency: number | null;
  roas: number | null;
  verdict: AdPerformanceVerdict;
  verdictReasonEn: string;
  verdictReasonBn: string;
  verdictReasonHi: string;
  nextActionEn: string;
  nextActionBn: string;
  nextActionHi: string;
  whereInMeta: string;
}

export interface AdsReportSummary {
  rowCount: number;
  currency: CurrencyCode;
  targetCpl: number | null;
  totalSpend: number;
  totalImpressions: number;
  totalReach: number;
  totalLinkClicks: number;
  totalResults: number;
  totalRevenue: number;
  avgCtr: number | null;
  avgCpc: number | null;
  avgCpm: number | null;
  avgCpl: number | null;
  avgFrequency: number | null;
  overallRoas: number | null;
  verdictCounts: Record<AdPerformanceVerdict, number>;
  bestAdName: string | null;
  bestAdCpl: number | null;
  worstAdName: string | null;
  worstAdSpend: number | null;
  evaluatedRows: EvaluatedAdRow[];
}

export interface AiReportReview {
  executiveVerdict: string;
  cpcHealth: string;
  cplHealth: string;
  winnersToScale: string[];
  losersToPauseOrFix: string[];
  next48HourSteps: string[];
}

export interface AdsReportSnapshotForChat {
  rowCount: number;
  currency: CurrencyCode;
  totalSpend: number;
  totalResults: number;
  avgCpc: number | null;
  avgCpl: number | null;
  avgCtr: number | null;
  avgCpm: number | null;
  bestAdName: string | null;
  worstAdName: string | null;
  verdictCounts: Record<AdPerformanceVerdict, number>;
  topRows: Array<{
    adName: string;
    campaignName: string;
    spend: number;
    results: number;
    cpc: number | null;
    cpl: number | null;
    ctr: number | null;
    frequency: number | null;
    verdict: AdPerformanceVerdict;
  }>;
}

export type CustomAudienceSourceId =
  | 'facebook_page'
  | 'instagram_account'
  | 'video_viewers'
  | 'lead_form'
  | 'customer_list'
  | 'website_pixel';

export type AudienceUseCase = 'retarget_warm' | 'exclude_buyers' | 'lookalike_seed';

export interface CustomAudienceBlueprint {
  sourceId: CustomAudienceSourceId;
  metaSourceLabel: string;
  recommendedEvent: string;
  retentionDays: number;
  audienceName: string;
  lookalikeName: string;
  description: string;
  whereInMeta: string;
  stepsEn: string[];
  stepsBn: string[];
  stepsHi: string[];
  howToUseInAdSetEn: string;
  howToUseInAdSetBn: string;
  howToUseInAdSetHi: string;
  mistakeToAvoidEn: string;
  mistakeToAvoidBn: string;
  mistakeToAvoidHi: string;
}

export interface BillingEstimateResult {
  currency: CurrencyCode;
  dailyBudget: number;
  days: number;
  adSpendSubtotal: number;
  taxPercent: number;
  estimatedTax: number;
  totalFundingNeeded: number;
  recommendedSpendingLimit: number;
  recommendedBufferAmount: number;
}
