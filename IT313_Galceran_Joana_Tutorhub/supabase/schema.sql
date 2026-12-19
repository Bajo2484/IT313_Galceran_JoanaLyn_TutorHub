
-- =========================================
-- TutorHub Database Schema
-- =========================================

-- Tutoring Sessions
CREATE TABLE sessions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subject TEXT NOT NULL,
  tutor TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  day TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  room TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  seats INT NOT NULL,
  color TEXT NOT NULL
);

ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read sessions"
ON sessions
FOR SELECT
TO anon, authenticated
USING (true);


-- Bookings
CREATE TABLE bookings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL DEFAULT auth.uid()
    REFERENCES auth.users(id),
  session_id BIGINT NOT NULL REFERENCES sessions(id),
  student_id TEXT NOT NULL,
  topic TEXT NOT NULL,
  checked_in BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, session_id)
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;


-- Starter Data
INSERT INTO sessions
(subject, tutor, category, day, start_time, end_time,
 room, lat, lng, seats, color, description)
VALUES
('Data Structures', 'Ana Cruz, BSIT 4', 'Programming',
 'Mon', '15:00', '16:30', 'ICT Building, Lab 2',
 8.4542, 124.6319, 5, '#2563EB',
 'Linked lists, stacks, queues, and trees, with worked exercises.'),

('Calculus 1', 'Miguel Santos, BSCE 3', 'Math',
 'Mon', '15:30', '17:00', 'Science Hall, Room 201',
 8.4549, 124.6325, 8, '#7C3AED',
 'Limits, derivatives, and practice for the long exam.'),

('Web Development', 'Lea Ramos, BSIT 3', 'Programming',
 'Tue', '13:00', '14:30', 'ICT Building, Lab 1',
 8.4542, 124.6319, 6, '#0891B2',
 'HTML, CSS, and JavaScript basics for your first website.'),

('General Physics', 'Carlo Reyes, BSEE 4', 'Science',
 'Wed', '10:00', '11:30', 'Science Hall, Room 105',
 8.4549, 124.6325, 4, '#16A34A',
 'Kinematics and forces, one problem set at a time.'),

('Technical Writing', 'Bea Lim, BSEd 4', 'Languages',
 'Thu', '16:00', '17:00', 'Library, Study Hall B',
 8.4536, 124.6312, 10, '#EA580C',
 'Reports, citations, and clear sentences for capstone papers.'),

('Accounting Basics', 'Paolo Tan, BSBA 3', 'Business',
 'Fri', '09:00', '10:30', 'Business Hall, Room 3',
 8.4531, 124.6330, 6, '#CA8A04',
 'Debits, credits, and the accounting cycle with sample entries.'),

('Discrete Math', 'Nina Flores, BSCS 4', 'Math',
 'Fri', '14:00', '15:30', 'Science Hall, Room 201',
 8.4549, 124.6325, 5, '#DB2777',
 'Logic, sets, and proofs with step-by-step solutions.'),

('Database Systems', 'Ivan Garcia, BSIT 4', 'Programming',
 'Sat', '08:00', '10:00', 'ICT Building, Lab 3',
 8.4542, 124.6319, 7, '#DC2626',
 'ER diagrams, normalization, and SQL queries for your project.');
