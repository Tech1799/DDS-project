-- Run on a connection to the source with van, tor, and pending attached.
CREATE TABLE IF NOT EXISTS van.students (
  student_id INTEGER PRIMARY KEY, name TEXT NOT NULL,
  campus TEXT NOT NULL CHECK (campus = 'Vancouver')
);
CREATE TABLE IF NOT EXISTS tor.students (
  student_id INTEGER PRIMARY KEY, name TEXT NOT NULL,
  campus TEXT NOT NULL CHECK (campus = 'Toronto')
);
CREATE TABLE IF NOT EXISTS pending.students (
  student_id INTEGER PRIMARY KEY, name TEXT NOT NULL,
  campus TEXT CHECK (campus IS NULL)
);

-- The destination tables are derived snapshots. Refresh all three together.
DELETE FROM van.students;
DELETE FROM tor.students;
DELETE FROM pending.students;
INSERT INTO van.students SELECT student_id, name, campus FROM main.students WHERE campus = 'Vancouver';
INSERT INTO tor.students SELECT student_id, name, campus FROM main.students WHERE campus = 'Toronto';
INSERT INTO pending.students SELECT student_id, name, campus FROM main.students WHERE campus IS NULL;

CREATE TEMP VIEW IF NOT EXISTS reconstructed AS
SELECT * FROM van.students UNION ALL
SELECT * FROM tor.students UNION ALL
SELECT * FROM pending.students;
