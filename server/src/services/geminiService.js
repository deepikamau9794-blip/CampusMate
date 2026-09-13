import { config } from '../config/env.js';

/**
 * Call Google Gemini REST API
 */
async function callGemini(prompt, systemInstruction = '') {
  const apiKey = config.geminiApiKey;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return null; // Signals to use built-in academic evaluation engine
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    const body = {
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      }
    };

    if (systemInstruction) {
      body.systemInstruction = {
        parts: [{ text: systemInstruction }]
      };
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const errText = await response.text();
      console.warn(`[Gemini API] Error ${response.status}: ${errText.slice(0, 200)}`);
      return null;
    }

    const data = await response.json();
    const candidate = data.candidates?.[0];
    if (candidate && candidate.content?.parts?.[0]?.text) {
      return candidate.content.parts[0].text;
    }
    return null;
  } catch (error) {
    console.warn('[Gemini API] Network or request error:', error.message);
    return null;
  }
}

/**
 * Helper to clean and parse JSON from LLM output
 */
function extractJson(text) {
  if (!text) return null;
  try {
    // Remove markdown code fences if present
    const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try { return JSON.parse(match[0]); } catch (_) {}
    }
    return null;
  }
}

// ==========================================
// 1. CAMPUS PROBLEM TRIAGE AI
// ==========================================

export async function analyzeComplaintAI(title, description) {
  const prompt = `You are an AI campus administrative triage assistant for a college.
Analyze the following student complaint:
Title: "${title}"
Description: "${description}"

Categories available:
- Classroom
- Laboratory
- Hostel
- Library
- Internet/Wi-Fi
- Electricity
- Water
- Sanitation
- Transport
- Security
- Other

Priority levels: LOW, MEDIUM, HIGH
Departments available:
- IT & Network Support
- Electrical & Power Maintenance
- Civil & Hostel Infrastructure
- Library Administration
- Water & Sanitation
- Campus Security & Safety
- Transport & Fleet Services
- Laboratory Management

Return ONLY a valid JSON object matching this exact schema:
{
  "category": "One category from the list above",
  "priority": "LOW" | "MEDIUM" | "HIGH",
  "department": "One department name from the list above",
  "summary": "Concise 1-sentence administrative summary of the issue."
}`;

  const raw = await callGemini(prompt);
  const parsed = extractJson(raw);
  if (parsed && parsed.category && parsed.priority && parsed.department) {
    return parsed;
  }

  // Robust Academic Fallback Triage Engine
  const combined = `${title} ${description}`.toLowerCase();
  
  let category = 'Other';
  let priority = 'MEDIUM';
  let department = 'Civil & Hostel Infrastructure';
  let summary = title;

  if (combined.includes('wifi') || combined.includes('wi-fi') || combined.includes('internet') || combined.includes('lan') || combined.includes('router') || combined.includes('network')) {
    category = 'Internet/Wi-Fi';
    department = 'IT & Network Support';
    priority = combined.includes('lab') || combined.includes('exam') || combined.includes('days') ? 'HIGH' : 'MEDIUM';
    summary = `Network connectivity disruption reported: ${title.slice(0, 80)}`;
  } else if (combined.includes('power') || combined.includes('electric') || combined.includes('short circuit') || combined.includes('ac ') || combined.includes('light') || combined.includes('fan') || combined.includes('switch')) {
    category = 'Electricity';
    department = 'Electrical & Power Maintenance';
    priority = combined.includes('spark') || combined.includes('shock') || combined.includes('leak') ? 'HIGH' : 'MEDIUM';
    summary = `Electrical maintenance issue reported: ${title.slice(0, 80)}`;
  } else if (combined.includes('water') || combined.includes('tap') || combined.includes('leakage') || combined.includes('filter') || combined.includes('purifier') || combined.includes('cooler') || combined.includes('flush')) {
    category = 'Water';
    department = 'Water & Sanitation';
    priority = combined.includes('overflow') || combined.includes('drinking') ? 'HIGH' : 'MEDIUM';
    summary = `Water facility or purification maintenance required: ${title.slice(0, 80)}`;
  } else if (combined.includes('lab') || combined.includes('pc') || combined.includes('computer') || combined.includes('equipment') || combined.includes('software')) {
    category = 'Laboratory';
    department = 'Laboratory Management';
    priority = 'MEDIUM';
    summary = `Laboratory hardware or equipment issue: ${title.slice(0, 80)}`;
  } else if (combined.includes('hostel') || combined.includes('room') || combined.includes('warden') || combined.includes('mess') || combined.includes('bed')) {
    category = 'Hostel';
    department = 'Civil & Hostel Infrastructure';
    priority = 'MEDIUM';
    summary = `Hostel facility concern: ${title.slice(0, 80)}`;
  } else if (combined.includes('library') || combined.includes('book') || combined.includes('reading room')) {
    category = 'Library';
    department = 'Library Administration';
    priority = 'LOW';
    summary = `Library administrative notice: ${title.slice(0, 80)}`;
  } else if (combined.includes('security') || combined.includes('theft') || combined.includes('stolen') || combined.includes('gate') || combined.includes('harass')) {
    category = 'Security';
    department = 'Campus Security & Safety';
    priority = 'HIGH';
    summary = `Campus security alert: ${title.slice(0, 80)}`;
  } else if (combined.includes('bus') || combined.includes('transport') || combined.includes('van') || combined.includes('parking')) {
    category = 'Transport';
    department = 'Transport & Fleet Services';
    priority = 'LOW';
    summary = `Campus transit system query: ${title.slice(0, 80)}`;
  } else if (combined.includes('class') || combined.includes('projector') || combined.includes('bench') || combined.includes('board') || combined.includes('podium')) {
    category = 'Classroom';
    department = 'Civil & Hostel Infrastructure';
    priority = 'LOW';
    summary = `Classroom amenity maintenance: ${title.slice(0, 80)}`;
  }

  return { category, priority, department, summary };
}

