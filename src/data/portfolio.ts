// Every fact here comes from Bhavya Namani's résumé. Do not add anything that is not in it.

export type Link = { label: string; href: string }

export type Project = {
  id: string
  name: string
  tagline: string
  category: string
  summary: string
  features: string[]
  stack: string[]
  stats?: { value: string; label: string }[]
  /** Only links Bhavya has confirmed. None are listed on the résumé yet. */
  links: Link[]
}

export type Milestone = {
  date: string
  title: string
  place: string
  body?: string
  points?: string[]
}

export const profile = {
  name: 'Bhavya Namani',
  firstName: 'Bhavya',
  lastName: 'Namani',
  location: 'Hyderabad, India',
  headline: 'B.Tech student in Artificial Intelligence and Machine Learning',
  roles: [
    'AI & ML student',
    'Deep learning builder',
    'Computer vision developer',
    'Full-stack developer',
  ],
  intro:
    'I build deep learning models, computer vision systems and full-stack applications, and I want to apply machine learning to real-world products and systems.',
  about:
    'I have shipped end-to-end ML pipelines, trained and optimized neural networks on multi-GPU setups, and deployed models behind practical, production-minded applications.',
  email: 'bhavnamani2006@gmail.com',
  github: 'https://github.com/bhavnamani',
  linkedin: 'https://www.linkedin.com/in/bhavyanamani',
  resume: `${import.meta.env.BASE_URL}Bhavya-Namani-Resume.pdf`,
}

export const internship = {
  role: 'Summer Intern',
  org: 'Centre for Nondestructive Evaluation (CNDE), IIT Madras',
  place: 'Chennai, India',
  dates: '1 June – 31 July 2026',
  stats: [
    { value: '> 0.99', label: 'SSIM on held-out simulation data' },
    { value: '≈ 6×', label: 'reduction in epoch time' },
  ],
  points: [
    'Designed a deep learning framework for spatiotemporal physical field reconstruction using UNet++ with CBAM attention, generalizing to unseen structural configurations.',
    'Built end-to-end ML pipelines for heterogeneous data sources, resolving training instability (amplitude collapse, interpolation artifacts, rollout divergence) with Gradient Difference Loss, measurement masking and gradient clipping.',
    'Implemented multi-step rollout training with scheduled sampling, and optimized distributed training with HuggingFace Accelerate and fp16 mixed precision across dual GPUs.',
  ],
}

export const projects: Project[] = [
  {
    id: 'cryptonex',
    name: 'CryptoNex',
    tagline: 'Post-quantum cryptography migration platform',
    category: 'Security tooling',
    summary:
      'An 11-phase static-analysis platform that scans GitHub repositories or ZIP uploads for cryptographic usage and produces confidence-scored, evidence-backed findings.',
    stats: [
      { value: '7', label: 'languages' },
      { value: '29', label: 'algorithms detected' },
      { value: '15', label: 'manifest formats' },
    ],
    features: [
      'CI/CD policy gate and scan-to-scan drift reports that block weak algorithms (MD5, DES, RSA < 2048).',
      'CBOM export and migration planning from RSA/ECDSA to ML-KEM/ML-DSA.',
      'Hardened for untrusted input: scanned code is never executed, ZIP paths are validated, sizes are limited, secrets are redacted and CORS uses a strict allowlist.',
    ],
    stack: ['FastAPI', 'React'],
    links: [],
  },
  {
    id: 'genecode',
    name: 'GeneCode',
    tagline: 'Genetic disease prediction platform',
    category: 'Machine learning · Full stack',
    summary:
      'A full-stack web platform that predicts hereditary disease risk using a Random Forest model trained on medical datasets.',
    features: [
      'Data preprocessing with Pandas.',
      'Collaborated across the stack to ship an AI health chatbot.',
      'Location-based hospital finder.',
    ],
    stack: ['Flask', 'HTML', 'CSS', 'JavaScript', 'Random Forest', 'Pandas'],
    links: [],
  },
  {
    id: 'gestures',
    name: 'Hand Gesture Recognition',
    tagline: 'Real-time computer vision system',
    category: 'Computer vision',
    summary:
      'Tracks hand landmarks from a live webcam feed and classifies gestures — thumbs up, open palm and fist — in real time.',
    features: [
      'Hand landmark tracking with MediaPipe.',
      'Designed for low-latency inference.',
      'Live predictions drawn as overlays directly on the video stream.',
    ],
    stack: ['Python', 'OpenCV', 'MediaPipe'],
    links: [],
  },
]

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'Java', 'C', 'SQL'] },
  { group: 'AI and machine learning', items: ['PyTorch', 'Scikit-learn', 'NumPy', 'Pandas', 'OpenCV', 'MediaPipe'] },
  { group: 'Backend and tools', items: ['FastAPI', 'Flask', 'SQLAlchemy', 'Git', 'GitHub', 'pytest', 'Vercel', 'VS Code', 'PyCharm'] },
  { group: 'Web', items: ['HTML', 'CSS', 'JavaScript', 'React', 'Streamlit'] },
  { group: 'Working with people', items: ['Problem solving', 'Team collaboration', 'Communication', 'Public speaking'] },
]

