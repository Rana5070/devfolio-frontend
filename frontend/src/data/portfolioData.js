import {
  FaReact, FaNodeJs, FaPython, FaGitAlt, FaDocker, FaAws, FaHtml5,
  FaCode, FaServer, FaDatabase, FaBrain, FaCogs, FaCloud,
} from 'react-icons/fa';
import {
  SiTypescript, SiJavascript, SiMongodb, SiPostgresql,
  SiTailwindcss, SiNextdotjs, SiRedux, SiGraphql, SiFirebase,
  SiTensorflow, SiFastapi,
} from 'react-icons/si';

export const personalInfo = {
  name: 'Rana Hamad Iftikhar',
  initials: 'RH',
  firstName: 'Rana',
  title: 'Full-Stack Developer & AI Engineer',
  subtitle: 'Based in Faisalabad, Pakistan',
  location: 'Faisalabad, Pakistan',
  email: 'ranahamadiftikhar@gmail.com',
  phone: '+92 307 1717541',
  github: 'https://github.com/Rana5070',
  linkedin: 'https://www.linkedin.com/in/rana-hamad-iftikhar-0156b528a/',
  twitter: 'https://twitter.com/',
  available: true,
  roles: [
    'Full-Stack Developer',
    'AI & ML Engineer',
    'n8n Automation Expert',
    'React Specialist',
    'Python Developer',
  ],
  bio: 'I build cutting-edge web applications and AI-powered solutions. From responsive frontends to scalable backends, workflow automation with n8n, and machine learning pipelines I craft digital experiences that drive real results.',
  heroStats: [
    { num: 10, suffix: '+', label: 'Projects Built' },
    { num: 2, suffix: '+', label: 'Years Experience' },
    { num: 8, suffix: '+', label: 'Technologies' },
    { num: 5, suffix: '+', label: 'Happy Clients' },
  ],
  aboutStats: [
    { num: 10, suffix: '+', label: 'Projects Done' },
    { num: 8, suffix: '+', label: 'Technologies' },
    { num: 2, suffix: '+', label: 'Years Exp.' },
    { num: 3, suffix: '+', label: 'Industries' },
  ],
};

export const marqueeItems = [
  { label: 'React', Icon: FaReact, color: '#61dafb' },
  { label: 'JavaScript', Icon: SiJavascript, color: '#f7df1e' },
  { label: 'Python', Icon: FaPython, color: '#3572a5' },
  { label: 'Node.js', Icon: FaNodeJs, color: '#68a063' },
  { label: 'TypeScript', Icon: SiTypescript, color: '#3178c6' },
  { label: 'MongoDB', Icon: SiMongodb, color: '#47a248' },
  { label: 'TailwindCSS', Icon: SiTailwindcss, color: '#06b6d4' },
  { label: 'Next.js', Icon: SiNextdotjs, color: '#fff' },
  { label: 'Docker', Icon: FaDocker, color: '#2496ed' },
  { label: 'TensorFlow', Icon: SiTensorflow, color: '#ff6f00' },
  { label: 'FastAPI', Icon: SiFastapi, color: '#009688' },
  { label: 'PostgreSQL', Icon: SiPostgresql, color: '#336791' },
  { label: 'GraphQL', Icon: SiGraphql, color: '#e10098' },
  { label: 'Git', Icon: FaGitAlt, color: '#f05032' },
  { label: 'AWS', Icon: FaAws, color: '#ff9900' },
  { label: 'HTML5', Icon: FaHtml5, color: '#e34f26' },
];

