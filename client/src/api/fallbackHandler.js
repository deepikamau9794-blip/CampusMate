// Client-side fallback database and API emulator for CampusMate
// Matches exact Express backend REST API response schemas so static deployments (e.g., Vercel) work identically.

const STORAGE_KEYS = {
  USERS: "campusmate_cm_users_v2",
  CURRENT_USER: "campusmate_user",
  TOKEN: "campusmate_token",
  COMPLAINTS: "campusmate_cm_complaints_v2",
  BOOKS: "campusmate_cm_books_v2",
  LOANS: "campusmate_cm_loans_v2",
  RESUMES: "campusmate_cm_resumes_v2",
  STUDY_SESSIONS: "campusmate_cm_study_sessions_v2",
  PRACTICE_STATS: "campusmate_cm_practice_stats_v2",
};

function getStorage(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (e) {
    return fallback;
  }
}

function setStorage(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.warn("localStorage setItem failed", e);
  }
}

function normalizeUser(raw) {
  if (!raw) return null;
  return {
    id: raw.id || "usr_" + Date.now(),
    fullName: raw.fullName || raw.full_name || raw.name || "Student User",
    email: raw.email || "student@campusmate.edu",
    role: raw.role || "STUDENT",
    avatarUrl: raw.avatarUrl || raw.avatar_url || "",
    college: raw.college || raw.college_name || localStorage.getItem("campusmate_college_name") || "National Institute of Technology",
    branch: raw.branch || "Computer Science & Engineering",
    yearSemester: raw.yearSemester || raw.year_semester || raw.year || "3rd Year / 6th Sem",
    rollNumber: raw.rollNumber || raw.roll_number || "CSE-2023-042",
    phone: raw.phone || "+91 9876543210",
    bio: raw.bio || ""
  };
}

const DEFAULT_DEPARTMENTS = [
  { id: 1, name: "IT & Network Support", code: "IT-NET", contact_email: "it-support@campusmate.edu", description: "Handles campus Wi-Fi, lab workstations, network switches, and institutional portal access." },
  { id: 2, name: "Electrical & Power Maintenance", code: "ELEC-MAINT", contact_email: "power@campusmate.edu", description: "Manages power backup, transformers, lighting, air conditioners, and lab equipment power." },
  { id: 3, name: "Civil & Hostel Infrastructure", code: "CIVIL-HOSTEL", contact_email: "estate@campusmate.edu", description: "Responsible for residential buildings, classroom furniture, and structural maintenance." },
  { id: 4, name: "Library Administration", code: "LIB-ADMIN", contact_email: "library@campusmate.edu", description: "Oversees physical and digital book loans, reading rooms, and cataloging." },
  { id: 5, name: "Water & Sanitation", code: "WATER-SAN", contact_email: "sanitation@campusmate.edu", description: "Oversees campus water filtration systems, cleanliness, and hygiene services." },
  { id: 6, name: "Campus Security & Safety", code: "SECURITY", contact_email: "security@campusmate.edu", description: "24/7 security desks, emergency response, surveillance, and entry gate control." },
  { id: 7, name: "Transport & Fleet Services", code: "TRANSPORT", contact_email: "transport@campusmate.edu", description: "College bus schedules, route management, and shuttle services." },
  { id: 8, name: "Laboratory Management", code: "LAB-MGMT", contact_email: "labs@campusmate.edu", description: "Lab hardware, sensors, workstations, and laboratory consumables." },
];

const DEFAULT_BOOKS = [
  {
    id: 1,
    isbn: "978-0078022159",
    title: "Database System Concepts (7th Edition)",
    author: "Abraham Silberschatz, Henry F. Korth, S. Sudarshan",
    category: "DBMS",
    publisher: "McGraw-Hill",
    publication_year: 2020,
    total_copies: 8,
    available_copies: 7,
    shelf_location: "CS-A-12",
    description: "Fundamental textbook covering relational models, SQL, normalization, transaction processing, indexing, and distributed databases."
  },
  {
    id: 2,
    isbn: "978-1119456339",
    title: "Operating System Concepts (10th Edition)",
    author: "Abraham Silberschatz, Peter B. Galvin, Greg Gagne",
    category: "Operating Systems",
    publisher: "Wiley",
    publication_year: 2018,
    total_copies: 6,
    available_copies: 5,
    shelf_location: "CS-B-04",
    description: "Comprehensive guide to processes, threads, CPU scheduling, deadlocks, memory management, and file systems."
  },
  {
    id: 3,
    isbn: "978-0262033848",
    title: "Introduction to Algorithms (CLRS 3rd Edition)",
    author: "Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest",
    category: "Data Structures",
    publisher: "MIT Press",
    publication_year: 2009,
    total_copies: 10,
    available_copies: 9,
    shelf_location: "CS-C-01",
    description: "Definitive algorithms reference covering asymptotic analysis, sorting, graph algorithms, and dynamic programming."
  },
  {
    id: 4,
    isbn: "978-0133594140",
    title: "Computer Networking: A Top-Down Approach (7th Edition)",
    author: "James Kurose, Keith Ross",
    category: "Computer Networks",
    publisher: "Pearson",
    publication_year: 2016,
    total_copies: 5,
    available_copies: 5,
    shelf_location: "CS-D-09",
    description: "Principles-first treatment of the Internet protocol stack from application layer down through transport and network layers."
  },
  {
    id: 5,
    isbn: "978-0132350884",
    title: "Clean Code: A Handbook of Agile Software Craftsmanship",
    author: "Robert C. Martin",
    category: "Software Engineering",
    publisher: "Prentice Hall",
    publication_year: 2008,
    total_copies: 4,
    available_copies: 4,
    shelf_location: "CS-E-15",
    description: "Essential best practices for naming, functions, refactoring, error handling, and test-driven development."
  },
  {
    id: 6,
    isbn: "978-1492051367",
    title: "Fluent Python: Clear, Concise, and Effective Programming",
    author: "Luciano Ramalho",
    category: "Python",
    publisher: "O'Reilly",
    publication_year: 2021,
    total_copies: 6,
    available_copies: 6,
    shelf_location: "PR-B-06",
    description: "In-depth exploration of Python data models, generators, coroutines, and concurrency."
  },
  {
    id: 7,
    isbn: "978-0134610993",
    title: "Artificial Intelligence: A Modern Approach (4th Edition)",
    author: "Stuart Russell, Peter Norvig",
    category: "Artificial Intelligence",
    publisher: "Pearson",
    publication_year: 2020,
    total_copies: 5,
    available_copies: 5,
    shelf_location: "AI-A-02",
    description: "Standard university textbook for intelligent agents, heuristic search, probabilistic reasoning, and machine learning."
  },
  {
    id: 8,
    isbn: "978-0131103627",
    title: "The C Programming Language (2nd Edition)",
    author: "Brian W. Kernighan, Dennis M. Ritchie",
    category: "C/C++",
    publisher: "Prentice Hall",
    publication_year: 1988,
    total_copies: 7,
    available_copies: 7,
    shelf_location: "PR-A-01",
    description: "Canonical text on C programming covering pointers, memory allocation, and systems fundamentals."
  }
];

