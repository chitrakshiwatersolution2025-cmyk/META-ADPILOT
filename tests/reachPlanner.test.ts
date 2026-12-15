import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDemoSuperBurstPlans,
  buildReachPlanCopyName,
  compareSuperBurstScenarios,
  createSavedReachPlan,
  DEFAULT_REACH_PLANNER_COLUMNS,
  filterReachPlans,
  forecastReachPlan,
} from '../src/engine/reachPlannerEngine.ts';
import type { ReachPlanInput } from '../src/types/metaSuite.ts';

const SAMPLE_INPUT: ReachPlanInput = {
  planName: 'Jobwala 5d Super Burst',
  buyingType: 'Auction',
  objective: 'Leads',
  burstMode: 'super_burst',
  currency: 'INR',
  totalBudget: 5000,
  durationDays: 5,
  audienceSize: 300_000,
  frequencyCapPerWeek: 2.8,
  targetLocation: 'Kolkata',
  placements: ['reels', 'stories', 'feed'],
};

test('forecastReachPlan computes valid impressions, bounded unique reach, frequency, and daily curve', () => {
  const forecast = forecastReachPlan(SAMPLE_INPUT);

  assert.equal(forecast.dailyBudget, 1000);
  assert.ok(forecast.estimatedCpm > 0);
  assert.ok(forecast.estimatedImpressions > 10_000);
  assert.ok(forecast.estimatedReach > 0 && forecast.estimatedReach <= SAMPLE_INPUT.audienceSize * 0.88);
  assert.ok(forecast.estimatedReach <= forecast.estimatedImpressions);
  assert.ok(forecast.estimatedFrequency >= 1);
  assert.ok(forecast.audiencePenetrationPct > 0 && forecast.audiencePenetrationPct <= 100);
  assert.ok(forecast.burstVelocityScore >= 15 && forecast.burstVelocityScore <= 100);
  assert.equal(forecast.dailyBreakdown.length, 5);
  assert.ok(
    forecast.dailyBreakdown[4].cumulativeReach >= forecast.dailyBreakdown[0].cumulativeReach
  );
});

test('forecastReachPlan flags HIGH saturation risk when heavy budget hits a small audience', () => {
  const narrowHeavy = forecastReachPlan({
    ...SAMPLE_INPUT,
    totalBudget: 40_000,
    durationDays: 3,
    audienceSize: 25_000,
    frequencyCapPerWeek: 8,
  });

  assert.equal(narrowHeavy.saturationRisk, 'HIGH');
  assert.ok(narrowHeavy.estimatedFrequency >= 3.6 || narrowHeavy.audiencePenetrationPct >= 68);
});

test('compareSuperBurstScenarios returns 3 distinct scenarios with higher daily velocity for Super Burst', () => {
  const scenarios = compareSuperBurstScenarios(SAMPLE_INPUT);
  assert.equal(scenarios.length, 3);
  assert.equal(scenarios[0].mode, 'super_burst');
  assert.equal(scenarios[1].mode, 'balanced');
  assert.equal(scenarios[2].mode, 'evergreen');

  // Super Burst spends faster per day than Balanced and Evergreen for the same total budget
  assert.ok(scenarios[0].forecast.dailyBudget > scenarios[1].forecast.dailyBudget);
  assert.ok(scenarios[1].forecast.dailyBudget > scenarios[2].forecast.dailyBudget);
  // Evergreen achieves lower CPM than Super Burst
  assert.ok(scenarios[2].forecast.estimatedCpm < scenarios[0].forecast.estimatedCpm);
});

test('createSavedReachPlan, buildDemoSuperBurstPlans, and filterReachPlans work end-to-end', () => {
  assert.equal(DEFAULT_REACH_PLANNER_COLUMNS.length, 10);

  const generatedName = buildReachPlanCopyName('Jobwala', 'super_burst', 5, 'INR', 5000);
  assert.equal(generatedName, 'RP_SuperBurst_5d_Jobwala_INR5000');

  const demoPlans = buildDemoSuperBurstPlans('Jobwala', 'INR', 'Kolkata');
  assert.equal(demoPlans.length, 2);
  assert.equal(demoPlans[0].status, 'Super Burst Active');

  const custom = createSavedReachPlan({ ...SAMPLE_INPUT, planName: '' }, 'Aranyak');
  assert.ok(custom.input.planName.includes('Aranyak'));

  const filtered = filterReachPlans([...demoPlans, custom], 'reservation');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].input.buyingType, 'Reservation');
});