export const services = [
  { id: 1, Icon: FaCode, title: 'Full-Stack Development', description: 'End-to-end web applications with React, Next.js, Node.js and MongoDB. Pixel-perfect UIs with robust backend architecture.', tags: ['React', 'Node.js', 'MongoDB', 'REST API'], color: '#b5f23d' },
  { id: 2, Icon: FaBrain, title: 'AI Development', description: 'Custom AI solutions using OpenAI, LangChain and Python. Intelligent chatbots, content generation and AI-powered search.', tags: ['OpenAI', 'LangChain', 'Python', 'GPT-4'], color: '#b5f23d' },
  { id: 3, Icon: SiTensorflow, title: 'Machine Learning', description: 'Predictive models, data pipelines, and NLP. From Jupyter notebooks to production-ready ML APIs deployed at scale.', tags: ['TensorFlow', 'Scikit-learn', 'FastAPI', 'Data Science'], color: '#b5f23d' },
  { id: 4, Icon: FaCogs, title: 'n8n Automation', description: 'Intelligent workflow automation connecting 50+ apps. Automate WhatsApp notifications, lead generation and invoice processing.', tags: ['n8n', 'Webhooks', 'WhatsApp API', 'Zapier'], color: '#b5f23d' },
  { id: 5, Icon: FaDatabase, title: 'Database Architecture', description: 'Optimised schema design for relational and NoSQL databases. Query tuning, indexing strategies and data migration expertise.', tags: ['MongoDB', 'PostgreSQL', 'Redis', 'Oracle'], color: '#b5f23d' },
  { id: 6, Icon: FaCloud, title: 'Cloud & DevOps', description: 'CI/CD pipelines, Docker containerisation and cloud deployments on AWS, Vercel and Netlify with high availability.', tags: ['Docker', 'AWS', 'Netlify', 'CI/CD'], color: '#b5f23d' },
];

