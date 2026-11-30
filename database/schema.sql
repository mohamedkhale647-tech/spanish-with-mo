-- PLANNED relational model (requested by the owner). NOT used by the live site.
-- The live site is static (surge.sh) and stores data in Firebase Firestore.
-- Schema only. No student data belongs in this repository.

CREATE TABLE students (
  id INT PRIMARY KEY,
  name VARCHAR(100),
  level VARCHAR(10),        -- A1, A2, B1
  group_id INT,
  join_date DATE
);

CREATE TABLE sessions (
  id INT PRIMARY KEY,
  level VARCHAR(10),
  date DATE,
  topic VARCHAR(200),
  attendance INT
);

CREATE TABLE progress (
  student_id INT,
  session_id INT,
  understood BOOLEAN,
  score INT,
  date DATE,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (session_id) REFERENCES sessions(id)
);

CREATE TABLE expressions (
  id INT PRIMARY KEY,
  level VARCHAR(10),
  spanish TEXT,
  arabic TEXT,
  date DATE
);
