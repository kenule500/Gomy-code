
# 📊 Step 1 - Schema Design (Normalized to 3NF)

Students -----< Enrollments >----- Courses
                |
                |
            Instructors
```

# Constraints (3NF Compliance)

Students:
- student_id: PRIMARY KEY
- name: NOT NULL
- email: UNIQUE, NOT NULL
- age: CHECK (age >= 18)
- enrollment_date: DEFAULT CURRENT_DATE

Instructors:
- instructor_id: PRIMARY KEY
- name: NOT NULL
- department: NOT NULL

Courses:
- course_id: PRIMARY KEY
- title: UNIQUE, NOT NULL
- credits: CHECK (credits BETWEEN 1 AND 6)
- instructor_id: FOREIGN KEY → Instructors, NOT NULL

Enrollments:
- enrollment_id: PRIMARY KEY
- student_id: FOREIGN KEY → Students, NOT NULL
- course_id: FOREIGN KEY → Courses, NOT NULL
- grade: CHECK (grade IN ('A','B','C','D','F','W'))
- enrollment_date: DEFAULT CURRENT_DATE
- UNIQUE (`student_id`, `course_id`) — prevents duplicate enrollment

Normalization Notes:
- 1NF: All attributes are atomic (no repeating groups).
- 2NF: All non-key attributes fully depend on the primary key (no partial dependencies). Courses depend on `course_id`, not on `instructor_id`.
- 3NF: No transitive dependencies. Instructor details are stored separately, linked via foreign key.

---

# Step 2 - SQL Table Creation (PostgreSQL)

```sql
-- Create Students table
CREATE TABLE Students (
    student_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    age INT CHECK (age >= 18),
    enrollment_date DATE DEFAULT CURRENT_DATE
);

-- Create Instructors table
CREATE TABLE Instructors (
    instructor_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    hire_date DATE DEFAULT CURRENT_DATE
);

-- Create Courses table
CREATE TABLE Courses (
    course_id SERIAL PRIMARY KEY,
    title VARCHAR(200) UNIQUE NOT NULL,
    credits INT CHECK (credits BETWEEN 1 AND 6),
    instructor_id INT NOT NULL,
    FOREIGN KEY (instructor_id) REFERENCES Instructors(instructor_id) ON DELETE CASCADE
);

-- Create Enrollments table
CREATE TABLE Enrollments (
    enrollment_id SERIAL PRIMARY KEY,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    grade CHAR(1) CHECK (grade IN ('A','B','C','D','F','W')),
    enrollment_date DATE DEFAULT CURRENT_DATE,
    FOREIGN KEY (student_id) REFERENCES Students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES Courses(course_id) ON DELETE CASCADE,
    UNIQUE (student_id, course_id)  -- Prevents duplicate enrollment
);
```

---

# Step 3 - Insert Sample Data

```sql
-- Insert Instructors
INSERT INTO Instructors (name, department) VALUES
    ('Dr. Jane Smith', 'Computer Science'),
    ('Prof. John Doe', 'Computer Science'),
    ('Dr. Emily Johnson', 'Mathematics');

-- Insert Students
INSERT INTO Students (name, email, age) VALUES
    ('Alice Williams', 'alice@university.edu', 20),
    ('Bob Thompson', 'bob@university.edu', 22),
    ('Carol Davis', 'carol@university.edu', 19);

-- Insert Courses
INSERT INTO Courses (title, credits, instructor_id) VALUES
    ('Database Systems', 3, 1),   -- Dr. Jane Smith
    ('Algorithms', 4, 2),          -- Prof. John Doe
    ('Calculus I', 3, 3);          -- Dr. Emily Johnson

-- Insert Enrollments
INSERT INTO Enrollments (student_id, course_id, grade) VALUES
    (1, 1, 'A'),   -- Alice in Database Systems
    (2, 1, 'B'),   -- Bob in Database Systems
    (1, 2, 'A'),   -- Alice in Algorithms
    (3, 3, 'C');   -- Carol in Calculus I
```

---

# Step 4 - Query Execution

## 1. Retrieve all students enrolled in the course "Database Systems"

```sql
SELECT s.student_id, s.name, s.email, e.grade
FROM Students s
JOIN Enrollments e ON s.student_id = e.student_id
JOIN Courses c ON e.course_id = c.course_id
WHERE c.title = 'Database Systems';
```

## 2. List all courses along with the names of their instructors

```sql
SELECT c.title AS course_title, i.name AS instructor_name, c.credits
FROM Courses c
JOIN Instructors i ON c.instructor_id = i.instructor_id
ORDER BY c.title;
```

## 3. Find students who are not enrolled in any course

```sql
SELECT s.student_id, s.name, s.email
FROM Students s
LEFT JOIN Enrollments e ON s.student_id = e.student_id
WHERE e.enrollment_id IS NULL;
```

## 4. Update the email address of a student

```sql
UPDATE Students
SET email = 'alice.newemail@university.edu'
WHERE student_id = 1;
```

## 5. Delete a course by its ID

```sql
DELETE FROM Courses
WHERE course_id = 3;
```

---

# Verification Queries (Optional)

To verify your data:

```sql
-- View all students
SELECT * FROM Students;

-- View all instructors
SELECT * FROM Instructors;

-- View all courses
SELECT * FROM Courses;

-- View all enrollments with names
SELECT 
    e.enrollment_id,
    s.name AS student_name,
    c.title AS course_title,
    e.grade,
    e.enrollment_date
FROM Enrollments e
JOIN Students s ON e.student_id = s.student_id
JOIN Courses c ON e.course_id = c.course_id;
```