export const projects = [
  { id: 1, title: 'AI Route Finding Visualization', category: 'AI / ML', desc: 'Visualizes AI pathfinding algorithms (A*, Dijkstra, BFS, DFS) on interactive grids with step-by-step animation and performance comparison.', tags: ['Python', 'AI', 'Algorithms'], image: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=80', github: 'https://github.com/Rana5070', live: 'https://github.com/Rana5070', featured: true, year: '2024' },
  { id: 2, title: 'n8n WhatsApp Automation', category: 'Automation', desc: 'Automated WhatsApp messaging workflows — sends alerts, appointment reminders and lead follow-ups automatically without code.', tags: ['n8n', 'WhatsApp API', 'Automation'], image: 'https://images.unsplash.com/photo-1611746872915-64382b5c76da?w=800&q=80', github: 'https://github.com/Rana5070', live: 'https://github.com/Rana5070', featured: true, year: '2024' },
  { id: 3, title: 'Finals Marks Prediction', category: 'AI / ML', desc: 'ML model that predicts final exam scores from continuous assessment data. Trained on real FAST university data with 87% accuracy.', tags: ['Python', 'Scikit-learn', 'ML'], image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80', github: 'https://github.com/Rana5070', live: 'https://github.com/Rana5070', featured: true, year: '2024' },
  { id: 4, title: 'AI Sudoku Solver', category: 'AI / ML', desc: 'Intelligent Sudoku solver using backtracking algorithm with constraint propagation. Solves any valid Sudoku puzzle in milliseconds.', tags: ['Python', 'AI', 'Backtracking'], image: 'https://images.unsplash.com/photo-1507146153580-69a1fe6d8aa1?w=800&q=80', github: 'https://github.com/Rana5070', live: 'https://github.com/Rana5070', featured: false, year: '2024' },
  { id: 5, title: 'Cisco Multi-Campus Network', category: 'Networking', desc: 'Designed and implemented multi-campus network topology in Cisco Packet Tracer with VLANs, routing protocols and security.', tags: ['Cisco', 'VLAN', 'Networking'], image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80', github: 'https://github.com/Rana5070', live: 'https://github.com/Rana5070', featured: false, year: '2024' },
  { id: 6, title: 'Web-Based SQL Project', category: 'Full-Stack', desc: 'Full-stack web application with complete SQL database backend, complex queries, stored procedures and a React frontend dashboard.', tags: ['React', 'SQL', 'Node.js'], image: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=80', github: 'https://github.com/Rana5070', live: 'https://github.com/Rana5070', featured: false, year: '2023' },
];
export const projectCategories = ['All', 'AI / ML', 'Automation', 'Full-Stack', 'Networking'];

export const skillBars = [
  { name: 'React / Next.js', pct: 88, Icon: FaReact, color: '#61dafb' },
  { name: 'Python / AI/ML', pct: 85, Icon: FaPython, color: '#3572a5' },
  { name: 'Node.js / Express', pct: 80, Icon: FaNodeJs, color: '#68a063' },
  { name: 'n8n Automation', pct: 82, Icon: FaCogs, color: '#ef6631' },
  { name: 'JavaScript', pct: 86, Icon: SiJavascript, color: '#f7df1e' },
  { name: 'MongoDB / SQL', pct: 78, Icon: SiMongodb, color: '#47a248' },
];

export const techGrid = [
  { Icon: FaReact, label: 'React', color: '#61dafb' },
  { Icon: SiJavascript, label: 'JavaScript', color: '#f7df1e' },
  { Icon: SiTypescript, label: 'TypeScript', color: '#3178c6' },
  { Icon: FaPython, label: 'Python', color: '#3572a5' },
  { Icon: FaNodeJs, label: 'Node.js', color: '#68a063' },
  { Icon: SiMongodb, label: 'MongoDB', color: '#47a248' },
  { Icon: SiPostgresql, label: 'PostgreSQL', color: '#336791' },
  { Icon: SiTailwindcss, label: 'Tailwind', color: '#06b6d4' },
  { Icon: SiNextdotjs, label: 'Next.js', color: '#ffffff' },
  { Icon: FaCogs, label: 'n8n', color: '#ef6631' },
  { Icon: FaDocker, label: 'Docker', color: '#2496ed' },
  { Icon: FaAws, label: 'AWS', color: '#ff9900' },
  { Icon: SiGraphql, label: 'GraphQL', color: '#e10098' },
  { Icon: SiRedux, label: 'Redux', color: '#764abc' },
  { Icon: SiFirebase, label: 'Firebase', color: '#ffca28' },
  { Icon: FaGitAlt, label: 'Git', color: '#f05032' },
];

export const experience = [
  { id: 1, role: 'Digital Marketing Manager', company: 'Clothing Brand — Internship', period: 'Oct 2024 – Jan 2025', type: 'Internship', desc: 'Managed digital marketing campaigns and social media presence. Implemented automation workflows using n8n to streamline communication and reporting processes.', tags: ['Digital Marketing', 'n8n', 'Automation', 'Social Media'] },
  { id: 2, role: 'Head of Basketball', company: 'FAST National University', period: 'Aug 2024 – Jun 2025', type: 'Society', desc: 'Led and managed the university basketball society, organizing tournaments, coordinating team schedules and building a competitive sports culture on campus.', tags: ['Leadership', 'Event Management', 'Team Building'] },
  { id: 3, role: 'Hockey Team Captain', company: 'Punjab Daanish School Boys, Fazilpur', period: '2020 – 2023', type: 'Leadership', desc: 'Captained the school hockey team, leading practice sessions and competitive matches across district tournaments. Developed strong leadership and teamwork skills.', tags: ['Leadership', 'Sports', 'Team Management'] },
];

export const education = [
  { degree: 'BS Computer Science', school: 'FAST National University of Computing and Emerging Sciences', period: '2023 – Present', note: 'Currently enrolled — Full-time' },
  { degree: 'Intermediate (FSc)', school: 'Punjab Daanish School Boys, Fazilpur, District Rajan Pur', period: '2021 – 2023', note: 'Pre-Engineering' },
  { degree: 'Matriculation', school: 'Punjab Daanish School Boys, Fazilpur, District Rajan Pur', period: '2020 – 2021', note: 'Science Group' },
];

export const cvData = {
  name: 'Rana Hamad Iftikhar', email: 'ranahamadiftikhar@gmail.com',
  phone: '+92 307 1717541', github: 'github.com/Rana5070',
  linkedin: 'linkedin.com/in/rana-hamad-iftikhar-0156b528a',
  location: 'Faisalabad, Pakistan',
  summary: 'Motivated Computer Science student at FAST NUCES with hands-on experience in full-stack web development, AI/ML, and workflow automation using n8n. Skilled in Python, JavaScript, React, and Node.js. Passionate about building impactful digital solutions.',
  skills: ['Python, C++, C, JavaScript, jQuery, SQL, HTML, CSS, React, JSON, NASM', 'GitHub, VS Code, n8n, Cisco, Oracle, Jupyter Notebook, Figma, Draw.io, Canva', 'Data Structures & Algorithms, OOP, API Integration, Database Design, Workflow Automation', 'Graphics Designing, Video Editing, Technical Writing'],
  languages: ['English (C1)', 'Urdu (C2)'],
};