const ENGINEERING_SUBJECTS = [
  "DBMS",
  "Operating Systems",
  "Data Structures",
  "Computer Networks",
  "C/C++",
  "Python",
  "Object-Oriented Programming",
  "Software Engineering",
  "Computer Organization and Architecture",
  "Artificial Intelligence",
  "Machine Learning",
  "Engineering Mathematics",
  "Engineering Physics",
  "Engineering Chemistry",
  "Digital Electronics"
];

const DEFAULT_QUESTIONS = [
  {
    id: 1,
    subject: "DBMS",
    topic: "Normalization",
    difficulty: "Medium",
    question_type: "MCQ",
    question_text: "Which normal form eliminates transitive functional dependency between non-prime attributes and candidate keys?",
    options: ["First Normal Form (1NF)", "Second Normal Form (2NF)", "Third Normal Form (3NF)", "Boyce-Codd Normal Form (BCNF)"],
    correct_answer: "Third Normal Form (3NF)",
    explanation: "3NF requires that the relation is in 2NF and no non-prime attribute is transitively dependent on any candidate key."
  },
  {
    id: 2,
    subject: "DBMS",
    topic: "ACID Properties",
    difficulty: "Easy",
    question_type: "MCQ",
    question_text: "Which ACID property guarantees that either all database operations in a transaction complete or none occur?",
    options: ["Atomicity", "Consistency", "Isolation", "Durability"],
    correct_answer: "Atomicity",
    explanation: "Atomicity ensures the all-or-nothing execution principle using undo/redo write-ahead logs."
  },
  {
    id: 3,
    subject: "Operating Systems",
    topic: "Deadlocks",
    difficulty: "Medium",
    question_type: "Conceptual Question",
    question_text: "List the four Coffman conditions necessary for a system deadlock to occur.",
    options: [],
    correct_answer: "Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.",
    explanation: "Breaking any single Coffman condition prevents system deadlock."
  },
  {
    id: 4,
    subject: "Data Structures",
    topic: "Binary Search Trees",
    difficulty: "Easy",
    question_type: "MCQ",
    question_text: "What is the worst-case time complexity of searching in an unbalanced Binary Search Tree (BST) of n nodes?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    correct_answer: "O(n)",
    explanation: "Inserting sorted keys creates a skewed tree (degenerating into a linked list) of height n."
  },
  {
    id: 5,
    subject: "Computer Networks",
    topic: "Transport Layer",
    difficulty: "Medium",
    question_type: "MCQ",
    question_text: "Which mechanism does TCP use to establish a reliable connection before data transfer?",
    options: ["Two-way handshake", "Three-way handshake (SYN, SYN-ACK, ACK)", "Sliding window", "Selective Repeat"],
    correct_answer: "Three-way handshake (SYN, SYN-ACK, ACK)",
    explanation: "TCP exchanges initial sequence numbers via SYN, SYN-ACK, and ACK."
  },
  {
    id: 6,
    subject: "C/C++",
    topic: "Memory Management",
    difficulty: "Medium",
    question_type: "MCQ",
    question_text: "Which operator/function dynamically allocates zero-initialized memory in C?",
    options: ["malloc()", "calloc()", "realloc()", "sizeof()"],
    correct_answer: "calloc()",
    explanation: "calloc(count, size) allocates contiguous memory and initializes all bytes to zero."
  },
  {
    id: 7,
    subject: "Python",
    topic: "Data Types",
    difficulty: "Easy",
    question_type: "MCQ",
    question_text: "Which built-in Python collection type is immutable once created?",
    options: ["list", "dict", "set", "tuple"],
    correct_answer: "tuple",
    explanation: "Tuples are ordered and immutable; lists, sets, and dictionaries are mutable."
  }
];

