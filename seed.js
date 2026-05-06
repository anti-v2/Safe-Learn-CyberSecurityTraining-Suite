require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const User = require('./models/User.model')
const Module = require('./models/Module.model')

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI)
  console.log('Connected. Seeding...')

  await User.deleteMany({})
  await Module.deleteMany({})

  const hash = await bcrypt.hash('password123', 12)

  const [admin, instructor] = await User.insertMany([
    { name: 'Admin User',      email: 'admin@safelearn.dev',      passwordHash: hash, role: 'admin' },
    { name: 'Instructor Jane', email: 'instructor@safelearn.dev', passwordHash: hash, role: 'instructor' },
    { name: 'Learner John',    email: 'learner@safelearn.dev',    passwordHash: hash, role: 'learner' },
  ])

  await Module.insertMany([
    {
      title: 'Introduction to Web Security',
      description: 'Foundational concepts every web developer must know.',
      content: `# Web Security Fundamentals

Web security is the practice of protecting websites and web applications from attacks.

## Key Concepts

**Confidentiality** — Only authorized users access sensitive data.
**Integrity** — Data is not tampered with in transit.
**Availability** — Services remain accessible to legitimate users.

## Common Threats
- Cross-Site Scripting (XSS)
- SQL Injection
- CSRF attacks
- Broken Authentication

Always validate input on the server, never trust the client.`,
      type: 'lesson', difficulty: 'beginner', estimatedMinutes: 10,
      isPublished: true, order: 1, createdBy: instructor._id, tags: ['web', 'fundamentals'],
      questions: [
        { text: 'Which of these is NOT a web security goal?', options: ['Confidentiality', 'Integrity', 'Availability', 'Complexity'], correctAnswer: 'Complexity', explanation: 'CIA triad: Confidentiality, Integrity, Availability.', points: 10 },
        { text: 'Where should input validation happen?', options: ['Client only', 'Server only', 'Both client and server', 'Neither'], correctAnswer: 'Both client and server', explanation: 'Always validate server-side; client validation is UX only.', points: 10 },
      ],
    },
    {
      title: 'XSS Attack Simulation',
      description: 'Hands-on lab: detect and prevent Cross-Site Scripting.',
      content: `# Cross-Site Scripting (XSS)

XSS allows attackers to inject malicious scripts into web pages viewed by other users.

## Types of XSS

**Stored XSS** — Payload persisted in the database (e.g., in a comment).
**Reflected XSS** — Payload reflected off the server in a response.
**DOM-based XSS** — Payload executed via DOM manipulation.

## Prevention
\`\`\`javascript
// BAD — directly inserting user input
element.innerHTML = userInput

// GOOD — use textContent
element.textContent = userInput

// GOOD — sanitize with DOMPurify
element.innerHTML = DOMPurify.sanitize(userInput)
\`\`\`

Always encode output and use Content Security Policy (CSP) headers.`,
      type: 'simulation', difficulty: 'intermediate', estimatedMinutes: 20,
      isPublished: true, order: 2, createdBy: instructor._id, tags: ['xss', 'simulation'],
      questions: [
        { text: 'Which XSS type stores the payload in the database?', options: ['Reflected', 'Stored', 'DOM-based', 'Blind'], correctAnswer: 'Stored', explanation: 'Stored XSS is the most dangerous — it affects all users who view the page.', points: 10 },
        { text: 'What property is safe for inserting untrusted text?', options: ['innerHTML', 'outerHTML', 'textContent', 'insertAdjacentHTML'], correctAnswer: 'textContent', explanation: 'textContent treats value as plain text, never as HTML.', points: 10 },
      ],
    },
    {
      title: 'SQL Injection Deep Dive',
      description: 'Understand and prevent SQL injection attacks.',
      content: `# SQL Injection

SQL injection occurs when user input is incorporated unsafely into a database query.

## Classic Example

\`\`\`sql
-- Input: ' OR '1'='1
SELECT * FROM users WHERE email = '' OR '1'='1'
-- Returns ALL users!
\`\`\`

## Prevention

**1. Parameterized queries (best practice)**
\`\`\`javascript
db.query('SELECT * FROM users WHERE email = ?', [userEmail])
\`\`\`

**2. ORM (e.g., Mongoose)**
\`\`\`javascript
User.findOne({ email: userEmail }) // Safe by default
\`\`\`

**3. Input validation**
Always whitelist expected input formats.`,
      type: 'simulation', difficulty: 'intermediate', estimatedMinutes: 25,
      isPublished: true, order: 3, createdBy: instructor._id, tags: ['sqli', 'database'],
      questions: [
        { text: 'What is the best defense against SQL injection?', options: ['Input length limits', 'Parameterized queries', 'Client-side validation', 'Captcha'], correctAnswer: 'Parameterized queries', explanation: 'Parameterized queries separate data from code, making injection impossible.', points: 10 },
      ],
    },
    {
      title: 'JWT Authentication Best Practices',
      description: 'Secure implementation of JSON Web Tokens.',
      content: `# JWT Authentication

JSON Web Tokens are a compact, self-contained way to transmit information securely.

## Structure
\`header.payload.signature\`

- **Header** — algorithm & type
- **Payload** — claims (userId, role, exp)
- **Signature** — verifies integrity

## Best Practices
- Set short expiry (15min–7d depending on sensitivity)
- Store in memory or httpOnly cookies — NOT localStorage for sensitive apps
- Always verify signature server-side
- Rotate secrets regularly
- Invalidate tokens on logout (blocklist or short TTL)

\`\`\`javascript
// Sign
const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })

// Verify
const decoded = jwt.verify(token, process.env.JWT_SECRET)
\`\`\``,
      type: 'lesson', difficulty: 'advanced', estimatedMinutes: 20,
      isPublished: true, order: 4, createdBy: instructor._id, tags: ['jwt', 'auth'],
      questions: [
        { text: 'Where is the safest place to store a JWT in a browser?', options: ['localStorage', 'sessionStorage', 'httpOnly cookie', 'URL parameter'], correctAnswer: 'httpOnly cookie', explanation: 'httpOnly cookies cannot be accessed by JavaScript, preventing XSS theft.', points: 10 },
      ],
    },
  ])

  console.log('✅ Seeded: 3 users, 4 modules')
  console.log('Login credentials (password: password123):')
  console.log('  admin@safelearn.dev       (admin)')
  console.log('  instructor@safelearn.dev  (instructor)')
  console.log('  learner@safelearn.dev     (learner)')
  process.exit(0)
}

seed().catch(e => { console.error(e); process.exit(1) })
