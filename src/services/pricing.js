function priceForLength(pricePerMetreKobo, lengthMm, quantity = 1, multiplier = 1, adjustmentKobo = 0) {
  const price = Number(pricePerMetreKobo), length = Number(lengthMm), qty = Number(quantity);
  if (![price,length,qty,multiplier,adjustmentKobo].every(Number.isFinite) || price < 0 || length < 100 || length > 12000 || qty < 1 || qty > 1000) throw new Error('Invalid product configuration.');
  const unitPriceKobo = Math.round((price * length / 1000) * multiplier + adjustmentKobo);
  return { unitPriceKobo, lineTotalKobo: unitPriceKobo * qty };
}
module.exports = { priceForLength };
