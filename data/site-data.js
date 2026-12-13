/* =====================================================================
   SITE CONTENT — edit this file to update the portfolio.
   No database, no build step: change the text below, save, push.

   • Add a project      → copy one object inside `projects`
   • Add a certificate  → put the image in /images, add an entry to `certifications`
   • Add a job / role   → add an entry to `experience`
   Documents for the Workspace page live in /pdfs (see data/documents.js).
   ===================================================================== */

window.SITE_DATA = {

  profile: {
    name: 'Muhammad Saad Afridi',
    shortName: 'Muhammad Afridi',
    email: 'saada5ridi@gmail.com',
    location: 'Peshawar, Pakistan',
    timezone: 'Asia/Karachi',
    status: 'Building SAMUFORGE',
    roles: [
      'Software Developer',
      'Founder of SAMUFORGE',
      'MERN Stack Developer',
      'Java & Android Developer',
      'Data Analyst'
    ],
    socials: [
      { label: 'GitHub',    url: 'https://github.com/MuhammadAfridi1' },
      { label: 'Instagram', url: 'https://www.instagram.com/mafridi_01/' },
      { label: 'SAMUFORGE', url: 'https://samuforge.com' }
    ]
  },

  stats: [
    { value: 5,  suffix: '',  label: 'Projects shipped' },
    { value: 16, suffix: '',  label: 'Certifications' },
    { value: 4,  suffix: '',  label: 'Languages spoken' },
    { value: 1,  suffix: '',  label: 'Startup founded' }
  ],

  /* ---------------------------------------------------------------
     PROJECTS
     category : used by the filter chips (Java · MERN · Python · Startup …)
     art      : animated card header → 'player' | 'map' | 'pulse' | 'library' | 'forge'
     links    : any number of { label, url }
     --------------------------------------------------------------- */
  projects: [
    {
      id: 'samuforge',
      title: 'SAMUFORGE',
      tagline: 'My software studio, live at samuforge.com',
      category: 'Startup',
      year: '2026',
      featured: true,
      art: 'forge',
      logo: 'images/samuforge-logo.svg',
      accent: '#818CF8',
      summary: 'A small software studio I founded. We build mobile apps, websites and online stores, and turn scattered spreadsheets into reports and dashboards people can rely on.',
      highlights: [
        'Six service lines: mobile apps, full-stack web, e-commerce, Power BI, Microsoft Office solutions and SPSS statistical analysis',
        'Five-stage delivery process: discovery, plan & design, build, test, launch & support',
        'Brand, website and client workflow designed and launched from scratch'
      ],
      stack: ['Flutter', 'React', 'Node.js', 'MongoDB', 'Power BI'],
      links: [{ label: 'Visit samuforge.com', url: 'https://samuforge.com' }]
    },
    {
      id: 'servenear',
      title: 'ServeNear',
      tagline: 'Find trusted local service providers',
      category: 'MERN',
      year: '2025',
      art: 'map',
      accent: '#4ADE80',
      summary: 'A MERN-stack platform that connects customers with nearby service providers such as plumbers, electricians and other trades, so finding help is a search instead of a phone chain.',
      highlights: [
        'Browse providers by service category and location',
        'Provider profiles with the services they offer',
        'REST API built with Express and Node.js on a MongoDB data model',
        'Responsive React front end for customers and providers'
      ],
      stack: ['MongoDB', 'Express', 'React', 'Node.js'],
      links: [{ label: 'View source on GitHub', url: 'https://github.com/MuhammadAfridi1/servenear' }]
    },
    {
      id: 'spotify-artistic-player',
      title: 'Spotify Artistic Player',
      tagline: 'A music player with an artistic interface',
      category: 'Java',
      year: '2025',
      art: 'player',
      accent: '#1ED760',
      summary: 'A Java music player inspired by Spotify, focused on presentation: an expressive, art-driven interface around the core listening experience.',
      highlights: [
        'Play, pause, skip and seek playback controls',
        'Playlist and track browsing',
        'Custom-styled, artistic UI written in Java'
      ],
      stack: ['Java', 'OOP', 'GUI'],
      links: [{ label: 'GitHub profile', url: 'https://github.com/MuhammadAfridi1' }]
    },
    {
      id: 'heart-disease-predictor',
      title: 'Heart Disease Predictor',
      tagline: 'Predicting heart-disease risk from clinical data',
      category: 'Python',
      year: '2025',
      art: 'pulse',
      accent: '#FB7185',
      summary: 'A Python data-analysis project that explores patient clinical attributes and predicts the likelihood of heart disease.',
      highlights: [
        'Data cleaning and exploratory analysis of clinical features',
        'Visualisations of the relationships between risk factors',
        'Predictive model trained and evaluated on the dataset'
      ],
      stack: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Data Analysis'],
      links: [{ label: 'GitHub profile', url: 'https://github.com/MuhammadAfridi1' }]
    },
    {
      id: 'pdf-library-app',
      title: 'PDF Library App',
      tagline: 'Class material, organised on your phone',
      category: 'Java',
      year: '2025',
      art: 'library',
      accent: '#FBBF24',
      summary: 'An Android app in Java that stores PDFs for each class accurately and separately on the device, so notes and handouts never get mixed up.',
      highlights: [
        'Separate, organised storage for every class',
        'Add, open and manage PDF documents on the device',
        'Works fully offline with local storage'
      ],
      stack: ['Java', 'Android', 'Local Storage'],
      links: [{ label: 'GitHub profile', url: 'https://github.com/MuhammadAfridi1' }]
    }
  ],

  /* ---------------------------------------------------------------
     EXPERIENCE
     --------------------------------------------------------------- */
  experience: [
    {
      role: 'Founder & Chief Executive Officer',
      org: 'SAMUFORGE',
      url: 'https://samuforge.com',
      logo: 'images/samuforge-logo.svg',
      period: '2026 — Present',
      type: 'Startup',
      summary: 'Founded and run a small software studio: "Engineering ideas into reality". I lead client discovery, planning and delivery across apps, websites and data work.',
      points: [
        'Deliver mobile apps (Flutter), full-stack web apps (MERN) and e-commerce stores',
        'Build Power BI dashboards, advanced Excel models and SPSS statistical analysis for clients',
        'Set up the brand, website, service catalogue and a five-stage delivery process'
      ],
      tags: ['Leadership', 'Full-Stack', 'Mobile', 'Data']
    },
    {
      role: 'Computer Science Teacher',
      org: 'Barki College System, Peshawar',
      logo: 'images/barki-logo.svg',
      logoTile: true,
      period: 'Jan 2026 — Jun 2026',
      type: 'Contract',
      summary: 'Taught Computer Science to FSc-level students on a six-month contract.',
      points: [
        'Delivered lectures, prepared lesson plans and conducted assessments',
        'Evaluated student performance and gave academic guidance on core computer science concepts'
      ],
      tags: ['Teaching', 'Computer Science', 'Mentoring']
    },
    {
      role: 'Volunteer Tutor',
      org: 'Community',
      period: 'Volunteer',
      type: 'Teaching',
      summary: 'Helped students with their studies, explaining concepts clearly and building their confidence.',
      points: [],
      tags: ['Mentoring', 'Communication']
    }
  ],

  /* ---------------------------------------------------------------
     SKILLS
     --------------------------------------------------------------- */
  skills: [
    { group: 'Languages',       items: ['C', 'C++', 'Java', 'Python', 'JavaScript'] },
    { group: 'Web · MERN',      items: ['HTML', 'CSS', 'React', 'Node.js', 'Express', 'MongoDB'] },
    { group: 'Mobile',          items: ['Android', 'Java', 'Flutter'] },
    { group: 'Data',            items: ['Pandas', 'NumPy', 'Power BI', 'Excel', 'Data Visualization'] },
    { group: 'Tools',           items: ['Git', 'GitHub', 'MS Word', 'MS Excel', 'PowerPoint'] }
  ],

  /* ---------------------------------------------------------------
     SERVICES (each opens an email with the subject pre-filled)
     --------------------------------------------------------------- */
  services: [
    { title: 'Full-Stack Web Apps',   text: 'MERN applications from database design to a responsive front end.' },
    { title: 'Android Apps',          text: 'Native Java apps that are reliable, offline-friendly and simple to use.' },
    { title: 'Data Analysis',         text: 'Explore datasets, find the patterns and turn them into decisions.' },
    { title: 'Python Data Analysis',  text: 'Python workflows to organise, analyse and interpret structured data.' },
    { title: 'Excel Data Analysis',   text: 'Clean, structure and summarise spreadsheet data for better decisions.' },
    { title: 'Power BI Dashboards',   text: 'Focused dashboards that make key metrics easy to understand.' },
    { title: 'Data Visualization',    text: 'Complex information presented through clean, purposeful visuals.' },
    { title: 'Data Cleaning',         text: 'Messy datasets made usable: duplicates and inconsistencies removed.' }
  ],

  /* ---------------------------------------------------------------
     EDUCATION
     --------------------------------------------------------------- */
  education: [
    {
      title: "Bachelor's Degree in Computer Science",
      place: 'University of the People (UoPeople), Pasadena',
      period: '2024 — Present',
      text: 'Pursuing undergraduate studies in Computer Science.',
      logo: 'images/uopeople.webp'
    },
    {
      title: 'Higher Secondary Education',
      place: 'Govt Higher Secondary School, Sama Badaber',
      period: 'Graduated 2023',
      text: 'Completed higher secondary education with 90% marks.',
      logo: 'images/HighEduc.webp'
    }
  ],

  learningPlatforms: [
    { name: 'Coursera', text: 'Programming, data science and human physiology', logo: 'images/Coursera.webp' },
    { name: 'edX',      text: 'Courses from institutions including Harvard and MIT', logo: 'images/edx.webp' }
  ],

  /* ---------------------------------------------------------------
     LOGO RIBBON — places worked at, studied at or learned from.
     Shown as a scrolling, greyscale ribbon above the footer.
     tone : 'mono'  → drawn as a single-colour silhouette (wordmarks, icons)
            'color' → kept as a greyscale image (multi-colour logos)
     size : optional height multiplier (1 = default)
     --------------------------------------------------------------- */
  orgs: [
    { name: 'SAMUFORGE',                   role: 'Founded',  logo: 'images/samuforge-logo.svg',          tone: 'color', size: 1.05 },
    { name: 'Barki College System',        role: 'Taught',   logo: 'images/barki-logo.svg',              tone: 'color', size: 1.35 },
    { name: 'University of the People',    role: 'Studying', logo: 'images/uopeople.webp',               tone: 'mono',  size: 1.15 },
    { name: 'Coursera',                    role: 'Learned',  logo: 'images/orgs/coursera.svg',           tone: 'mono',  size: 0.85 },
    { name: 'edX',                         role: 'Learned',  logo: 'images/orgs/edx.svg',                tone: 'mono',  size: 0.95 },
    { name: 'Google',                      role: 'Certified', logo: 'images/orgs/google.svg',            tone: 'mono',  size: 0.85 },
    { name: 'IBM',                         role: 'Certified', logo: 'images/orgs/ibm.svg',               tone: 'mono',  size: 1.15 },
    { name: 'Microsoft',                   role: 'Certified', logo: 'images/orgs/microsoft.svg',         tone: 'mono',  size: 0.8 },
    { name: 'LinkedIn Learning',           role: 'Certified', logo: 'images/orgs/linkedin.svg',          tone: 'mono',  size: 0.8 },
    { name: 'World Health Organization',   role: 'Certified', logo: 'images/orgs/worldhealthorganization.svg', tone: 'mono', size: 0.95 },
    { name: 'Duke University',             role: 'Certified', logo: 'images/orgs/duke.svg',              tone: 'mono',  size: 1 },
    { name: 'University of Michigan',      role: 'Certified', logo: 'images/orgs/michigan.svg',          tone: 'mono',  size: 1 },
    { name: 'University of Pennsylvania',  role: 'Certified', logo: 'images/orgs/penn.svg',              tone: 'mono',  size: 1 },
    { name: 'UC San Diego',                role: 'Certified', logo: 'images/orgs/ucsd.svg',              tone: 'mono',  size: 0.9 },
    { name: 'UC Irvine',                   role: 'Certified', logo: 'images/orgs/uci.svg',               tone: 'mono',  size: 0.85 }
  ],

  /* ---------------------------------------------------------------
     CERTIFICATIONS — put the image in /images and add a line here
     --------------------------------------------------------------- */
  certifications: [
    { title: 'FUTURES: Android Programming', issuer: 'UC San Diego Extended Studies', category: 'Programming', img: 'images/Android-Programming.webp' },
    { title: 'CS50x: Introduction to Computer Science', issuer: 'Harvard University', category: 'Programming', img: 'images/CS50x.webp' },
    { title: 'Programming for Everybody', issuer: 'University of Michigan', category: 'Programming', img: 'images/ProgrammingforEverybody.webp' },
    { title: 'Create Your First Python Program', issuer: 'Microsoft', category: 'Programming', img: 'images/FirstPython.webp' },
    { title: 'GitHub Foundations', issuer: 'Microsoft', category: 'Programming', img: 'images/Github.webp' },
    { title: 'Programming Foundations: Fundamentals', issuer: 'LinkedIn Learning', category: 'Programming', img: 'images/Programmingfoundations.webp' },
    { title: 'Building AI Powered Chatbots', issuer: 'IBM', category: 'AI', img: 'images/AIPowered.webp' },
    { title: 'Introduction to Artificial Intelligence', issuer: 'IBM', category: 'AI', img: 'images/IntroAI.webp' },
    { title: 'Build & Deploy AI Messenger Chatbot', issuer: 'Coursera Guided Project', category: 'AI', img: 'images/BuildAndDeploy.webp' },
    { title: 'Google Soft Skills Program', issuer: 'Google · PAFLA', category: 'Professional', img: 'images/Softskills.webp' },
    { title: 'EF SET English Certificate', issuer: 'EF Standard English Test', category: 'Languages', img: 'images/EFSET.webp' },
    { title: 'IELTS Writing Section Skills Mastery', issuer: 'UC Irvine · Coursera', category: 'Languages', img: 'images/IELTS.webp' },
    { title: 'Korean First Step', issuer: 'Basic Korean language', category: 'Languages', img: 'images/Korean.webp' },
    { title: 'Introductory Human Physiology', issuer: 'Duke University', category: 'General', img: 'images/Duke.webp' },
    { title: 'Understanding Body Signals', issuer: 'University of Pennsylvania', category: 'General', img: 'images/Body Signals.webp' },
    { title: 'Rabies & One Health', issuer: 'World Health Organization', category: 'General', img: 'images/RabiesOneHealth.webp' }
  ]
};
