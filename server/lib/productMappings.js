export function mapStageFromDb(stage) {
  if (stage === 'BETA') return 'beta';
  if (stage === 'LAUNCHED') return 'launched';
  return 'pre-launch';
}

export function mapPricingFromDb(pricing) {
  return pricing.toLowerCase().replace('_', '-');
}

export function mapPlatformFromDb(platform) {
  return platform.toLowerCase();
}

export function mapSubmissionStatusFromDb(status) {
  return status.toLowerCase();
}

export function mapStageToDb(stage) {
  if (stage === 'beta') return 'BETA';
  if (stage === 'launched') return 'LAUNCHED';
  return 'PRE_LAUNCH';
}

export function mapPricingToDb(pricing) {
  if (pricing === 'free') return 'FREE';
  if (pricing === 'freemium') return 'FREEMIUM';
  if (pricing === 'paid') return 'PAID';
  return 'UNKNOWN';
}

export function mapPlatformToDb(platform) {
  if (platform === 'ios') return 'IOS';
  if (platform === 'android') return 'ANDROID';
  if (platform === 'api') return 'API';
  if (platform === 'extension') return 'EXTENSION';
  return 'WEB';
}
