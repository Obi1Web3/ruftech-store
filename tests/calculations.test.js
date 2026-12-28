const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateRoof } = require('../src/services/roof-calculator');
const { priceForLength } = require('../src/services/pricing');

test('roof estimate accounts for two slopes, profile width and waste', () => {
  const estimate = calculateRoof({ lengthM: 12, widthM: 5, profile: 'long-span', wastePercent: 10 });
  assert.equal(estimate.sheetsPerSlope, 5);
  assert.equal(estimate.sheets, 11);
  assert.equal(estimate.ridgeCaps, 7);
  assert.equal(estimate.flashing, 10);
});
test('corrugated sheets use their narrower cover width', () => {
  assert.equal(calculateRoof({ lengthM: 10, widthM: 5, profile: 'corrugated' }).sheetsPerSlope, 7);
});
test('roof estimate rejects invalid measurements and profiles', () => {
  assert.throws(() => calculateRoof({ lengthM: 0, widthM: 5 }), /dimensions/);
  assert.throws(() => calculateRoof({ lengthM: 5, widthM: 5, profile: 'unknown' }), /profile/);
  assert.throws(() => calculateRoof({ lengthM: 5, widthM: 5, wastePercent: 26 }), /Waste/);
});
test('cut-length pricing returns integer kobo', () => {
  assert.deepEqual(priceForLength(150000, 3600, 2), { unitPriceKobo: 540000, lineTotalKobo: 1080000 });
});
test('pricing validates length and quantity', () => {
  assert.throws(() => priceForLength(1000, 0), /Invalid/);
  assert.throws(() => priceForLength(1000, 1000, 1001), /Invalid/);
});
