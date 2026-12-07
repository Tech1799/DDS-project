import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pathToFileURL } from 'node:url';

export function refresh(directory) {
  const db = new DatabaseSync(join(directory, 'campus.sqlite'));
  try {
    for (const [alias, file] of [['van', 'vancouver'], ['tor', 'toronto'], ['pending', 'pending']]) {
      db.prepare(`ATTACH DATABASE ? AS ${alias}`).run(join(directory, file + '.sqlite'));
    }
    db.exec('BEGIN IMMEDIATE');
    db.exec(readFileSync(new URL('./fragment.sql', import.meta.url), 'utf8'));
    db.exec('COMMIT');
    return db; // Caller owns this connection and its temporary reconstruction view.
  } catch (error) {
    db.close();
    throw error;
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const db = refresh(fileURLToPath(new URL('.', import.meta.url)));
  try {
    console.table(db.prepare('SELECT * FROM reconstructed ORDER BY student_id').all());
  } finally {
    db.close();
  }
}