function initDefaults() {
  if (!localStorage.getItem(STORAGE_KEYS.BOOKS)) {
    setStorage(STORAGE_KEYS.BOOKS, DEFAULT_BOOKS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.COMPLAINTS)) {
    const t1 = new Date(Date.now() - 3600 * 1000 * 48).toISOString();
    const t2 = new Date(Date.now() - 3600 * 1000 * 24).toISOString();
    const t3 = new Date(Date.now() - 3600 * 1000 * 12).toISOString();
    const t4 = new Date(Date.now() - 3600 * 1000 * 72).toISOString();
    setStorage(STORAGE_KEYS.COMPLAINTS, [
      {
        id: 101,
        title: "High-speed Wi-Fi router in CSE Lab 302 not assigning IP addresses",
        description: "Students attending the Database and Networks lab session are unable to access campus intranet or GitHub.",
        category: "Internet/Wi-Fi",
        priority: "HIGH",
        status: "IN_PROGRESS",
        location: "Block C, 3rd Floor, Lab 302",
        department_id: 1,
        department_name: "IT & Network Support",
        department_email: "it-support@campusmate.edu",
        student_name: "Student User",
        ai_summary: "DHCP and gateway connectivity outage affecting students in CSE Lab 302.",
        created_at: t1,
        updated_at: t3,
        timeline: [
          { id: 1, status_from: null, status_to: "SUBMITTED", remarks: "Complaint submitted by student and queued for review.", created_at: t1, updater_name: "Student User", updater_role: "STUDENT" },
          { id: 2, status_from: "SUBMITTED", status_to: "ASSIGNED", remarks: "Assigned to IT & Network Support team.", created_at: t2, updater_name: "Campus Administrator", updater_role: "ADMIN" },
          { id: 3, status_from: "ASSIGNED", status_to: "IN_PROGRESS", remarks: "Technician dispatched to inspect PoE switch and VLAN gateway.", created_at: t3, updater_name: "Campus Administrator", updater_role: "ADMIN" }
        ]
      },
      {
        id: 102,
        title: "Drinking water purifier filter replacement overdue",
        description: "The RO filter unit on Hostel Block B second floor is showing a red service alert indicator.",
        category: "Water",
        priority: "MEDIUM",
        status: "RESOLVED",
        location: "Hostel Block B, 2nd Floor",
        department_id: 5,
        department_name: "Water & Sanitation",
        department_email: "sanitation@campusmate.edu",
        student_name: "Student User",
        ai_summary: "RO water purification cartridge replacement required on Hostel Block B.",
        created_at: t4,
        updated_at: t2,
        timeline: [
          { id: 4, status_from: null, status_to: "SUBMITTED", remarks: "Complaint submitted by student.", created_at: t4, updater_name: "Student User", updater_role: "STUDENT" },
          { id: 5, status_from: "SUBMITTED", status_to: "RESOLVED", remarks: "RO candle and sediment filter replaced and TDS verified.", created_at: t2, updater_name: "Campus Administrator", updater_role: "ADMIN" }
        ]
      }
    ]);
  }
  if (!localStorage.getItem(STORAGE_KEYS.LOANS)) {
    const dueSoon = new Date();
    dueSoon.setDate(dueSoon.getDate() + 7);
    const pastIssue = new Date();
    pastIssue.setDate(pastIssue.getDate() - 20);
    const pastDue = new Date();
    pastDue.setDate(pastDue.getDate() - 6);
    const pastReturn = new Date();
    pastReturn.setDate(pastReturn.getDate() - 5);

    setStorage(STORAGE_KEYS.LOANS, [
      {
        id: 1,
        book_id: 1,
        isbn: "978-0078022159",
        title: "Database System Concepts (7th Edition)",
        author: "Abraham Silberschatz, Henry F. Korth, S. Sudarshan",
        category: "DBMS",
        shelf_location: "CS-A-12",
        issue_date: new Date(Date.now() - 3600 * 1000 * 24 * 7).toISOString(),
        due_date: dueSoon.toISOString(),
        return_date: null,
        fine_amount: 0,
        status: "ISSUED",
        student_name: "Student User",
        student_email: "student@campusmate.edu"
      },
      {
        id: 2,
        book_id: 2,
        isbn: "978-1119456339",
        title: "Operating System Concepts (10th Edition)",
        author: "Abraham Silberschatz, Peter B. Galvin, Greg Gagne",
        category: "Operating Systems",
        shelf_location: "CS-B-04",
        issue_date: pastIssue.toISOString(),
        due_date: pastDue.toISOString(),
        return_date: pastReturn.toISOString(),
        fine_amount: 0,
        status: "RETURNED",
        student_name: "Student User",
        student_email: "student@campusmate.edu"
      }
    ]);
  }
}

function enrichLoan(loan) {
  const now = new Date();
  const due = new Date(loan.due_date);
  let liveFine = parseFloat(loan.fine_amount || 0);
  let isOverdue = false;
  if (loan.status === "ISSUED" && now > due) {
    isOverdue = true;
    const diffDays = Math.ceil(Math.abs(now - due) / (1000 * 60 * 60 * 24));
    liveFine = diffDays * 10;
  }
  return { ...loan, isOverdue, liveFine };
}

function buildStudyExplanation(subject, question) {
  const qLower = (question || "").toLowerCase();
  if (qLower.includes("normalization") || qLower.includes("normal form")) {
    return {
      simpleExplanation: "Normalization is the systematic process of organizing relational database tables to eliminate redundant data and prevent insert, update, and delete anomalies.",
      detailedExplanation: "Normalization decomposes tables using functional dependencies:\n• 1NF: Ensures atomic attribute values and no repeating groups.\n• 2NF: Eliminates partial dependency on a composite candidate key.\n• 3NF: Eliminates transitive dependencies between non-prime attributes.\n• BCNF: Ensures every determinant X in X -> Y is a superkey.",
      example: "-- Splitting Student_Course(RollNo, CourseID, CourseName) into:\nCREATE TABLE Courses (CourseID VARCHAR(10) PRIMARY KEY, CourseName VARCHAR(100));\nCREATE TABLE Enrollments (RollNo INT, CourseID VARCHAR(10), PRIMARY KEY (RollNo, CourseID));",
      importantPoints: [
        "Higher normal forms prevent data anomalies at the cost of additional JOIN operations.",
        "Most transactional OLTP databases target 3NF or BCNF.",
        "Decompositions must satisfy lossless join and dependency preservation."
      ],
      commonMistakes: [
        "Confusing 2NF (partial dependency) with 3NF (transitive dependency).",
        "Over-normalizing analytics tables where denormalized star schemas are faster."
      ],
      interviewTips: "Interviewers frequently ask: Give an example of a relation that satisfies 3NF but violates BCNF."
    };
  }
  if (qLower.includes("deadlock")) {
    return {
      simpleExplanation: "A deadlock occurs when two or more processes wait indefinitely for resources held by each other, so none can proceed.",
      detailedExplanation: "All four Coffman conditions must hold simultaneously for a deadlock:\n1. Mutual Exclusion: Resource is held non-shareably.\n2. Hold and Wait: Process holds one resource while waiting for another.\n3. No Preemption: Resources cannot be forcibly reclaimed.\n4. Circular Wait: A closed cycle of processes waiting on each other.",
      example: "// Thread 1 locks Mutex A then waits for Mutex B\n// Thread 2 locks Mutex B then waits for Mutex A\n// Fix: Always acquire locks in global order (Mutex A -> Mutex B)",
      importantPoints: [
        "Breaking any single Coffman condition prevents deadlocks.",
        "Banker's Algorithm performs deadlock avoidance via safe-state checks.",
        "Cycle detection on a Resource Allocation Graph identifies single-instance deadlocks."
      ],
      commonMistakes: [
        "Confusing deadlock (permanent block) with starvation (indefinite postponement).",
        "Assuming mutex timeouts prevent deadlocks rather than just recovering from them."
      ],
      interviewTips: "Common question: How does global lock ordering prevent deadlocks? (It eliminates Circular Wait.)"
    };
  }
  return {
    simpleExplanation: `In ${subject}, "${question}" addresses a core engineering concept used to structure reliable, efficient algorithms and systems.`,
    detailedExplanation: `Within ${subject}, ${question} relies on formal architectural boundaries, deterministic state transitions, and measurable space-time complexity tradeoffs.`,
    example: `// Structured ${subject} illustration for: ${question}\nfunction solve(input) {\n  if (!input) return null;\n  return { topic: ${JSON.stringify(question)}, status: "VERIFIED" };\n}`,
    importantPoints: [
      `Understand the core definition and invariants of ${question} in ${subject}.`,
      "Identify best-case, average-case, and worst-case tradeoffs where applicable.",
      "Trace boundary inputs and null/empty edge cases during problem solving."
    ],
    commonMistakes: [
      "Memorizing syntax without tracing state changes step-by-step.",
      "Ignoring boundary conditions in exam pseudocode or viva questions."
    ],
    interviewTips: `For university viva and interviews on ${subject}, state the definition concisely first, give one concrete example, and explain one practical tradeoff.`
  };
}

