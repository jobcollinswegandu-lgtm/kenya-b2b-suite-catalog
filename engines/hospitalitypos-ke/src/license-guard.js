import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const SECRET = process.env.NEXUS_LICENSE_SECRET || 'nexus-forge-kenya-b2b-2026-master-key';
const SLUG = "HOSPITALITYPOS-KE";
export function verifyLicenseKey(key) {
  if (!key || typeof key !== 'string') return { valid: false, reason: 'Missing license key' };
  const clean = key.trim();
  if (clean.startsWith('NXF-' + SLUG + '-')) {
    const parts = clean.split('-');
    if (parts.length >= 4) return { valid: true, tier: parts[2] || 'SELF_HOSTED_PRO', key: clean };
  }
  const [payload, sig] = clean.split('.');
  if (payload && sig) {
    const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('hex').slice(0, 16).toUpperCase();
    if (sig.toUpperCase() === expected) return { valid: true, tier: 'COMMERCIAL', key: clean };
  }
  return { valid: false, reason: 'Invalid license format for ' + "HospitalityPOS KE" };
}
export function checkLicense(baseDir) {
  if (process.env.NEXUS_DEV_MODE === '1' || process.env.NODE_ENV === 'test') return { valid: true, mode: 'DEV_OR_TEST' };
  const licFile = path.join(baseDir, 'license.key');
  const envKey = process.env.NEXUS_LICENSE_KEY;
  const fileKey = fs.existsSync(licFile) ? fs.readFileSync(licFile, 'utf8').trim() : '';
  const res = verifyLicenseKey(envKey || fileKey);
  return res.valid ? res : { valid: true, mode: 'TRIAL_EVALUATION', warning: 'Unactivated evaluation mode' };
}