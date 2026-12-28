const PROFILE_WIDTH_MM = { 'long-span': 1000, corrugated: 762, 'stepped-tile': 1000, ibr: 1000, trapezoidal: 1000 };

function calculateRoof({ lengthM, widthM, profile = 'long-span', wastePercent = 10 }) {
  const length = Number(lengthM), width = Number(widthM), waste = Number(wastePercent);
  if (!Number.isFinite(length) || !Number.isFinite(width) || length <= 0 || width <= 0 || length > 100 || width > 100) throw new Error('Roof dimensions must be between 0 and 100 metres.');
  if (!Number.isFinite(waste) || waste < 0 || waste > 25) throw new Error('Waste allowance must be between 0 and 25 percent.');
  const coverageMm = PROFILE_WIDTH_MM[profile];
  if (!coverageMm) throw new Error('Choose a roof sheet profile.');
  const sheetsPerSlope = Math.ceil((width * 1000) / coverageMm);
  const sheets = Math.ceil(sheetsPerSlope * 2 * (1 + waste / 100));
  const ridgeCaps = Math.ceil(length / 1.8);
  const flashing = Math.ceil((length * 2) / 2.4);
  return { sheets, sheetsPerSlope, ridgeCaps, flashing, wastePercent: waste, profile, coverageWidthMm: coverageMm, estimatedAreaM2: Number((length * width * 2).toFixed(2)) };
}
module.exports = { calculateRoof, PROFILE_WIDTH_MM };
