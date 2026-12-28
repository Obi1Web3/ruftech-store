const PROFILE_WIDTH_MM = { 'long-span': 1000, corrugated: 762, 'stepped-tile': 1000, ibr: 1000, trapezoidal: 1000 };

function calculateRoof({ lengthM, widthM, profile = 'long-span', wastePercent = 10 }, rates = {}) {
  const length = Number(lengthM), width = Number(widthM), waste = Number(wastePercent);
  if (!Number.isFinite(length) || !Number.isFinite(width) || length <= 0 || width <= 0 || length > 100 || width > 100) throw new Error('Roof dimensions must be between 0 and 100 metres.');
  if (!Number.isFinite(waste) || waste < 0 || waste > 25) throw new Error('Waste allowance must be between 0 and 25 percent.');
  const coverageMm = Number(rates[`width_${profile}`] || PROFILE_WIDTH_MM[profile]);
  if (!PROFILE_WIDTH_MM[profile]) throw new Error('Choose a roof sheet profile.');
  if (!Number.isFinite(coverageMm) || coverageMm <= 0) throw new Error('Roof profile cover width must be a positive number.');
  const sheetsPerSlope = Math.ceil((width * 1000) / coverageMm);
  const sheets = Math.ceil(sheetsPerSlope * 2 * (1 + waste / 100));
  const ridgeLength = Number(rates.ridge_cap_length_m) || 1.8;
  const flashingLength = Number(rates.flashing_length_m) || 2.4;
  if (!Number.isFinite(ridgeLength) || ridgeLength <= 0 || !Number.isFinite(flashingLength) || flashingLength <= 0) throw new Error('Accessory lengths must be positive numbers.');
  const ridgeCaps = Math.ceil(length / ridgeLength);
  const flashing = Math.ceil((length * 2) / flashingLength);
  return { sheets, sheetsPerSlope, ridgeCaps, flashing, wastePercent: waste, profile, coverageWidthMm: coverageMm, estimatedAreaM2: Number((length * width * 2).toFixed(2)) };
}
module.exports = { calculateRoof, PROFILE_WIDTH_MM };