// ==========================================
// 2. AI BOOK RECOMMENDATIONS
// ==========================================

export async function recommendBooksAI(userQuery, availableBooks) {
  const booksSummary = availableBooks.map(b => ({
    id: b.id,
    title: b.title,
    author: b.author,
    category: b.category,
    shelf: b.shelf_location,
    desc: b.description || ''
  }));

  const prompt = `You are an AI Librarian Assistant for a college library.
Student Query: "${userQuery}"

Here is the exact list of books currently present in our library catalog:
${JSON.stringify(booksSummary, null, 2)}

Instructions:
1. Recommend ONLY books that are actually in the catalog provided above.
2. If no books are suitable, state that clearly and set recommendations to an empty array.
3. For each recommended book, provide a brief student-friendly reason why it matches their request.

Return ONLY a JSON object:
{
  "recommendations": [
    {
      "bookId": <number id from list>,
      "reason": "Why this book fits the student's request"
    }
  ],
  "commentary": "Brief 1-2 sentence overall recommendation or advice."
}`;

  const raw = await callGemini(prompt);
  const parsed = extractJson(raw);
  if (parsed && Array.isArray(parsed.recommendations)) {
    const matched = parsed.recommendations
      .map(rec => {
        const book = availableBooks.find(b => b.id === rec.bookId);
        return book ? { book, reason: rec.reason } : null;
      })
      .filter(Boolean);
    return { recommendations: matched, commentary: parsed.commentary || 'Here are the matching books from your college library.' };
  }

  // Heuristic Fallback
  const qLower = userQuery.toLowerCase();
  const matched = [];

  for (const b of availableBooks) {
    let score = 0;
    const bText = `${b.title} ${b.category} ${b.author} ${b.description}`.toLowerCase();
    
    // Check keywords
    const keywords = qLower.split(/\s+/).filter(w => w.length > 2 && !['want', 'need', 'book', 'learn', 'good', 'some', 'the', 'for'].includes(w));
    keywords.forEach(k => {
      if (bText.includes(k)) score += 2;
    });

    if (qLower.includes(b.category.toLowerCase())) score += 5;
    if (qLower.includes('beginner') && (b.title.toLowerCase().includes('concepts') || b.title.toLowerCase().includes('introduction') || b.title.toLowerCase().includes('head first') || b.title.toLowerCase().includes('crash course'))) {
      score += 3;
    }

    if (score >= 2) {
      matched.push({
        book: b,
        reason: `Matches your search for "${userQuery}" in category ${b.category} by ${b.author}. Located at shelf ${b.shelf_location}.`
      });
    }
  }

  matched.sort((a, b) => b.book.available_copies - a.book.available_copies);
  const topMatches = matched.slice(0, 3);

  return {
    recommendations: topMatches,
    commentary: topMatches.length > 0 
      ? `Found ${topMatches.length} matching title(s) in your college library catalog.`
      : `No direct match found in the current library catalog for "${userQuery}". Try checking related categories or requesting the librarian.`
  };
}

