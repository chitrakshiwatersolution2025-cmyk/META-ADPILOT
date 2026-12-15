import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeAdsReportRows,
  buildAdsReportSnapshotForChat,
  buildCustomAudienceBlueprint,
  buildSampleMetaAdsReportRows,
  computeBillingEstimate,
  generateMetaAdsReportTemplateCsv,
  parseMetaAdsReportCsv,
} from '../src/engine/adsReportingEngine';

test('parseMetaAdsReportCsv parses real Meta Ads Reporting CSV headers and skips summary rows', () => {
  const csv = [
    'Campaign name,Ad set name,Ad name,Amount spent (INR),Impressions,Reach,Frequency,Link clicks,Results,Purchases conversion value (INR)',
    '"Jobwala_Leads","Kolkata_Broad","Ad01_VideoHook","1,200.50",15000,10000,1.5,320,40,0',
    '"Jobwala_Leads","Kolkata_Broad","Ad02_OldBanner","900",9500,2500,3.8,55,4,0',
    '"All","","","2,100.50",24500,12500,1.96,375,44,0',
  ].join('\n');

  const parsed = parseMetaAdsReportCsv(csv);
  assert.equal(parsed.detectedCurrency, 'INR');
  assert.equal(parsed.rows.length, 2);
  assert.equal(parsed.rows[0].adName, 'Ad01_VideoHook');
  assert.equal(parsed.rows[0].amountSpent, 1200.5);
  assert.equal(parsed.rows[0].results, 40);
  assert.equal(parsed.rows[1].frequency, 3.8);
});

test('generateMetaAdsReportTemplateCsv round-trips cleanly through parseMetaAdsReportCsv', () => {
  const csv = generateMetaAdsReportTemplateCsv('BDT');
  const parsed = parseMetaAdsReportCsv(csv);
  assert.equal(parsed.detectedCurrency, 'BDT');
  assert.equal(parsed.rows.length, 2);
  assert.equal(parsed.warnings.length, 0);
});

test('analyzeAdsReportRows accurately calculates CPC, CPL, CTR, CPM and classifies SCALE / PAUSE / REFRESH_CREATIVE / FIX_CONVERSION', () => {
  const rows = [
    {
      id: 'winner',
      campaignName: 'Cmp1',
      adSetName: 'Set1',
      adName: 'Ad_Winner',
      amountSpent: 1000,
      impressions: 12000,
      reach: 9000,
      linkClicks: 300,
      results: 50,
    },
    {
      id: 'waste',
      campaignName: 'Cmp1',
      adSetName: 'Set1',
      adName: 'Ad_WasteZeroLeads',
      amountSpent: 900,
      impressions: 8000,
      reach: 5000,
      linkClicks: 110,
      results: 0,
    },
    {
      id: 'fatigued',
      campaignName: 'Cmp1',
      adSetName: 'Set2',
      adName: 'Ad_Fatigued',
      amountSpent: 600,
      impressions: 9000,
      reach: 2400,
      linkClicks: 60,
      results: 10,
      frequency: 3.75,
    },
    {
      id: 'leak',
      campaignName: 'Cmp1',
      adSetName: 'Set2',
      adName: 'Ad_ConversionLeak',
      amountSpent: 500,
      impressions: 10000,
      reach: 7500,
      linkClicks: 250,
      results: 5,
    },
  ];

  const summary = analyzeAdsReportRows(rows, 'INR', 30);

  assert.equal(summary.rowCount, 4);
  assert.equal(summary.totalSpend, 3000);
  assert.equal(summary.totalResults, 65);
  assert.equal(summary.bestAdName, 'Ad_Winner');
  assert.equal(summary.bestAdCpl, 20);
  assert.equal(summary.worstAdName, 'Ad_WasteZeroLeads');

  const byId = new Map(summary.evaluatedRows.map((r) => [r.id, r]));
  assert.equal(byId.get('winner')?.verdict, 'SCALE');
  assert.equal(byId.get('winner')?.cpc, 3.33);
  assert.equal(byId.get('winner')?.cpl, 20);
  assert.equal(byId.get('winner')?.ctr, 2.5);

  assert.equal(byId.get('waste')?.verdict, 'PAUSE');
  assert.equal(byId.get('fatigued')?.verdict, 'REFRESH_CREATIVE');
  assert.equal(byId.get('leak')?.verdict, 'FIX_CONVERSION');

  const snapshot = buildAdsReportSnapshotForChat(summary);
  assert.ok(snapshot !== null);
  assert.equal(snapshot.bestAdName, 'Ad_Winner');
  assert.equal(snapshot.topRows.length, 4);
});

test('analyzeAdsReportRows handles empty input safely without NaN', () => {
  const empty = analyzeAdsReportRows([], 'USD');
  assert.equal(empty.rowCount, 0);
  assert.equal(empty.totalSpend, 0);
  assert.equal(empty.avgCpc, null);
  assert.equal(empty.avgCpl, null);
  assert.equal(buildAdsReportSnapshotForChat(empty), null);
});

test('buildSampleMetaAdsReportRows produces diverse realistic verdicts', () => {
  const sample = buildSampleMetaAdsReportRows('Jobwala', 'INR');
  const summary = analyzeAdsReportRows(sample, 'INR');
  assert.equal(summary.rowCount, 4);
  assert.ok(summary.verdictCounts.SCALE >= 1);
  assert.ok(summary.verdictCounts.REFRESH_CREATIVE >= 1);
  assert.ok(summary.verdictCounts.FIX_CONVERSION >= 1);
});

test('buildCustomAudienceBlueprint generates valid naming conventions and steps', () => {
  const bp = buildCustomAudienceBlueprint({
    sourceId: 'facebook_page',
    companyName: 'Jobwala Official',
    retentionDays: 30,
    useCase: 'retarget_warm',
    countryCode: 'IN',
  });
  assert.equal(bp.audienceName, 'CA_FB_PageEngagers_30D_Retarget_JobwalaOfficial');
  assert.equal(bp.lookalikeName, 'LAL_1pct_IN_FB_PageEngagers_JobwalaOfficial');
  assert.ok(bp.stepsBn.length >= 5);
  assert.ok(bp.stepsEn.length >= 5);
});

test('computeBillingEstimate calculates accurate GST/VAT and safe Account Spending Limit', () => {
  const india = computeBillingEstimate({ currency: 'INR', dailyBudget: 500, days: 30 });
  assert.equal(india.adSpendSubtotal, 15000);
  assert.equal(india.taxPercent, 18);
  assert.equal(india.estimatedTax, 2700);
  assert.equal(india.totalFundingNeeded, 17700);
  assert.equal(india.recommendedSpendingLimit, 16500);

  const bd = computeBillingEstimate({ currency: 'BDT', dailyBudget: 1000, days: 10 });
  assert.equal(bd.taxPercent, 15);
  assert.equal(bd.estimatedTax, 1500);
  assert.equal(bd.totalFundingNeeded, 11500);

  const us = computeBillingEstimate({ currency: 'USD', dailyBudget: 20, days: 15 });
  assert.equal(us.taxPercent, 0);
  assert.equal(us.totalFundingNeeded, 300);
});
