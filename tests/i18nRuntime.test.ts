import test from 'node:test';
import assert from 'node:assert/strict';
import { createI18nRuntime, type MinimalStorage } from '../src/utils/i18nRuntime.ts';

function createMemoryStorage(): MinimalStorage & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v);
    },
  };
}

test('createI18nRuntime skips network calls for built-in languages en, bn, hi', async () => {
  let fetchCalls = 0;
  const runtime = createI18nRuntime({
    storage: createMemoryStorage(),
    fetcher: async () => {
      fetchCalls += 1;
      return new Response(JSON.stringify({ translations: {} }), { status: 200 });
    },
    flushDelayMs: 5,
  });

  runtime.requestTranslation('en', 'Hello world');
  runtime.requestTranslation('bn', 'Hello world');
  runtime.requestTranslation('hi', 'Hello world');
  await runtime.flushNow();

  assert.equal(fetchCalls, 0);
  assert.equal(await runtime.translateTextNow('Hello world', 'en'), 'Hello world');
  assert.equal(await runtime.translateTextNow('নমস্কার', 'bn'), 'নমস্কার');
  assert.equal(await runtime.translateTextNow('नमस्ते', 'hi'), 'नमस्ते');
  assert.equal(fetchCalls, 0);
});

test('createI18nRuntime batches, deduplicates, caches, and notifies subscribers', async () => {
  const batches: Array<{ targetLanguage: string; texts: string[] }> = [];
  const storage = createMemoryStorage();
  const runtime = createI18nRuntime({
    storage,
    flushDelayMs: 10,
    fetcher: async (_url, init) => {
      const body = JSON.parse(String(init?.body ?? '{}')) as {
        targetLanguage: string;
        texts: string[];
      };
      batches.push(body);
      const translations: Record<string, string> = {};
      for (const t of body.texts) {
        translations[t] = `[${body.targetLanguage}] ${t}`;
      }
      return new Response(JSON.stringify({ translations }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    },
  });

  let notifications = 0;
  const unsub = runtime.subscribe(() => {
    notifications += 1;
  });

  runtime.requestTranslation('es', 'Dynamic Meta Campaign Insight A');
  runtime.requestTranslation('es', 'Dynamic Meta Campaign Insight A'); // duplicate
  runtime.requestTranslation('es', 'Dynamic Meta Campaign Insight B');

  assert.equal(runtime.getCachedTranslation('es', 'Dynamic Meta Campaign Insight A'), undefined);
  await runtime.flushNow();

  assert.equal(batches.length, 1);
  assert.deepEqual(batches[0].texts, [
    'Dynamic Meta Campaign Insight A',
    'Dynamic Meta Campaign Insight B',
  ]);
  assert.equal(
    runtime.getCachedTranslation('es', 'Dynamic Meta Campaign Insight A'),
    '[es] Dynamic Meta Campaign Insight A'
  );
  assert.equal(
    runtime.getCachedTranslation('es', 'Dynamic Meta Campaign Insight B'),
    '[es] Dynamic Meta Campaign Insight B'
  );
  assert.equal(notifications, 1);
  assert.equal(runtime.getRevision(), 1);

  // Subsequent request for already-cached text triggers no extra fetch
  runtime.requestTranslation('es', 'Dynamic Meta Campaign Insight A');
  await runtime.flushNow();
  assert.equal(batches.length, 1);
  unsub();
});

test('translateTextNow returns immediate native translation for voice avatar and deduplicates in-flight calls', async () => {
  let fetchCalls = 0;
  const runtime = createI18nRuntime({
    storage: createMemoryStorage(),
    fetcher: async (_url, init) => {
      fetchCalls += 1;
      const body = JSON.parse(String(init?.body ?? '{}')) as {
        targetLanguage: string;
        texts: string[];
      };
      const translations: Record<string, string> = {};
      for (const t of body.texts) {
        translations[t] = `こんにちは: ${t}`;
      }
      return new Response(JSON.stringify({ translations }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    },
  });

  const [r1, r2] = await Promise.all([
    runtime.translateTextNow('Welcome to Meta Ads setup', 'ja'),
    runtime.translateTextNow('Welcome to Meta Ads setup', 'ja'),
  ]);

  assert.equal(fetchCalls, 1);
  assert.equal(r1, 'こんにちは: Welcome to Meta Ads setup');
  assert.equal(r2, 'こんにちは: Welcome to Meta Ads setup');

  // Cached hit on second call
  const r3 = await runtime.translateTextNow('Welcome to Meta Ads setup', 'ja');
  assert.equal(fetchCalls, 1);
  assert.equal(r3, 'こんにちは: Welcome to Meta Ads setup');

  // Already-localized output passed back in (e.g. via tr() -> speakText()) makes 0 extra calls
  const r4 = await runtime.translateTextNow('こんにちは: Welcome to Meta Ads setup', 'ja');
  assert.equal(fetchCalls, 1);
  assert.equal(r4, 'こんにちは: Welcome to Meta Ads setup');
});

test('createI18nRuntime gracefully falls back to source text when network fails', async () => {
  const runtime = createI18nRuntime({
    storage: createMemoryStorage(),
    fetcher: async () => new Response('Server error', { status: 503 }),
  });

  const result = await runtime.translateTextNow('Custom Audiences Guide', 'fr');
  assert.equal(result, 'Custom Audiences Guide');
});
