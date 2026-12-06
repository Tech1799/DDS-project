import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const db = new DatabaseSync(fileURLToPath(new URL('./campus.sqlite', import.meta.url)));
try {
  db.exec('BEGIN IMMEDIATE');
  db.exec(readFileSync(new URL('./students.sql', import.meta.url), 'utf8'));
  db.exec('COMMIT');
  console.table(db.prepare('SELECT * FROM students ORDER BY student_id').all());
  console.table(db.prepare(`
    SELECT campus, COUNT(*) AS student_count
    FROM students GROUP BY campus ORDER BY campus
  `).all());
} finally {
  db.close(); // SQLite rolls back an unfinished transaction on close.
}
