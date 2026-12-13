import { APP_CONFIG } from './config.js';

export function sanitizeCategory(cat) {
  return APP_CONFIG.ALLOWED_GAME_CATEGORIES.includes(cat) ? cat : 'Action';
}

export function validateAndNormalizeGameUrl(rawInput) {
  if (typeof rawInput !== 'string') {
    return { ok: false, error: 'URL is required.' };
  }
  const trimmed = rawInput.trim();
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Enter a valid URL starting with https://.' };
  }

  if (parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only secure HTTPS URLs are permitted.' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: 'URLs cannot contain embedded credentials.' };
  }
  if (parsed.port && parsed.port !== '443') {
    return { ok: false, error: 'Custom ports are not allowed.' };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname.includes('.') || APP_CONFIG.BLOCKED_HOST_PATTERNS.some((re) => re.test(hostname))) {
    return { ok: false, error: 'This domain or IP address is not permitted.' };
  }

  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'].forEach(
    (param) => parsed.searchParams.delete(param)
  );
  parsed.hash = '';
  const normalized = parsed.toString().replace(/\/$/, '');

  return { ok: true, url: normalized, hostname };
}

export function isSafeHttpOrDataIcon(str) {
  if (!str || typeof str !== 'string') return false;
  const trimmed = str.trim();
  if (
    trimmed.startsWith('data:image/png;base64,') ||
    trimmed.startsWith('data:image/jpeg;base64,') ||
    trimmed.startsWith('data:image/webp;base64,')
  ) {
    return trimmed.length <= 720000;
  }
  return validateAndNormalizeGameUrl(trimmed).ok;
}

export function validateCoverImageFile(file) {
  if (!file) return { ok: false, error: 'No file selected.' };
  if (!APP_CONFIG.ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { ok: false, error: 'Cover image must be PNG, JPEG, or WebP.' };
  }
  if (file.size > APP_CONFIG.MAX_COVER_BYTES) {
    return { ok: false, error: 'Cover image must be 512 KB or smaller.' };
  }
  return { ok: true };
}
