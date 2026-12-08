// Zaxira nusxa: barcha yutuqlarni faylga saqlash va qayta tiklash (telefon almashtirganda).
import { db } from './db';
import { DEFAULTS, loadSettings, type Settings } from './settings';

const TABLES = ['words', 'cards', 'reviews', 'progress', 'mistakes', 'texts', 'days', 'kv'] as const;
type TableName = (typeof TABLES)[number];

export interface Backup { app: 'sayra'; version: 1; createdAt: string; data: Record<TableName, unknown[]> }

export async function exportAll(includeKeys = false): Promise<Backup> {
  const data = {} as Record<TableName, unknown[]>;
  for (const t of TABLES) data[t] = await (db[t] as any).toArray();
  if (!includeKeys) {
    data.kv = (data.kv as { k: string; v: unknown }[]).map((row) =>
      row.k === 'settings' ? { k: 'settings', v: { ...(row.v as Settings), keys: { ...DEFAULTS.keys } } } : row);
  }
  return { app: 'sayra', version: 1, createdAt: new Date().toISOString(), data };
}

export function validateBackup(x: unknown): x is Backup {
  const b = x as Backup;
  return !!b && b.app === 'sayra' && b.version === 1 && !!b.data && TABLES.every((t) => Array.isArray(b.data[t]));
}

/** Zaxiradan tiklash: hozirgi ma’lumotlar o‘rniga yoziladi. Kalitlar zaxirada bo‘lmasa, hozirgilari saqlanib qoladi. */
export async function importAll(b: Backup): Promise<void> {
  if (!validateBackup(b)) throw new Error('Bu Sayra zaxira fayli emas');
  const currentKeys = ((await db.kv.get('settings'))?.v as Settings | undefined)?.keys;
  await db.transaction('rw', TABLES.map((t) => db[t]), async () => {
    for (const t of TABLES) {
      await (db[t] as any).clear();
      let rows = b.data[t];
      if (t === 'kv' && currentKeys) {
        rows = (rows as { k: string; v: any }[]).map((r) => {
          if (r.k !== 'settings') return r;
          const keys = r.v?.keys ?? {};
          const empty = !Object.values(keys).some((k) => typeof k === 'string' && k.trim());
          return empty ? { k: 'settings', v: { ...r.v, keys: currentKeys } } : r;
        });
      }
      await (db[t] as any).bulkPut(rows);
    }
  });
  await loadSettings();
}

export function downloadJson(obj: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(obj)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