// ==========================================
// 3. AI RESUME ANALYZER
// ==========================================

export async function analyzeResumeAI(resumeText, targetRole = 'Software Engineer Intern') {
  const prompt = `You are a professional Technical Resume & ATS Evaluation AI for engineering college students.
Target Job Role: "${targetRole}"
Resume Content:
"""
${resumeText.slice(0, 5000)}
"""

Instructions:
1. Provide a realistic ATS Assessment Score between 30 and 95 (out of 100).
2. Identify detected technical skills.
3. Identify missing/recommended skills essential for the target role "${targetRole}".
4. List key strengths of the resume.
5. List key weaknesses or missing components.
6. Provide formatting suggestions (action verbs, quantifiable metrics, structure).
7. Suggest specific projects or improvements to enhance relevance for "${targetRole}".
8. Provide keyword suggestions to include.
9. Give concise feedback for Education and Experience sections.

Return ONLY a valid JSON object matching this schema:
{
  "atsScore": 76,
  "detectedSkills": ["Skill 1", "Skill 2"],
  "missingSkills": ["Skill A", "Skill B"],
  "strengths": ["Strength 1", "Strength 2"],
  "weaknesses": ["Weakness 1", "Weakness 2"],
  "formattingSuggestions": ["Suggestion 1", "Suggestion 2"],
  "projectSuggestions": ["Project recommendation 1", "Project recommendation 2"],
  "keywordSuggestions": ["Keyword 1", "Keyword 2"],
  "sectionFeedback": {
    "summary": "Overall evaluation summary",
    "education": "Feedback on education section",
    "experience": "Feedback on experience / internship section",
    "projects": "Feedback on technical projects section"
  }
}`;

  const raw = await callGemini(prompt);
  const parsed = extractJson(raw);
  if (parsed && typeof parsed.atsScore === 'number') {
    return parsed;
  }

  // Academic Heuristic Resume Analyzer
  const textLower = resumeText.toLowerCase();
  
  const allKnownSkills = [
    'Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'C', 'HTML', 'CSS', 'React', 'Node.js', 
    'Express', 'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Git', 'GitHub', 'Docker', 'AWS', 
    'Linux', 'Data Structures', 'Algorithms', 'REST APIs', 'GraphQL', 'Tailwind CSS', 'Next.js',
    'Machine Learning', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'OOP', 'DBMS', 'Operating Systems',
    'Computer Networks', 'CI/CD', 'Agile', 'Kubernetes', 'Redis'
  ];

  const detectedSkills = allKnownSkills.filter(s => textLower.includes(s.toLowerCase()));
  
  // Role specific required skills
  const roleKeywords = {
    'software engineer': ['Data Structures', 'Algorithms', 'Git', 'REST APIs', 'SQL', 'OOP'],
    'frontend': ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'TypeScript'],
    'backend': ['Node.js', 'Express', 'SQL', 'PostgreSQL', 'REST APIs', 'Git', 'Docker'],
    'full stack': ['React', 'Node.js', 'SQL', 'REST APIs', 'Git', 'HTML', 'CSS'],
    'data': ['Python', 'SQL', 'Pandas', 'NumPy', 'Machine Learning'],
    'devops': ['Linux', 'Docker', 'Git', 'CI/CD', 'AWS', 'Kubernetes']
  };

  let targetRoleKey = 'software engineer';
  for (const key of Object.keys(roleKeywords)) {
    if (targetRole.toLowerCase().includes(key)) {
      targetRoleKey = key;
      break;
    }
  }

  const expectedSkills = roleKeywords[targetRoleKey] || roleKeywords['software engineer'];
  const missingSkills = expectedSkills.filter(s => !detectedSkills.includes(s));

  // Compute realistic score
  let score = 50;
  score += Math.min(25, detectedSkills.length * 3);
  if (textLower.includes('project')) score += 10;
  if (textLower.includes('experience') || textLower.includes('intern')) score += 8;
  if (textLower.includes('education') || textLower.includes('b.tech') || textLower.includes('university') || textLower.includes('college')) score += 7;
  score = Math.min(94, Math.max(45, score));

  return {
    atsScore: score,
    detectedSkills: detectedSkills.length > 0 ? detectedSkills : ['Basic Programming Concepts', 'Communication'],
    missingSkills: missingSkills.length > 0 ? missingSkills : ['System Design Basics', 'Docker / Containerization', 'Cloud Deployment'],
    strengths: [
      `Solid foundational presence of ${detectedSkills.slice(0, 3).join(', ') || 'core technical skills'}.`,
      textLower.includes('project') ? 'Clear technical projects section demonstrating practical implementation.' : 'Structured layout with relevant academic coursework.',
      'Appropriate engineering background aligned with modern tech roles.'
    ],
    weaknesses: [
      missingSkills.length > 0 ? `Lacks explicitly demonstrated competencies in: ${missingSkills.slice(0, 3).join(', ')}.` : 'Could emphasize unit testing and deployment pipelines.',
      'Bullet points could benefit from stronger XYZ impact statements (Accomplished [X] as measured by [Y], by doing [Z]).',
      'Need more emphasis on GitHub links and live project deployment URLs.'
    ],
    formattingSuggestions: [
      'Begin each bullet point with high-impact action verbs (e.g., Engineered, Architected, Optimized, Implemented).',
      'Quantify results wherever possible (e.g., "Reduced query latency by 35%", "Served 500+ active campus users").',
      'Keep resume strictly to 1 page for undergraduate and entry-level positions.',
      'Ensure standard single-column layout without complex tables or non-standard graphics for optimal ATS readability.'
    ],
    projectSuggestions: [
      `Build a comprehensive full-stack application integrating ${missingSkills[0] || 'PostgreSQL and JWT Auth'}.`,
      `Implement CI/CD automated test suites and deploy on a modern platform like Render or Vercel.`
    ],
    keywordSuggestions: [
      targetRole,
      ...missingSkills.slice(0, 4),
      'RESTful Architecture',
      'Agile / Scrum',
      'Asynchronous Programming'
    ],
    sectionFeedback: {
      summary: `Your profile displays good baseline potential for a ${targetRole}. Incorporating targeted keywords and measurable metrics will significantly increase interview conversion.`,
      education: 'Include relevant coursework (e.g., Data Structures, DBMS, Operating Systems) and current CGPA if above 7.5.',
      experience: textLower.includes('intern') ? 'Internship bullet points are visible. Quantify team contributions and tools utilized.' : 'Highlight college club leadership, open source contributions, or freelance projects under an Experience header.',
      projects: 'Ensure every project specifies: problem statement, technologies used, personal contributions, and measurable performance/functionality.'
    }
  };
}

