import fs from 'node:fs';
import path from 'node:path';
export function createStore(dataFile, seedRecords) {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, JSON.stringify({ records: seedRecords }, null, 2));
  const read = () => JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  const write = (state) => { const tmp = dataFile + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(state, null, 2)); fs.renameSync(tmp, dataFile); };
  return {
    getAll() { return read().records || []; },
    add(item) {
      const state = read();
      const rec = {
        id: "HOS-" + String((state.records?.length || 0) + 1).padStart(3, '0'),
        member: String(item.member || 'Unnamed Entry'),
        type: String(item.type || 'Standard'),
        amount: Number(item.amount || 0),
        ref: String(item.ref || 'N/A'),
        status: String(item.status || 'RECORDED'),
        createdAt: new Date().toISOString().slice(0, 10)
      };
      state.records = [rec, ...(state.records || [])];
      write(state);
      return rec;
    }
  };
}