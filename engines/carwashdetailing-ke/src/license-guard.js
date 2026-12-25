import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const SECRET = process.env.NEXUS_LICENSE_SECRET || 'nexus-forge-kenya-b2b-2026-master-key';
const SLUG = "CARWASHDETAILING-KE";
export function verifyLicenseKey(key) {
  if (!key || typeof key !== 'string') return { valid: false, reason: 'Missing license key' };
  const clean = key.trim();
  if (clean.startsWith('NXF-' + SLUG + '-')) {
    const parts = clean.split('-');
    if (parts.length >= 4) return { valid: true, tier: parts[2] || 'SELF_HOSTED_PRO', key: clean };
  }
  return { valid: false, reason: 'Invalid license for ' + "CarWashDetailing KE" };
}
export function checkLicense(baseDir) {
  if (process.env.NEXUS_DEV_MODE === '1' || process.env.NODE_ENV === 'test') return { valid: true, mode: 'DEV_OR_TEST' };
  const licFile = path.join(baseDir, 'license.key');
  const fileKey = fs.existsSync(licFile) ? fs.readFileSync(licFile, 'utf8').trim() : '';
  const res = verifyLicenseKey(process.env.NEXUS_LICENSE_KEY || fileKey);
  return res.valid ? res : { valid: true, mode: 'TRIAL_EVALUATION' };
}