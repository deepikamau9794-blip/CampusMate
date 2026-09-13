import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { runMigrations } from './migrate.js';

export async function seedDatabase() {
  console.log('[Seed] Running migrations first...');
  await runMigrations();

  console.log('[Seed] Seeding initial data...');

  // 1. Seed Users
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('Admin@123', salt);
  const librarianPassword = await bcrypt.hash('Library@123', salt);
  const studentPassword = await bcrypt.hash('Student@123', salt);

  // Check if users already exist
  const existingUsers = await query('SELECT count(*) as count FROM users');
  if (parseInt(existingUsers.rows[0].count, 10) > 0) {
    console.log('[Seed] Users table already has data. Skipping user seeding.');
    return;
  }

  // Insert Admin
  const adminRes = await query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    ['Campus Administrator', 'admin@campusmate.edu', adminPassword, 'ADMIN']
  );
  const adminId = adminRes.rows[0].id;

  // Insert Librarian
  const libRes = await query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    ['Dr. Meera Sen (Head Librarian)', 'librarian@campusmate.edu', librarianPassword, 'LIBRARIAN']
  );
  const librarianId = libRes.rows[0].id;

  // Insert Students
  const s1Res = await query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    ['Deepika Kushwaha', 'deepika@campusmate.edu', studentPassword, 'STUDENT']
  );
  const student1Id = s1Res.rows[0].id;

  const s2Res = await query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    ['Alex Patel', 'alex@campusmate.edu', studentPassword, 'STUDENT']
  );
  const student2Id = s2Res.rows[0].id;

  // Student Profiles
  await query(
    `INSERT INTO student_profiles (user_id, college, branch, year_semester, roll_number, phone, bio)
     VALUES 
     ($1, 'National Institute of Technology', 'Computer Science & Engineering', '3rd Year / 6th Sem', 'CSE-2022-042', '+91 9876543210', 'Aspiring software developer passionate about systems, web technologies, and AI.'),
     ($2, 'National Institute of Technology', 'Information Technology', '2nd Year / 4th Sem', 'IT-2023-019', '+91 9876543211', 'Enthusiastic CS learner exploring algorithms and cloud infrastructure.')`,
    [student1Id, student2Id]
  );

  // 2. Seed Departments
  await query(
    `INSERT INTO departments (name, code, contact_email, description)
     VALUES 
     ('IT & Network Support', 'IT-NET', 'it-support@campusmate.edu', 'Handles campus Wi-Fi, lab workstations, network switches, and institutional portal access.'),
     ('Electrical & Power Maintenance', 'ELEC-MAINT', 'power@campusmate.edu', 'Manages power backup, transformer, lighting, air conditioners, and lab equipment power.'),
     ('Civil & Hostel Infrastructure', 'CIVIL-HOSTEL', 'estate@campusmate.edu', 'Responsible for residential buildings, classroom furniture, water piping, and structural maintenance.'),
     ('Library Administration', 'LIB-ADMIN', 'library@campusmate.edu', 'Oversees physical and digital book loans, reading rooms, journal subscriptions, and cataloging.'),
     ('Water & Sanitation', 'WATER-SAN', 'sanitation@campusmate.edu', 'Oversees campus water filtration systems, cleanliness, recycling, and hygiene services.'),
     ('Campus Security & Safety', 'SECURITY', 'security@campusmate.edu', '24/7 security desks, emergency response, surveillance, and entry gate visitor control.'),
     ('Transport & Fleet Services', 'TRANSPORT', 'transport@campusmate.edu', 'College bus schedules, route management, parking allocations, and shuttle services.'),
     ('Laboratory Management', 'LAB-MGMT', 'labs@campusmate.edu', 'Hardware, sensors, mechanical tools, and physics/chemistry lab consumables.')`
  );

  const deptRes = await query('SELECT id, name FROM departments');
  const deptMap = {};
  deptRes.rows.forEach(d => { deptMap[d.name] = d.id; });

  // 3. Seed Books
  const booksData = [
    {
      isbn: '978-0078022159',
      title: 'Database System Concepts (7th Edition)',
      author: 'Abraham Silberschatz, Henry F. Korth, S. Sudarshan',
      category: 'DBMS',
      publisher: 'McGraw-Hill',
      year: 2020,
      total: 8,
      avail: 7,
      shelf: 'CS-A-12',
      desc: 'Fundamental textbook covering relational models, SQL, normalization, transaction processing, indexing, and distributed databases.'
    },
    {
      isbn: '978-1119456339',
      title: 'Operating System Concepts (10th Edition)',
      author: 'Abraham Silberschatz, Peter B. Galvin, Greg Gagne',
      category: 'Operating Systems',
      publisher: 'Wiley',
      year: 2018,
      total: 6,
      avail: 5,
      shelf: 'CS-B-04',
      desc: 'Known as the Dinosaur book; comprehensive guide to processes, threads, CPU scheduling, deadlocks, memory management, and file systems.'
    },
    {
      isbn: '978-0262033848',
      title: 'Introduction to Algorithms (CLRS 3rd Edition)',
      author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein',
      category: 'Data Structures',
      publisher: 'MIT Press',
      year: 2009,
      total: 10,
      avail: 9,
      shelf: 'CS-C-01',
      desc: 'The definitive algorithms reference covering asymptotic analysis, sorting, graph algorithms, dynamic programming, and greedy algorithms.'
    },
    {
      isbn: '978-0133594140',
      title: 'Computer Networking: A Top-Down Approach (7th Edition)',
      author: 'James Kurose, Keith Ross',
      category: 'Computer Networks',
      publisher: 'Pearson',
      year: 2016,
      total: 5,
      avail: 5,
      shelf: 'CS-D-09',
      desc: 'Engaging, principles-first treatment of the Internet protocol stack from the application layer down through transport, network, and link layers.'
    },
    {
      isbn: '978-0132350884',
      title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
      author: 'Robert C. Martin',
      category: 'Software Engineering',
      publisher: 'Prentice Hall',
      year: 2008,
      total: 4,
      avail: 4,
      shelf: 'CS-E-15',
      desc: 'Essential best practices for naming, functions, comments, formatting, error handling, and test-driven development.'
    },
    {
      isbn: '978-0134610993',
      title: 'Artificial Intelligence: A Modern Approach (4th Edition)',
      author: 'Stuart Russell, Peter Norvig',
      category: 'Artificial Intelligence',
      publisher: 'Pearson',
      year: 2020,
      total: 5,
      avail: 5,
      shelf: 'AI-A-02',
      desc: 'Standard university textbook for intelligent agents, heuristic search, constraint satisfaction, probabilistic reasoning, and reinforcement learning.'
    },
    {
      isbn: '978-0387310732',
      title: 'Pattern Recognition and Machine Learning',
      author: 'Christopher M. Bishop',
      category: 'Machine Learning',
      publisher: 'Springer',
      year: 2006,
      total: 4,
      avail: 4,
      shelf: 'AI-B-07',
      desc: 'Rigorous introduction to statistical machine learning, Bayesian networks, linear regression, kernels, and mixture models.'
    },
    {
      isbn: '978-0596007126',
      title: 'Head First Design Patterns',
      author: 'Eric Freeman, Elisabeth Robson',
      category: 'Object-Oriented Programming',
      publisher: 'O Reilly',
      year: 2004,
      total: 5,
      avail: 5,
      shelf: 'CS-E-03',
      desc: 'Visual, scenario-driven guide to Factory, Observer, Decorator, Singleton, Strategy, and other Gang-of-Four design patterns.'
    },
    {
      isbn: '978-0131103627',
      title: 'The C Programming Language (2nd Edition)',
      author: 'Brian W. Kernighan, Dennis M. Ritchie',
      category: 'C/C++',
      publisher: 'Prentice Hall',
      year: 1988,
      total: 7,
      avail: 7,
      shelf: 'PR-A-01',
      desc: 'The classic canonical text on C programming written by the creators of the language.'
    },
    {
      isbn: '978-1492051367',
      title: 'Fluent Python: Clear, Concise, and Effective Programming',
      author: 'Luciano Ramalho',
      category: 'Python',
      publisher: 'O Reilly',
      year: 2021,
      total: 6,
      avail: 6,
      shelf: 'PR-B-06',
      desc: 'In-depth exploration of Python data models, generators, coroutines, metaprogramming, and concurrency.'
    },
    {
      isbn: '978-0128000564',
      title: 'Digital Design and Computer Architecture',
      author: 'David Harris, Sarah Harris',
      category: 'Digital Electronics',
      publisher: 'Morgan Kaufmann',
      year: 2012,
      total: 4,
      avail: 4,
      shelf: 'EC-A-11',
      desc: 'Takes students from logic gates, transistors, and Verilog HDL through building a working MIPS microprocessor.'
    },
    {
      isbn: '978-8174091955',
      title: 'Higher Engineering Mathematics (44th Edition)',
      author: 'Dr. B.S. Grewal',
      category: 'Engineering Mathematics',
      publisher: 'Khanna Publishers',
      year: 2017,
      total: 12,
      avail: 12,
      shelf: 'MATH-A-01',
      desc: 'Comprehensive engineering mathematics covering linear algebra, calculus, vector analysis, Fourier transforms, and numerical methods.'
    }
  ];

  for (const b of booksData) {
    await query(
      `INSERT INTO books (isbn, title, author, category, publisher, publication_year, total_copies, available_copies, shelf_location, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (isbn) DO NOTHING`,
      [b.isbn, b.title, b.author, b.category, b.publisher, b.year, b.total, b.avail, b.shelf, b.desc]
    );
  }

  // 4. Seed Complaints
  const itDeptId = deptMap['IT & Network Support'] || null;
  const elecDeptId = deptMap['Electrical & Power Maintenance'] || null;
  const waterDeptId = deptMap['Water & Sanitation'] || null;

  const c1 = await query(
    `INSERT INTO complaints 
     (student_id, title, description, category, location, priority, status, department_id, ai_category, ai_priority, ai_department, ai_summary)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
    [
      student1Id,
      'High-speed Wi-Fi router in CSE Lab 302 not assigning IP addresses',
      'Students attending the Database and Networks lab session are unable to access GitHub or campus intranet. The router indicator light is blinking red since yesterday morning.',
      'Internet/Wi-Fi',
      'Block C, 3rd Floor, Lab 302',
      'HIGH',
      'IN_PROGRESS',
      itDeptId,
      'Internet/Wi-Fi',
      'HIGH',
      'IT & Network Support',
      'DHCP and gateway connectivity outage affecting 45 students in CSE Lab 302.'
    ]
  );
  const c1Id = c1.rows[0].id;

  // Timeline for c1
  await query(
    `INSERT INTO complaint_updates (complaint_id, updated_by, status_from, status_to, remarks)
     VALUES 
     ($1, $2, 'SUBMITTED', 'ASSIGNED', 'Complaint reviewed by Admin and assigned to IT Network engineering team.'),
     ($1, $2, 'ASSIGNED', 'IN_PROGRESS', 'Technician dispatched to replace the PoE switch and reconfigure the VLAN gateway.')`,
    [c1Id, adminId]
  );

  const c2 = await query(
    `INSERT INTO complaints 
     (student_id, title, description, category, location, priority, status, department_id, ai_category, ai_priority, ai_department, ai_summary)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
    [
      student2Id,
      'Split Air Conditioner unit leaking water onto server rack in Lab 105',
      'Condensation pipe appears blocked and water is dripping near electrical power strips. Potential fire or equipment damage hazard.',
      'Laboratory',
      'Block A, Ground Floor, Lab 105',
      'HIGH',
      'ASSIGNED',
      elecDeptId,
      'Laboratory',
      'HIGH',
      'Electrical & Power Maintenance',
      'Water condensation leak above electrical equipment in Lab 105 requiring urgent electrical/drainage maintenance.'
    ]
  );
  const c2Id = c2.rows[0].id;

  await query(
    `INSERT INTO complaint_updates (complaint_id, updated_by, status_from, status_to, remarks)
     VALUES ($1, $2, 'SUBMITTED', 'ASSIGNED', 'Flagged as high priority due to electrical equipment proximity. Scheduled for immediate maintenance.')`,
    [c2Id, adminId]
  );

  const c3 = await query(
    `INSERT INTO complaints 
     (student_id, title, description, category, location, priority, status, department_id, ai_category, ai_priority, ai_department, ai_summary)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
    [
      student1Id,
      'Drinking water purifier filter replacement overdue',
      'The UV/RO filter unit on Hostel Block B second floor is showing red service alert light and water taste is salty.',
      'Water',
      'Hostel Block B, 2nd Floor Corridor',
      'MEDIUM',
      'RESOLVED',
      waterDeptId,
      'Water',
      'MEDIUM',
      'Water & Sanitation',
      'RO water purification cartridge replacement required on 2nd floor of Hostel Block B.'
    ]
  );
  const c3Id = c3.rows[0].id;

  await query(
    `INSERT INTO complaint_updates (complaint_id, updated_by, status_from, status_to, remarks)
     VALUES 
     ($1, $2, 'SUBMITTED', 'IN_PROGRESS', 'Work order generated for RO cartridge replacement.'),
     ($1, $2, 'IN_PROGRESS', 'RESOLVED', 'RO candle and sediment filter replaced. TDS verified at 120 ppm. Purifier fully operational.')`,
    [c3Id, adminId]
  );

  // 5. Seed Book Issue
  const dbmsBook = await query("SELECT id FROM books WHERE isbn = '978-0078022159'");
  const osBook = await query("SELECT id FROM books WHERE isbn = '978-1119456339'");

  if (dbmsBook.rows.length > 0) {
    const dueIn5Days = new Date();
    dueIn5Days.setDate(dueIn5Days.getDate() + 7);

    await query(
      `INSERT INTO book_issues (student_id, book_id, issue_date, due_date, status, issued_by_id)
       VALUES ($1, $2, CURRENT_TIMESTAMP, $3, 'ISSUED', $4)`,
      [student1Id, dbmsBook.rows[0].id, dueIn5Days.toISOString(), librarianId]
    );

    // Decrement available copies
    await query("UPDATE books SET available_copies = available_copies - 1 WHERE id = $1", [dbmsBook.rows[0].id]);
  }

  if (osBook.rows.length > 0) {
    const pastIssue = new Date();
    pastIssue.setDate(pastIssue.getDate() - 20);
    const pastDue = new Date();
    pastDue.setDate(pastDue.getDate() - 6);
    const pastReturn = new Date();
    pastReturn.setDate(pastReturn.getDate() - 5);

    await query(
      `INSERT INTO book_issues (student_id, book_id, issue_date, due_date, return_date, fine_amount, status, issued_by_id, returned_by_id)
       VALUES ($1, $2, $3, $4, $5, 0.00, 'RETURNED', $6, $6)`,
      [student1Id, osBook.rows[0].id, pastIssue.toISOString(), pastDue.toISOString(), pastReturn.toISOString(), librarianId]
    );
  }

  // 6. Seed Practice Questions
  const questions = [
    {
      subject: 'DBMS',
      topic: 'Normalization',
      difficulty: 'Medium',
      question_type: 'MCQ',
      question_text: 'Which normal form eliminates transitive functional dependency between non-prime attributes and candidate keys?',
      options: JSON.stringify(['First Normal Form (1NF)', 'Second Normal Form (2NF)', 'Third Normal Form (3NF)', 'Boyce-Codd Normal Form (BCNF)']),
      correct_answer: 'Third Normal Form (3NF)',
      explanation: '3NF requires that the relation is in 2NF and no non-prime attribute is transitively dependent on any candidate key (X -> A holds only if X is a superkey or A is a prime attribute).'
    },
    {
      subject: 'DBMS',
      topic: 'ACID Properties',
      difficulty: 'Easy',
      question_type: 'MCQ',
      question_text: 'Which property of a database transaction guarantees that either all of the database operations occur or none occur?',
      options: JSON.stringify(['Atomicity', 'Consistency', 'Isolation', 'Durability']),
      correct_answer: 'Atomicity',
      explanation: 'Atomicity ensures the all-or-nothing execution principle for transactions using undo/redo logging.'
    },
    {
      subject: 'Operating Systems',
      topic: 'Deadlocks',
      difficulty: 'Medium',
      question_type: 'Conceptual Question',
      question_text: 'List the four Coffman conditions necessary for a system deadlock to occur and briefly explain Mutual Exclusion.',
      options: '[]',
      correct_answer: 'The four Coffman conditions are: 1. Mutual Exclusion, 2. Hold and Wait, 3. No Preemption, 4. Circular Wait. Mutual exclusion means at least one non-shareable resource must be held by only one process at a time.',
      explanation: 'All four conditions must hold simultaneously for a deadlock to exist. Breaking even one condition prevents deadlock.'
    },
    {
      subject: 'Data Structures',
      topic: 'Binary Search Trees',
      difficulty: 'Easy',
      question_type: 'MCQ',
      question_text: 'What is the worst-case time complexity of searching for an element in an un-balanced Binary Search Tree (BST) of n elements?',
      options: JSON.stringify(['O(1)', 'O(log n)', 'O(n)', 'O(n log n)']),
      correct_answer: 'O(n)',
      explanation: 'If the elements were inserted in sorted order, the BST degenerates into a linked list (skewed tree), causing worst-case search complexity of O(n).'
    },
    {
      subject: 'Computer Networks',
      topic: 'Transport Layer Protocols',
      difficulty: 'Medium',
      question_type: 'MCQ',
      question_text: 'Which mechanism is used by TCP to establish a reliable full-duplex connection before transmitting application data?',
      options: JSON.stringify(['Two-way handshake', 'Three-way handshake (SYN, SYN-ACK, ACK)', 'Sliding window handshake', 'Selective Repeat']),
      correct_answer: 'Three-way handshake (SYN, SYN-ACK, ACK)',
      explanation: 'TCP uses the three-way handshake: Client sends SYN, Server replies with SYN-ACK, and Client sends ACK with initial sequence numbers exchanged.'
    }
  ];

  for (const q of questions) {
    await query(
      `INSERT INTO practice_questions (subject, topic, difficulty, question_type, question_text, options, correct_answer, explanation)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [q.subject, q.topic, q.difficulty, q.question_type, q.question_text, q.options, q.correct_answer, q.explanation]
    );
  }

  // Seed sample practice attempt
  const q1 = await query("SELECT id FROM practice_questions LIMIT 1");
  if (q1.rows.length > 0) {
    await query(
      `INSERT INTO practice_attempts (student_id, question_id, student_answer, is_correct, score, feedback, improvement_tip)
       VALUES ($1, $2, 'Third Normal Form (3NF)', true, 10, 'Excellent! You correctly identified the definition of 3NF eliminating transitive dependencies.', 'Review BCNF next to understand scenarios where LHS of functional dependency is not a candidate key.')`,
      [student1Id, q1.rows[0].id]
    );
  }

  console.log('[Seed] Database populated successfully with rich default college data.');
}

// Allow direct execution: node src/db/seed.js
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase()
    .then(() => {
      console.log('[Seed] Seeding completed.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}
