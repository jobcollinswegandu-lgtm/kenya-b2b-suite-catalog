import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINES_DIR = path.join(__dirname, 'engines');
const BACKUPS_DIR = path.join(__dirname, 'backups');
const HUB_PATH = path.join(__dirname, 'control-hub.json');

const cmd = process.argv[2] || 'health';

async function checkHealth() {
  const hub = fs.existsSync(HUB_PATH) ? JSON.parse(fs.readFileSync(HUB_PATH, 'utf8')) : { projects: {} };
  const targets = Object.values(hub.projects || {}).filter(p => p && p.prodPort && fs.existsSync(path.join(ENGINES_DIR, p.slug || '')));
  let online = 0;
  for (const t of targets.sort((a, b) => a.prodPort - b.prodPort)) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 600);
      const res = await fetch('http://127.0.0.1:' + t.prodPort + '/health', { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        online++;
        console.log('[ONLINE]  :' + t.prodPort + '  ' + t.slug);
      }
    } catch {}
  }
  console.log('\nSummary: ' + online + '/' + targets.length + ' engines currently online.');
}

function runBackup() {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const out = path.join(BACKUPS_DIR, 'kenya-b2b-data-' + stamp + '.tar.gz');
  execSync("sh -c 'cd \"" + __dirname + "\" && tar -czf \"" + out + "\" engines/*/data'");
  const size = fs.statSync(out).size;
  console.log('[BACKUP CREATED] ' + out + ' (' + size + ' bytes)');
}

function runRestore(archiveArg) {
  if (!archiveArg) {
    console.error('Usage: node suite-ops.mjs restore <path-to-backup.tar.gz>');
    process.exit(1);
  }
  const resolved = path.resolve(archiveArg);
  if (!fs.existsSync(resolved)) {
    console.error('Backup file not found: ' + resolved);
    process.exit(1);
  }
  execSync('tar -xzf "' + resolved + '" -C "' + __dirname + '"');
  console.log('[RESTORED] Tenant ledgers restored from ' + resolved);
}

if (cmd === 'health') await checkHealth();
else if (cmd === 'backup') runBackup();
else if (cmd === 'restore') runRestore(process.argv[3]);
else console.log('Commands: node suite-ops.mjs [health | backup | restore <file>]');