export async function handleFallbackRequest(config) {
  initDefaults();

  const method = (config.method || "get").toLowerCase();
  let url = (config.url || "").split("?")[0];
  url = url.replace(/^\/api/, "");
  if (!url.startsWith("/")) url = "/" + url;

  let body = {};
  try {
    if (typeof config.data === "string") {
      body = JSON.parse(config.data);
    } else if (config.data instanceof FormData) {
      for (const [k, v] of config.data.entries()) {
        body[k] = v;
      }
    } else if (config.data) {
      body = config.data;
    }
  } catch (e) {
    body = {};
  }

  const params = { ...(config.params || {}) };
  if (config.url && config.url.includes("?")) {
    const qs = new URLSearchParams(config.url.split("?")[1]);
    for (const [k, v] of qs.entries()) params[k] = v;
  }

  // 1. AUTH
  if (method === "post" && url === "/auth/login") {
    const email = (body.email || "").trim().toLowerCase();
    let users = getStorage(STORAGE_KEYS.USERS, []).map(normalizeUser);
    let user = users.find(u => u.email.toLowerCase() === email);

    if (!user) {
      const isLibrarian = email.includes("librarian");
      const isAdmin = email.includes("admin");
      const derivedName = email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, c => c.toUpperCase());
      user = normalizeUser({
        id: "usr_" + Date.now(),
        fullName: derivedName || "Student User",
        email: email || "student@campusmate.edu",
        role: isAdmin ? "ADMIN" : isLibrarian ? "LIBRARIAN" : "STUDENT"
      });
      users.push(user);
      setStorage(STORAGE_KEYS.USERS, users);
    }

    setStorage(STORAGE_KEYS.CURRENT_USER, user);
    const token = "token_offline_" + Date.now();
    return { success: true, message: "Login successful.", token, user };
  }

  if (method === "post" && url === "/auth/register") {
    let users = getStorage(STORAGE_KEYS.USERS, []).map(normalizeUser);
    const email = (body.email || "").trim().toLowerCase();
    const college = (body.college || body.college_name || "National Institute of Technology").trim();
    localStorage.setItem("campusmate_college_name", college);

    const newUser = normalizeUser({
      id: "usr_" + Date.now(),
      fullName: body.fullName || body.name || "New Student",
      email: email || "student@campusmate.edu",
      role: "STUDENT",
      college,
      branch: body.branch || "Computer Science & Engineering",
      yearSemester: body.yearSemester || body.year || "3rd Year / 6th Sem",
      rollNumber: body.rollNumber || body.roll_number || "CSE-2023-042",
      phone: body.phone || "+91 9876543210",
      bio: body.bio || ""
    });

    const idx = users.findIndex(u => u.email.toLowerCase() === email);
    if (idx !== -1) users[idx] = newUser;
    else users.push(newUser);

    setStorage(STORAGE_KEYS.USERS, users);
    setStorage(STORAGE_KEYS.CURRENT_USER, newUser);
    const token = "token_offline_" + Date.now();
    return { success: true, message: "Registration successful! Welcome to CampusMate.", token, user: newUser };
  }

  if (method === "get" && url === "/auth/me") {
    const saved = normalizeUser(getStorage(STORAGE_KEYS.CURRENT_USER, null));
    if (saved) return { success: true, user: saved };
    const users = getStorage(STORAGE_KEYS.USERS, []).map(normalizeUser);
    return { success: true, user: users[0] || normalizeUser({ email: "student@campusmate.edu" }) };
  }

  if (method === "put" && url === "/auth/profile") {
    let users = getStorage(STORAGE_KEYS.USERS, []).map(normalizeUser);
    let current = normalizeUser(getStorage(STORAGE_KEYS.CURRENT_USER, users[0] || {}));
    const updated = normalizeUser({ ...current, ...body });
    if (updated.college) localStorage.setItem("campusmate_college_name", updated.college);
    setStorage(STORAGE_KEYS.CURRENT_USER, updated);
    const idx = users.findIndex(u => u.email.toLowerCase() === updated.email.toLowerCase());
    if (idx !== -1) users[idx] = updated;
    else users.push(updated);
    setStorage(STORAGE_KEYS.USERS, users);
    return { success: true, message: "Profile updated successfully.", user: updated };
  }

  // 2. COMPLAINTS
  if (method === "post" && url === "/complaints/ai-assist") {
    const text = ((body.title || "") + " " + (body.description || "")).toLowerCase();
    let category = "Other", priority = "MEDIUM", department = "Civil & Hostel Infrastructure";
    if (text.includes("wifi") || text.includes("wi-fi") || text.includes("internet") || text.includes("network") || text.includes("router")) {
      category = "Internet/Wi-Fi"; priority = "HIGH"; department = "IT & Network Support";
    } else if (text.includes("power") || text.includes("light") || text.includes("fan") || text.includes("electric") || text.includes("ac") || text.includes("socket")) {
      category = "Electricity"; priority = "HIGH"; department = "Electrical & Power Maintenance";
    } else if (text.includes("water") || text.includes("leak") || text.includes("filter") || text.includes("purifier") || text.includes("tap")) {
      category = "Water"; priority = "HIGH"; department = "Water & Sanitation";
    } else if (text.includes("lab") || text.includes("computer") || text.includes("pc") || text.includes("projector")) {
      category = "Laboratory"; priority = "MEDIUM"; department = "Laboratory Management";
    } else if (text.includes("book") || text.includes("library")) {
      category = "Library"; priority = "LOW"; department = "Library Administration";
    } else if (text.includes("hostel") || text.includes("room") || text.includes("mess")) {
      category = "Hostel"; priority = "MEDIUM"; department = "Civil & Hostel Infrastructure";
    }
    return {
      success: true,
      data: {
        category,
        priority,
        department,
        summary: `${category} issue flagged at ${priority} priority and recommended for ${department}.`
      }
    };
  }

  if (url === "/complaints/stats" && method === "get") {
    const complaints = getStorage(STORAGE_KEYS.COMPLAINTS, []);
    return {
      success: true,
      stats: {
        total: complaints.length,
        pending: complaints.filter(c => c.status === "SUBMITTED" || c.status === "ASSIGNED").length,
        inProgress: complaints.filter(c => c.status === "IN_PROGRESS").length,
        resolved: complaints.filter(c => c.status === "RESOLVED").length,
        highPriority: complaints.filter(c => c.priority === "HIGH" && c.status !== "RESOLVED").length
      }
    };
  }

  if (url === "/complaints") {
    let complaints = getStorage(STORAGE_KEYS.COMPLAINTS, []);
    if (method === "get") {
      let filtered = [...complaints];
      if (params.category && params.category !== "All") filtered = filtered.filter(c => c.category === params.category);
      if (params.priority && params.priority !== "All") filtered = filtered.filter(c => c.priority === params.priority);
      if (params.status && params.status !== "All") filtered = filtered.filter(c => c.status === params.status);
      if (params.search) {
        const s = params.search.toLowerCase();
        filtered = filtered.filter(c => (c.title || "").toLowerCase().includes(s) || (c.location || "").toLowerCase().includes(s));
      }
      return { success: true, count: filtered.length, data: filtered };
    }
    if (method === "post") {
      const user = normalizeUser(getStorage(STORAGE_KEYS.CURRENT_USER, {}));
      const now = new Date().toISOString();
      const deptName = body.aiDepartment || "Civil & Hostel Infrastructure";
      const dept = DEFAULT_DEPARTMENTS.find(d => d.name.toLowerCase() === deptName.toLowerCase());
      const newComplaint = {
        id: Date.now(),
        title: body.title || "Campus Issue",
        description: body.description || "",
        category: body.category || "Other",
        priority: body.priority || "MEDIUM",
        status: "SUBMITTED",
        location: body.location || "Campus Premises",
        department_id: dept ? dept.id : null,
        department_name: dept ? dept.name : deptName,
        department_email: dept ? dept.contact_email : "",
        student_name: user.fullName,
        student_email: user.email,
        image_url: "",
        ai_summary: body.aiSummary || "",
        created_at: now,
        updated_at: now,
        timeline: [
          {
            id: Date.now(),
            status_from: null,
            status_to: "SUBMITTED",
            remarks: "Complaint submitted by student and queued for review.",
            created_at: now,
            updater_name: user.fullName,
            updater_role: "STUDENT"
          }
        ]
      };
      complaints.unshift(newComplaint);
      setStorage(STORAGE_KEYS.COMPLAINTS, complaints);
      return { success: true, message: "Complaint submitted successfully.", data: newComplaint };
    }
  }

  if (url.startsWith("/complaints/")) {
    const parts = url.split("/").filter(Boolean);
    const id = parts[1];
    let complaints = getStorage(STORAGE_KEYS.COMPLAINTS, []);
    let complaint = complaints.find(c => String(c.id) === String(id));
    if (method === "get") {
      if (!complaint) return { success: false, message: "Complaint not found." };
      return { success: true, data: complaint };
    }
    if (method === "put" && parts[2] === "status" && complaint) {
      const prevStatus = complaint.status;
      complaint.status = body.status || complaint.status;
      complaint.priority = body.priority || complaint.priority;
      if (body.departmentId) {
        const dept = DEFAULT_DEPARTMENTS.find(d => d.id === Number(body.departmentId));
        if (dept) {
          complaint.department_id = dept.id;
          complaint.department_name = dept.name;
          complaint.department_email = dept.contact_email;
        }
      }
      const now = new Date().toISOString();
      complaint.updated_at = now;
      if (!complaint.timeline) complaint.timeline = [];
      complaint.timeline.push({
        id: Date.now(),
        status_from: prevStatus,
        status_to: complaint.status,
        remarks: body.remarks || `Status updated to ${complaint.status}`,
        created_at: now,
        updater_name: "Campus Administrator",
        updater_role: "ADMIN"
      });
      setStorage(STORAGE_KEYS.COMPLAINTS, complaints);
      return { success: true, message: "Complaint updated.", data: complaint };
    }
  }

  // 3. LIBRARY
  if (method === "post" && url === "/library/books/ai-recommend") {
    const q = (body.query || "").toLowerCase();
    const books = getStorage(STORAGE_KEYS.BOOKS, DEFAULT_BOOKS);
    const words = q.split(/\s+/).filter(w => w.length > 2 && !["want", "need", "book", "books", "learn", "good", "for", "the"].includes(w));
    let matched = books.filter(b =>
      words.some(w => b.title.toLowerCase().includes(w) || b.category.toLowerCase().includes(w) || (b.description || "").toLowerCase().includes(w))
    );
    if (matched.length === 0) matched = books.slice(0, 3);
    const recommendations = matched.slice(0, 4).map(book => ({
      book,
      reason: `Matches your query in ${book.category} by ${book.author}. Shelf location: ${book.shelf_location}.`
    }));
    return {
      success: true,
      data: {
        recommendations,
        commentary: `Found ${recommendations.length} matching title(s) from the college library catalog.`
      }
    };
  }

  if (url === "/library/books" || url === "/books") {
    let books = getStorage(STORAGE_KEYS.BOOKS, DEFAULT_BOOKS);
    if (method === "get") {
      let filtered = [...books];
      if (params.search) {
        const s = params.search.toLowerCase();
        filtered = filtered.filter(b =>
          b.title.toLowerCase().includes(s) ||
          b.author.toLowerCase().includes(s) ||
          (b.isbn || "").toLowerCase().includes(s) ||
          b.category.toLowerCase().includes(s)
        );
      }
      if (params.category && params.category !== "All") filtered = filtered.filter(b => b.category === params.category);
      if (params.availableOnly === "true") filtered = filtered.filter(b => b.available_copies > 0);
      return { success: true, count: filtered.length, data: filtered };
    }
    if (method === "post") {
      const totalCopies = Number(body.totalCopies || body.total_copies) || 5;
      const newBook = {
        id: Date.now(),
        isbn: body.isbn || "978-" + Math.floor(1000000000 + Math.random() * 9000000000),
        title: body.title || "Untitled Book",
        author: body.author || "Unknown Author",
        category: body.category || "DBMS",
        publisher: body.publisher || "",
        publication_year: Number(body.publicationYear || body.publication_year) || 2024,
        total_copies: totalCopies,
        available_copies: totalCopies,
        shelf_location: body.shelfLocation || body.shelf_location || "CS-A-01",
        description: body.description || ""
      };
      books.unshift(newBook);
      setStorage(STORAGE_KEYS.BOOKS, books);
      return { success: true, message: "Book added to library catalog.", data: newBook };
    }
  }

  if (url.startsWith("/library/books/")) {
    const id = Number(url.split("/").pop());
    let books = getStorage(STORAGE_KEYS.BOOKS, DEFAULT_BOOKS);
    if (method === "get") {
      const book = books.find(b => b.id === id);
      return { success: !!book, data: book };
    }
    if (method === "put") {
      const idx = books.findIndex(b => b.id === id);
      if (idx !== -1) {
        const old = books[idx];
        const total = body.totalCopies !== undefined ? Number(body.totalCopies) : old.total_copies;
        books[idx] = {
          ...old,
          isbn: body.isbn ?? old.isbn,
          title: body.title ?? old.title,
          author: body.author ?? old.author,
          category: body.category ?? old.category,
          publisher: body.publisher ?? old.publisher,
          publication_year: body.publicationYear ? Number(body.publicationYear) : old.publication_year,
          total_copies: total,
          available_copies: Math.max(0, total - (old.total_copies - old.available_copies)),
          shelf_location: body.shelfLocation ?? body.shelf_location ?? old.shelf_location,
          description: body.description ?? old.description
        };
        setStorage(STORAGE_KEYS.BOOKS, books);
        return { success: true, message: "Book updated.", data: books[idx] };
      }
    }
    if (method === "delete") {
      books = books.filter(b => b.id !== id);
      setStorage(STORAGE_KEYS.BOOKS, books);
      return { success: true, message: "Book deleted from catalog." };
    }
  }

  if (url === "/library/my-books" && method === "get") {
    const loans = getStorage(STORAGE_KEYS.LOANS, []).map(enrichLoan);
    return { success: true, count: loans.length, data: loans };
  }

  if (method === "post" && url === "/library/reserve") {
    const books = getStorage(STORAGE_KEYS.BOOKS, DEFAULT_BOOKS);
    const book = books.find(b => b.id === Number(body.bookId));
    return {
      success: true,
      message: book
        ? `Reservation placed for "${book.title}". Collect from shelf ${book.shelf_location}.`
        : "Reservation request recorded."
    };
  }

  if (method === "post" && url === "/library/issue") {
    const books = getStorage(STORAGE_KEYS.BOOKS, DEFAULT_BOOKS);
    const book = books.find(b => b.id === Number(body.bookId));
    if (!book || book.available_copies <= 0) {
      return { success: false, message: "No available copies of this book currently in stock." };
    }
    book.available_copies -= 1;
    setStorage(STORAGE_KEYS.BOOKS, books);

    const due = new Date();
    due.setDate(due.getDate() + (parseInt(body.dueDays, 10) || 14));
    const loans = getStorage(STORAGE_KEYS.LOANS, []);
    const newLoan = {
      id: Date.now(),
      book_id: book.id,
      isbn: book.isbn,
      title: book.title,
      author: book.author,
      category: book.category,
      shelf_location: book.shelf_location,
      issue_date: new Date().toISOString(),
      due_date: due.toISOString(),
      return_date: null,
      fine_amount: 0,
      status: "ISSUED",
      student_name: body.studentEmail ? body.studentEmail.split("@")[0] : "Student",
      student_email: body.studentEmail || "student@campusmate.edu"
    };
    loans.unshift(newLoan);
    setStorage(STORAGE_KEYS.LOANS, loans);
    return { success: true, message: `Book "${book.title}" issued until ${due.toLocaleDateString()}.`, data: newLoan };
  }

  if (method === "post" && url === "/library/return") {
    const loans = getStorage(STORAGE_KEYS.LOANS, []);
    const issueId = body.issueId || body.loanId;
    const idx = loans.findIndex(l => String(l.id) === String(issueId));
    if (idx === -1) return { success: false, message: "Loan record not found." };
    const enriched = enrichLoan(loans[idx]);
    loans[idx] = {
      ...loans[idx],
      status: "RETURNED",
      return_date: new Date().toISOString(),
      fine_amount: enriched.liveFine
    };
    setStorage(STORAGE_KEYS.LOANS, loans);

    const books = getStorage(STORAGE_KEYS.BOOKS, DEFAULT_BOOKS);
    const b = books.find(item => item.id === loans[idx].book_id);
    if (b && b.available_copies < b.total_copies) {
      b.available_copies += 1;
      setStorage(STORAGE_KEYS.BOOKS, books);
    }
    return {
      success: true,
      message: `Book "${loans[idx].title}" returned successfully.${enriched.liveFine > 0 ? ` Fine: ₹${enriched.liveFine}` : ""}`,
      fineAmount: enriched.liveFine
    };
  }

  if (url === "/library/stats" && method === "get") {
    const books = getStorage(STORAGE_KEYS.BOOKS, DEFAULT_BOOKS);
    const loans = getStorage(STORAGE_KEYS.LOANS, []).map(enrichLoan);
    const active = loans.filter(l => l.status === "ISSUED");
    const overdue = active.filter(l => l.isOverdue);
    const collected = loans.filter(l => l.status === "RETURNED").reduce((s, l) => s + parseFloat(l.fine_amount || 0), 0);
    return {
      success: true,
      stats: {
        totalTitles: books.length,
        totalCopies: books.reduce((a, b) => a + (b.total_copies || 0), 0),
        availableCopies: books.reduce((a, b) => a + (b.available_copies || 0), 0),
        activeIssues: active.length,
        overdueIssues: overdue.length,
        totalFinesCollected: collected
      }
    };
  }

  // 4. RESUME ANALYZER
  if (method === "post" && url === "/resumes/analyze") {
    const role = body.targetRole || body.target_role || "Software Engineer Intern";
    const fileObj = body.resume;
    const fileName = (fileObj && fileObj.name) ? fileObj.name : "Direct Text Submission";
    const text = (body.rawText || body.resume_text || fileName || "").toLowerCase();

    const knownSkills = ["Python", "JavaScript", "React", "Node.js", "Express", "SQL", "PostgreSQL", "Git", "HTML", "CSS", "REST APIs", "Docker", "Data Structures", "Algorithms", "Tailwind CSS"];
    const detectedSkills = knownSkills.filter(s => text.includes(s.toLowerCase()));
    if (detectedSkills.length === 0) detectedSkills.push("JavaScript", "SQL", "Problem Solving");
    const missingSkills = knownSkills.filter(s => !detectedSkills.includes(s)).slice(0, 4);

    let score = 58 + Math.min(28, detectedSkills.length * 4);
    if (text.includes("project")) score += 5;
    if (text.includes("intern") || text.includes("experience")) score += 4;
    score = Math.min(94, score);

    const createdAt = new Date().toISOString();
    const id = Date.now();
    const analysis = {
      id,
      targetRole: role,
      atsScore: score,
      detectedSkills,
      missingSkills,
      strengths: [
        `Clear presence of core competencies: ${detectedSkills.slice(0, 3).join(", ")}.`,
        "Clean structural sections tailored toward technical internship screening.",
        "Good alignment between academic coursework and practical projects."
      ],
      weaknesses: [
        `Consider adding role-relevant skills: ${missingSkills.slice(0, 3).join(", ")}.`,
        "Quantify engineering impact with percentages, latency metrics, or user counts."
      ],
      formattingSuggestions: [
        "Start every bullet with strong action verbs (Engineered, Architected, Optimized).",
        "Keep undergraduate resumes strictly to one clean, single-column page.",
        "Include clickable GitHub repository and live deployment URLs."
      ],
      projectSuggestions: [
        `Highlight REST API and database schema design for ${role} screening.`
      ],
      keywordSuggestions: [role, ...missingSkills.slice(0, 3), "RESTful APIs", "Agile"],
      sectionFeedback: {
        summary: `Strong baseline fit for ${role}. Incorporating targeted missing skills will boost keyword recall.`,
        education: "List B.Tech Computer Science coursework (DBMS, OS, DSA, CN) and current CGPA.",
        experience: "Highlight measurable contributions from projects, hackathons, or internships.",
        projects: "Specify problem solved, tech stack used, and verified performance metrics for each project."
      },
      createdAt
    };

    const resumes = getStorage(STORAGE_KEYS.RESUMES, []);
    resumes.unshift({
      id,
      target_role: role,
      file_name: fileName,
      ats_score: score,
      created_at: createdAt,
      fullReport: analysis
    });
    setStorage(STORAGE_KEYS.RESUMES, resumes);

    return { success: true, data: analysis };
  }

  if (method === "get" && url === "/resumes/history") {
    const resumes = getStorage(STORAGE_KEYS.RESUMES, []);
    return { success: true, count: resumes.length, data: resumes };
  }

  if (method === "get" && url.startsWith("/resumes/")) {
    const id = url.split("/").pop();
    const resumes = getStorage(STORAGE_KEYS.RESUMES, []);
    const item = resumes.find(r => String(r.id) === String(id));
    if (!item) return { success: false, message: "Analysis report not found." };
    return { success: true, data: item.fullReport || item };
  }

  // 5. STUDY ASSISTANT
  if (url === "/study/subjects" && method === "get") {
    return { success: true, data: ENGINEERING_SUBJECTS };
  }

  if (url === "/study/sessions") {
    let sessions = getStorage(STORAGE_KEYS.STUDY_SESSIONS, []);
    if (method === "get") {
      const sub = params.subject;
      const filtered = sub ? sessions.filter(s => s.subject === sub) : sessions;
      return { success: true, data: filtered };
    }
    if (method === "post") {
      const sub = body.subject || "DBMS";
      const newSession = {
        id: Date.now(),
        subject: sub,
        title: body.title || `${sub} Study Session`,
        created_at: new Date().toISOString(),
        messages: []
      };
      sessions.unshift(newSession);
      setStorage(STORAGE_KEYS.STUDY_SESSIONS, sessions);
      return { success: true, data: newSession };
    }
  }

  if (url.startsWith("/study/sessions/")) {
    const parts = url.split("/").filter(Boolean);
    const sessionId = parts[2];
    let sessions = getStorage(STORAGE_KEYS.STUDY_SESSIONS, []);
    let session = sessions.find(s => String(s.id) === String(sessionId));
    if (!session) {
      session = { id: sessionId, subject: "DBMS", title: "Study Session", created_at: new Date().toISOString(), messages: [] };
      sessions.push(session);
    }

    if (method === "get" && parts.length === 3) {
      return { success: true, data: session.messages || [] };
    }

    if (method === "post" && parts[3] === "messages") {
      const q = body.message || body.question || "Explain this concept";
      const structuredExplanation = buildStudyExplanation(session.subject, q);
      const now = Date.now();
      const userMsg = {
        id: now,
        role: "user",
        content: q,
        created_at: new Date(now).toISOString()
      };
      const assistantMsg = {
        id: now + 1,
        role: "assistant",
        content: structuredExplanation.simpleExplanation,
        structuredExplanation,
        created_at: new Date(now + 1).toISOString()
      };
      if (!session.messages) session.messages = [];
      session.messages.push(userMsg, assistantMsg);
      setStorage(STORAGE_KEYS.STUDY_SESSIONS, sessions);
      return { success: true, data: assistantMsg };
    }
  }

  // 6. PRACTICE MODE
  if (url === "/practice/questions" && method === "get") {
    let filtered = [...DEFAULT_QUESTIONS];
    if (params.subject && params.subject !== "All") {
      const subMatches = filtered.filter(q => q.subject === params.subject);
      if (subMatches.length > 0) filtered = subMatches;
    }
    if (params.difficulty && params.difficulty !== "All") {
      const diffMatches = filtered.filter(q => q.difficulty === params.difficulty);
      if (diffMatches.length > 0) filtered = diffMatches;
    }
    const sanitized = filtered.map(({ correct_answer, ...rest }) => rest);
    return { success: true, count: sanitized.length, data: sanitized };
  }

  if (url === "/practice/stats" && method === "get") {
    const stats = getStorage(STORAGE_KEYS.PRACTICE_STATS, {
      attempted: 0,
      correct: 0,
      accuracy: 0,
      recentAttempts: []
    });
    return { success: true, stats };
  }

  if (method === "post" && url === "/practice/submit") {
    const q = DEFAULT_QUESTIONS.find(item => String(item.id) === String(body.questionId)) || DEFAULT_QUESTIONS[0];
    const studentAnswer = (body.studentAnswer || "").trim();
    let is_correct = false;
    let score = 0;

    if (q.question_type === "MCQ") {
      is_correct = studentAnswer.toLowerCase() === q.correct_answer.toLowerCase();
      score = is_correct ? 10 : 0;
    } else {
      is_correct = studentAnswer.length >= 12;
      score = is_correct ? 8 : 3;
    }

    const attempt = {
      id: Date.now(),
      question_id: q.id,
      subject: q.subject,
      topic: q.topic,
      question_text: q.question_text,
      student_answer: studentAnswer,
      is_correct,
      score,
      feedback: is_correct ? `Correct! ${q.explanation}` : `Not quite right. ${q.explanation}`,
      improvement_tip: is_correct ? "Review edge cases and formal definitions for full exam marks." : "Review the standard textbook definition before retrying.",
      correctAnswer: q.correct_answer,
      explanation: q.explanation,
      created_at: new Date().toISOString()
    };

    const stats = getStorage(STORAGE_KEYS.PRACTICE_STATS, {
      attempted: 0,
      correct: 0,
      accuracy: 0,
      recentAttempts: []
    });
    stats.attempted += 1;
    if (is_correct) stats.correct += 1;
    stats.accuracy = Math.round((stats.correct / stats.attempted) * 100);
    stats.recentAttempts = [attempt, ...(stats.recentAttempts || [])].slice(0, 10);
    setStorage(STORAGE_KEYS.PRACTICE_STATS, stats);

    return { success: true, data: attempt };
  }

  // 7. ADMIN & DEPARTMENTS
  if (url === "/departments" && method === "get") {
    return { success: true, data: DEFAULT_DEPARTMENTS };
  }

  if (url === "/admin/metrics" && method === "get") {
    const complaints = getStorage(STORAGE_KEYS.COMPLAINTS, []);
    const users = getStorage(STORAGE_KEYS.USERS, []).map(normalizeUser);
    const books = getStorage(STORAGE_KEYS.BOOKS, DEFAULT_BOOKS);
    const loans = getStorage(STORAGE_KEYS.LOANS, []);

    return {
      success: true,
      metrics: {
        totalComplaints: complaints.length,
        pendingComplaints: complaints.filter(c => c.status === "SUBMITTED" || c.status === "ASSIGNED").length,
        inProgressComplaints: complaints.filter(c => c.status === "IN_PROGRESS").length,
        resolvedComplaints: complaints.filter(c => c.status === "RESOLVED").length,
        highPriorityComplaints: complaints.filter(c => c.priority === "HIGH" && c.status !== "RESOLVED").length,
        totalStudents: Math.max(users.filter(u => u.role === "STUDENT").length, 1),
        totalBooks: books.length,
        activeLoans: loans.filter(l => l.status === "ISSUED").length,
        departmentBreakdown: DEFAULT_DEPARTMENTS.map(d => ({
          name: d.name,
          complaint_count: complaints.filter(c => c.department_name === d.name).length
        })),
        recentComplaints: complaints.slice(0, 6)
      }
    };
  }

  if (url === "/admin/students" && method === "get") {
    let users = getStorage(STORAGE_KEYS.USERS, []).map(normalizeUser).filter(u => u.role === "STUDENT");
    if (users.length === 0) {
      users = [normalizeUser({ fullName: "Deepika Kushwaha", email: "deepika@campusmate.edu" })];
    }
    const s = (params.search || "").toLowerCase();
    const mapped = users
      .filter(u => !s || u.fullName.toLowerCase().includes(s) || u.email.toLowerCase().includes(s) || u.rollNumber.toLowerCase().includes(s) || u.branch.toLowerCase().includes(s))
      .map(u => ({
        id: u.id,
        full_name: u.fullName,
        email: u.email,
        college: u.college,
        branch: u.branch,
        year_semester: u.yearSemester,
        roll_number: u.rollNumber,
        phone: u.phone,
        total_complaints: 0,
        issued_books_count: 0,
        created_at: new Date().toISOString()
      }));
    return { success: true, count: mapped.length, data: mapped };
  }

  return { success: true, data: [], message: "OK" };
}
