import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { refresh } from './fragment.mjs';

const directory = mkdtempSync(join(tmpdir(), 'campus-test-'));
const source = new DatabaseSync(join(directory, 'campus.sqlite'));
function check(label, expected) {
  const db = refresh(directory);
  try {
    const ids = ['van', 'tor', 'pending'].map(site =>
      db.prepare(`SELECT student_id FROM ${site}.students ORDER BY student_id`).all().map(row => row.student_id));
    assert.deepEqual(ids, expected);
    for (const sql of [
      'SELECT * FROM main.students EXCEPT SELECT * FROM reconstructed',
      'SELECT * FROM reconstructed EXCEPT SELECT * FROM main.students',
      'SELECT student_id FROM reconstructed GROUP BY student_id HAVING COUNT(*) > 1'
    ]) assert.deepEqual(db.prepare(sql).all(), []);
    console.log(`PASS ${label}: ${ids.map(group => group.length).join(' / ')} (Vancouver / Toronto / pending)`);
  } finally {
    db.close();
  }
}
const van = [101,102,103,104,105,106,107];
const tor = [108,109,110,111,112,113,114];
try {
  source.exec(readFileSync(new URL('./students.sql', import.meta.url), 'utf8'));
  check('baseline', [van, tor, []]);
  const audit = refresh(directory);
  try {
    audit.exec('BEGIN');
    for (const [target, id] of [['van', 108], ['tor', 101]]) {
      assert.throws(() => audit.prepare(
        `INSERT INTO ${target}.students SELECT * FROM main.students WHERE student_id = ?`
      ).run(id), /CHECK constraint failed/);
    }
    audit.exec('ROLLBACK');
    console.log('PASS placement challenge: both cross-campus inserts rejected');
  } finally {
    audit.close();
  }
  source.prepare('INSERT INTO students VALUES (?, ?, ?)').run(115, 'Robin Park', null);
  check('pending admission', [van, tor, [115]]);
  source.exec("UPDATE students SET campus = 'Toronto' WHERE student_id = 115");
  check('assignment', [van, [...tor,115], []]);
  check('repeated refresh', [van, [...tor,115], []]);
} finally {
  source.close();
  rmSync(directory, {recursive: true, force: true});
}