// ==========================================
// 4. ENGINEERING AI STUDY ASSISTANT
// ==========================================

export async function explainStudyTopicAI(subject, question, conversationHistory = []) {
  const systemInstruction = `You are CampusMate AI Engineering Tutor, an expert, encouraging professor and tutor for undergraduate engineering students.
Always structure your response strictly into the following 6 sections:
1. Simple Explanation: Clear, jargon-free overview that anyone can grasp in 2-3 sentences.
2. Detailed Explanation: In-depth technical breakdown with correct academic definitions, architecture, and principles.
3. Example: Practical code snippet (in C++, Python, Java, or SQL) or concrete real-world engineering scenario.
4. Important Points: Bullet points of high-yield concepts every student must remember.
5. Common Mistakes: Pitfalls, misconceptions, or bugs students frequently make in exams and coding.
6. Interview / Exam Tip: Typical questions professors and tech interviewers ask on this topic.

Safety & Accuracy Guidelines:
- Do not invent technical facts.
- Explicitly state uncertainty if a proprietary or obscure framework is asked.
- Remind students to cross-check their university's syllabus for specific marking schemes.`;

  const conversationContext = conversationHistory.slice(-4).map(m => `${m.role}: ${m.content}`).join('\n');
  const prompt = `Subject: ${subject}
Conversation Context:
${conversationContext}

Student's Question: "${question}"

Respond with a JSON object structured exactly as:
{
  "simpleExplanation": "...",
  "detailedExplanation": "...",
  "example": "...",
  "importantPoints": ["point 1", "point 2", "point 3"],
  "commonMistakes": ["mistake 1", "mistake 2"],
  "interviewTips": "..."
}`;

  const raw = await callGemini(prompt, systemInstruction);
  const parsed = extractJson(raw);
  if (parsed && parsed.simpleExplanation && parsed.detailedExplanation) {
    return parsed;
  }

  // Fallback Structured Academic Explanation Engine
  return generateAcademicExplanation(subject, question);
}