export const education = {
  degree: 'B.Tech in Artificial Intelligence and Machine Learning',
  school: 'Geethanjali College of Engineering and Technology (JNTUH)',
  place: 'Hyderabad, India',
  dates: '2024 – 2028 (expected)',
  cgpa: '9.35',
  coursework: [
    'Statistics for Machine Learning', 'Artificial Intelligence', 'Data Warehousing and Data Mining',
    'Data Structures', 'Design and Analysis of Algorithms', 'Operating Systems', 'DBMS',
    'Computer Networks', 'Object-Oriented Programming', 'Web Technologies', 'Computer Architecture',
  ],
}

export const timeline: Milestone[] = [
  {
    date: '2024',
    title: 'Started B.Tech in AI & ML',
    place: 'Geethanjali College of Engineering and Technology (JNTUH)',
    body: 'CGPA 9.35 so far.',
  },
  {
    date: '2024',
    title: 'AI with Machine Learning',
    place: 'E-Cell, BITS Pilani',
    body: 'Online course and certification.',
  },
  {
    date: 'Jun 2026',
    title: 'Summer Intern, CNDE IIT Madras',
    place: 'Chennai, India · 1 June – 31 July 2026',
    points: internship.points,
  },
  {
    date: 'Sep 2026',
    title: 'Top 15 teams, Codeathon at Microsoft',
    place: 'Hyderabad (Forge Alumnus)',
  },
  {
    date: '2028',
    title: 'Graduation (expected)',
    place: 'B.Tech in Artificial Intelligence and Machine Learning',
  },
]

export const karate = {
  summary: 'International karate athlete. Represented India at the World Karate Championships held in Germany and Canada.',
  medals: ['silver', 'bronze', 'bronze'] as const,
}

export const hackathons = [
  'Selected among the top 15 teams at the Codeathon at Microsoft, Hyderabad (Forge Alumnus), September 2026.',
  'Selected for the Smart India Hackathon (SIH) internal hackathon at the institutional level.',
]

export const certifications: { name: string; issuer: string; year?: string; href?: string }[] = [
  { name: 'AI with Machine Learning', issuer: 'E-Cell, BITS Pilani', year: '2024' },
  { name: 'SQL (Basic)', issuer: 'HackerRank', href: 'https://www.hackerrank.com/certificates/0314e2fe715c' },
  {
    name: 'Python Essentials 1',
    issuer: 'Cisco Networking Academy',
    href: 'https://drive.google.com/file/d/19nje2j5uFAM6Gd5_4TQIDzOBk8qOlesV/view?usp=sharing',
  },
]
