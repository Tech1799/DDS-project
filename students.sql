CREATE TABLE IF NOT EXISTS students (
    student_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    campus TEXT CHECK (campus IS NULL OR campus IN ('Vancouver', 'Toronto'))
);

-- NULL represents a pending assignment. All 14 baseline students have a campus.
INSERT INTO students (student_id, name, campus) VALUES
    (101, 'Mira Alder', 'Vancouver'),
    (102, 'Jalen Brooks', 'Vancouver'),
    (103, 'Anika Vale', 'Vancouver'),
    (104, 'Theo Mercer', 'Vancouver'),
    (105, 'Priya Lake', 'Vancouver'),
    (106, 'Emil Rowan', 'Vancouver'),
    (107, 'Nora Finch', 'Vancouver'),
    (108, 'Kai Linden', 'Toronto'),
    (109, 'Imani Reed', 'Toronto'),
    (110, 'Ravi Hale', 'Toronto'),
    (111, 'Leila Moss', 'Toronto'),
    (112, 'Owen Birch', 'Toronto'),
    (113, 'Tara Wren', 'Toronto'),
    (114, 'Luca Ash', 'Toronto')
ON CONFLICT(student_id) DO NOTHING;