function generateAcademicExplanation(subject, question) {
  const q = question.toLowerCase();

  if (q.includes('normalization') || q.includes('normal form')) {
    return {
      simpleExplanation: 'Normalization is the systematic process of organizing data in a relational database to reduce data redundancy (duplicate information) and prevent anomalies during insert, update, or delete operations.',
      detailedExplanation: 'Normalization organizes tables according to functional dependencies. It progresses through normal forms:\n• 1NF: Eliminates repeating groups and ensures atomic (indivisible) attribute values.\n• 2NF: Meets 1NF and eliminates partial dependencies (every non-prime attribute must depend on the whole candidate key).\n• 3NF: Meets 2NF and eliminates transitive dependencies (non-prime attributes cannot depend on other non-prime attributes).\n• BCNF: Stricter version where for every functional dependency X -> Y, X must be a superkey.',
      example: 'Consider an unnormalized table: Student(RollNo, Name, CourseID, CourseName, Instructor).\nIf multiple students take "CS101", CourseName and Instructor repeat for every row.\nNormalized into two tables:\n1. Students_Courses(RollNo, CourseID)\n2. Courses(CourseID, CourseName, Instructor)',
      importantPoints: [
        'Higher normal forms reduce anomalies at the cost of requiring more JOIN queries.',
        'Most enterprise production databases normalize up to 3NF or BCNF, occasionally denormalizing for analytics (OLAP).',
        'Lossless join and dependency preservation are the two core criteria when decomposing relations.'
      ],
      commonMistakes: [
        'Confusing 2NF with 3NF: remember 2NF deals with partial dependency (subset of candidate key), while 3NF deals with transitive dependency.',
        'Over-normalizing read-heavy systems, leading to high-overhead multi-table joins.'
      ],
      interviewTips: 'Interviewers often ask: "Explain the difference between 3NF and BCNF with an example where 3NF holds but BCNF is violated." (Key: BCNF allows no exceptions for candidate keys on the LHS).'
    };
  }

  if (q.includes('deadlock')) {
    return {
      simpleExplanation: 'A deadlock is a situation in computing where two or more processes are permanently blocked because each process is waiting for a resource that another process in the group is holding.',
      detailedExplanation: 'For a deadlock to occur, all four Coffman conditions must hold simultaneously:\n1. Mutual Exclusion: At least one resource is held in a non-shareable mode.\n2. Hold and Wait: A process holds at least one resource and requests additional resources held by other processes.\n3. No Preemption: Resources cannot be forcibly taken away; they must be released voluntarily.\n4. Circular Wait: A closed chain of processes exists where each process waits for a resource held by the next process.',
      example: 'Real-world example: A single-lane bridge where two cars approach from opposite directions. Neither can move forward without the other backing up.\nIn code (Threading):\nThread A locks Mutex 1, requests Mutex 2.\nThread B locks Mutex 2, requests Mutex 1.\nBoth threads freeze forever.',
      importantPoints: [
        'Breaking any ONE of the four Coffman conditions guarantees deadlock prevention.',
        'Bankers Algorithm is used for deadlock avoidance in safe state allocation.',
        'Deadlock detection uses Resource Allocation Graphs (RAG) and cycle detection.'
      ],
      commonMistakes: [
        'Confusing deadlock with starvation: Deadlocked processes will never execute unless externally terminated, whereas starved processes could eventually execute if priority improves.',
        'Assuming timeouts completely solve deadlocks (they recover, but do not prevent).'
      ],
      interviewTips: 'Common exam/interview question: "How does resource ordering prevent deadlocks?" (Answer: Enforcing a strict numerical order for acquiring locks eliminates the Circular Wait condition).'
    };
  }

  if (q.includes('binary search')) {
    return {
      simpleExplanation: 'Binary search is an efficient algorithm that finds the position of a target value within a sorted array by repeatedly dividing the search interval in half.',
      detailedExplanation: 'Binary search compares the target value to the middle element of the array. If they are equal, the index is returned. If the target is smaller, the search continues in the left half; if larger, it continues in the right half. Because the problem space is halved in every iteration, its time complexity is O(log n).',
      example: `// C++ Binary Search Implementation
int binarySearch(int arr[], int n, int target) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2; // Prevents integer overflow
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1; // Not found
}`,
      importantPoints: [
        'The input array MUST be sorted prior to binary search.',
        'Time Complexity: Best O(1), Average O(log n), Worst O(log n).',
        'Space Complexity: O(1) for iterative, O(log n) for recursive stack.'
      ],
      commonMistakes: [
        'Calculating mid as (low + high) / 2, which can cause 32-bit signed integer overflow when low + high > 2,147,483,647. Always use low + (high - low) / 2.',
        'Off-by-one errors with while condition (low <= high vs low < high) and updating low = mid + 1 vs high = mid - 1.'
      ],
      interviewTips: 'Expect questions on "Binary Search on Answer" (e.g., Book Allocation Problem, Aggressive Cows, or Painter Partition).'
    };
  }

  // Generic structured template for any subject/question
  return {
    simpleExplanation: `In ${subject}, "${question}" addresses a core architectural or algorithmic concept designed to handle specific operational constraints efficiently.`,
    detailedExplanation: `Detailed breakdown of ${question}:\n• Primary Principle: Systematic decomposition of the underlying problem according to fundamental ${subject} paradigms.\n• Mechanics: Works through coordinated input-output mappings, maintaining integrity, efficiency, and resource bounds.\n• Academic Context: Standard component of undergraduate engineering syllabi tested in both theory and practical lab exams.`,
    example: `// Example conceptual demonstration for ${subject}\n// Topic: ${question}\n// Demonstrates standard idiomatic structure\nfunction demonstrateConcept() {\n    console.log("Analyzing concept: ${question}");\n    // Standard execution flow verifying state\n    return true;\n}`,
    importantPoints: [
      `Review core definitions and mathematical/computational foundations in ${subject}.`,
      'Pay close attention to boundary cases, asymptotic limits, and edge conditions.',
      'Always refer to standard textbook references (e.g., Cormen, Silberschatz, Kurose).'
    ],
    commonMistakes: [
      'Overlooking boundary/base conditions in edge test cases.',
      'Misinterpreting time-memory trade-offs in real-time or distributed implementations.'
    ],
    interviewTips: `Prepare a crisp 2-minute elevator pitch explaining "${question}", followed by a diagram or code walkthrough on the whiteboard.`
  };
}

