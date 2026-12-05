import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { countByCategory, filterReviews, getFeaturedPicks, REVIEW_CATEGORIES } from '../src/lib/reviews.mjs';
import { buildAmazonUrl } from '../src/lib/affiliate.mjs';
import { AMAZON_AFFILIATE_TAG } from '../src/runtime-config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const reviews = JSON.parse(fs.readFileSync(path.join(rootDir, 'data/reviews.json'), 'utf8'));
const indexHtml = fs.readFileSync(path.join(rootDir, 'src/index.html'), 'utf8');

test('getFeaturedPicks returns exactly 3 award winners ordered by rank', () => {
  const picks = getFeaturedPicks(reviews);
  assert.equal(picks.length, 3);
  assert.deepEqual(
    picks.map((p) => p.rank),
    [1, 2, 3]
  );
  assert.equal(picks[0].id, 'aquatru-classic-countertop');
  assert.equal(picks[1].id, 'waterdrop-g3p600-tankless');
  assert.equal(picks[2].id, 'apec-roes-50-essence');
});

test('filterReviews filters cleanly by editorial category and preserves rank ordering', () => {
  const countertop = filterReviews(reviews, 'countertop');
  assert.ok(countertop.length >= 4);
  assert.ok(countertop.every((r) => r.categories.includes('countertop')));
  for (let i = 1; i < countertop.length; i++) {
    assert.ok(countertop[i].rank > countertop[i - 1].rank);
  }

  const tankless = filterReviews(reviews, 'tankless');
  assert.ok(tankless.some((r) => r.id === 'waterdrop-g3p600-tankless'));
  assert.ok(tankless.some((r) => r.id === 'waterdrop-g3p800-tankless'));

  const certified = filterReviews(reviews, 'pfas-certified');
  assert.ok(certified.some((r) => r.id === 'aquatru-classic-countertop'));
  assert.ok(certified.some((r) => r.id === 'apec-roes-50-essence'));

  assert.equal(filterReviews(reviews, 'all').length, 7);
});

test('countByCategory tallies every defined editorial tab accurately', () => {
  const counts = countByCategory(reviews);
  assert.equal(counts.all, 7);
  for (const cat of REVIEW_CATEGORIES) {
    assert.ok(counts[cat.id] > 0, `Category ${cat.id} should have at least 1 review`);
  }
});

test('all 7 reviews satisfy strict editorial completeness and Amazon compliance', () => {
  assert.equal(reviews.length, 7);
  const serialized = JSON.stringify(reviews);
  assert.equal(serialized.includes('$'), false, 'Catalog must not hardcode dollar prices');
  assert.equal(serialized.includes('media-amazon.com'), false, 'Catalog must not scrape Amazon images');
  assert.equal(serialized.includes('★'), false, 'Catalog must not contain star ratings');

  for (const r of reviews) {
    assert.ok(r.id && r.name && r.award && r.tagline);
    assert.ok(r.searchQuery && r.searchQuery.length > 5);
    assert.equal('asin' in r, false, 'Catalog should rely on searchQuery only');
    assert.ok(r.installType && r.certifications && r.wasteRatio && r.flowCapacity && r.storageVessel && r.idealHousehold);
    assert.ok(Array.isArray(r.reviewParagraphs) && r.reviewParagraphs.length >= 2);
    assert.ok(r.whoShouldBuy && r.whoShouldSkip);
    assert.ok(Array.isArray(r.pros) && r.pros.length >= 3);
    assert.ok(Array.isArray(r.cons) && r.cons.length >= 2);
  }
});

test('index.html enforces pure editorial markup without form elements and includes Amazon disclosure', () => {
  assert.equal(/<form\b/i.test(indexHtml), false, 'HTML must not contain <form>');
  assert.equal(/<input\b/i.test(indexHtml), false, 'HTML must not contain <input>');
  assert.equal(/<select\b/i.test(indexHtml), false, 'HTML must not contain <select>');
  assert.equal(indexHtml.includes('$'), false, 'HTML must not hardcode dollar prices');
  assert.equal(
    (indexHtml.match(/As an Amazon Associate I earn from qualifying purchases\./g) || []).length >= 2,
    true,
    'Amazon Associate disclosure must appear in both banner and footer'
  );
  assert.equal(indexHtml.includes('0ZqIGReL0Kk'), true);
  assert.equal(indexHtml.includes('fYXI9IRtpSI'), true);
  assert.equal(indexHtml.includes('44Sr6lb1JcI'), true);
});

test('runtime-config defaults to an empty affiliate tag in public source', () => {
  assert.equal(AMAZON_AFFILIATE_TAG, '');
});

test('buildAmazonUrl formats searchQuery links with and without affiliate tag', () => {
  const clean = buildAmazonUrl({ searchQuery: 'AquaTru Classic Countertop Reverse Osmosis Water Filter' }, '');
  assert.equal(clean, 'https://www.amazon.com/s?k=AquaTru%20Classic%20Countertop%20Reverse%20Osmosis%20Water%20Filter');

  const tagged = buildAmazonUrl({ searchQuery: 'Waterdrop G3P600 Tankless Reverse Osmosis System' }, 'demo-20');
  assert.equal(tagged, 'https://www.amazon.com/s?k=Waterdrop%20G3P600%20Tankless%20Reverse%20Osmosis%20System&tag=demo-20');
});