// ==========================================
// 5. PRACTICE QUESTION EVALUATOR AI
// ==========================================

export async function evaluatePracticeAnswerAI(question, studentAnswer) {
  const prompt = `You are an AI Engineering Exam Grader.
Question: "${question.question_text}"
Question Type: "${question.question_type}"
Correct Reference Answer: "${question.correct_answer}"
Student's Submitted Answer: "${studentAnswer}"

Evaluate the student's submission carefully:
1. Is it correct? (true/false)
2. Assign a score from 0 to 10.
3. Provide constructive feedback explaining why it is correct or incorrect.
4. Provide a 1-sentence tip on how they can improve or what topic to study next.

Return ONLY a valid JSON object:
{
  "isCorrect": true | false,
  "score": 10,
  "feedback": "...",
  "improvementTip": "..."
}`;

  const raw = await callGemini(prompt);
  const parsed = extractJson(raw);
  if (parsed && typeof parsed.score === 'number') {
    return parsed;
  }

  // Fallback evaluator
  const cleanStudent = studentAnswer.trim().toLowerCase();
  const cleanCorrect = question.correct_answer.trim().toLowerCase();

  const isExact = cleanStudent === cleanCorrect || cleanStudent.includes(cleanCorrect) || cleanCorrect.includes(cleanStudent);
  const score = isExact ? 10 : (cleanStudent.length > 20 ? 5 : 2);

  return {
    isCorrect: isExact,
    score: score,
    feedback: isExact 
      ? `Great job! Your answer matches the key concepts: ${question.explanation}`
      : `Partially or incorrect. The standard reference answer is: "${question.correct_answer}". ${question.explanation}`,
    improvementTip: isExact 
      ? 'Well done! Try tackling a Hard difficulty question in this subject next.' 
      : 'Review the theoretical chapter and note down key definitions before trying again.'
  };
}
