/* =========================================================
   PORTFOLIO DATA: edit this file to update the website.
   Everything on the page is rendered from these objects.

   • Add a project      → copy one object inside PROJECTS
   • Add a certificate  → put the image in /images (and the PDF in
                          /certificates if you have it), then add a
                          line to CERTIFICATES
   • Add a job / role   → add an entry to TIMELINE
   Documents for the Workspace page live in /pdfs (see data/documents.js).
   ========================================================= */

const PROFILE = {
  name: "Muhammad Saad Afridi",
  company: { name: "SAMUFORGE", role: "Founder & CEO", url: "https://samuforge.com", logo: "images/samuforge-logo.svg" },
  roles: [
    "Software Developer",
    "Founder of SAMUFORGE",
    "MERN Stack Developer",
    "Java & Android Developer",
    "Data Analyst",
  ],
  location: "Peshawar, Pakistan",
  timezone: "Asia/Karachi",
  email: "saada5ridi@gmail.com",
  studioEmail: "contact@samuforge.com",
  github: "https://github.com/MuhammadAfridi1",
  instagram: "https://www.instagram.com/mafridi_01/",
  photo: "images/profile.webp",
  about: [
    "I was born in 2005 in Peshawar, Pakistan, and I’m proud to belong to the Afridi clan of Khyber Pakhtunkhwa. Computer science has been a driving force in my life for as long as I can remember.",
    "I finished higher secondary school at Govt Higher Secondary School, Sama Badaber, with 90% marks, and I’m now studying for a bachelor’s in Computer Science at the University of the People, Pasadena.",
    "Alongside my degree I founded SAMUFORGE, a small software studio that builds apps, websites and data solutions. I’ve also completed a range of online courses (see Certifications), I speak English, Urdu and Pashto fluently, and my German is at upper-intermediate level.",
    "Outside academics I’ve volunteered as a tutor and played in football tournaments.",
  ],
};

const STATS = [
  { value: 5, suffix: "", label: "Projects shipped" },
  { value: 17, suffix: "", label: "Certifications" },
  { value: 4, suffix: "", label: "Languages spoken" },
  { value: 1, suffix: "", label: "Startup founded" },
];

const T = (f) => `images/tech/${f}.svg`;
const SKILLS = [
  {
    category: "Languages",
    items: [
      { name: "C", logo: T("c") },
      { name: "C++", logo: T("cplusplus") },
      { name: "Java", logo: T("java") },
      { name: "Python", logo: T("python") },
      { name: "JavaScript", logo: T("javascript") },
    ],
  },
  {
    category: "Web · MERN",
    items: [
      { name: "HTML", logo: T("html") },
      { name: "CSS", logo: T("css") },
      { name: "React", logo: T("react") },
      { name: "Node.js", logo: T("nodejs") },
      { name: "Express", logo: T("express") },
      { name: "MongoDB", logo: T("mongodb") },
    ],
  },
  {
    category: "Mobile",
    items: [
      { name: "Android", logo: T("android") },
      { name: "Java", logo: T("java") },
      { name: "Flutter", logo: T("flutter") },
    ],
  },
  {
    category: "Data",
    items: [
      { name: "Pandas", logo: T("pandas") },
      { name: "NumPy", logo: T("numpy") },
      { name: "Power BI", logo: T("powerbi") },
      { name: "Excel", logo: T("excel") },
      { name: "Data Visualization", logo: T("matplotlib") },
    ],
  },
  {
    category: "Tools",
    items: [
      { name: "Git", logo: T("git") },
      { name: "GitHub", logo: T("github") },
      { name: "MS Word", logo: T("word") },
      { name: "MS Excel", logo: T("excel") },
      { name: "PowerPoint", logo: T("powerpoint") },
    ],
  },
];

const TIMELINE = [
  {
    date: "2026 – Present",
    title: "Founder & Chief Executive Officer",
    org: "SAMUFORGE",
    place: "samuforge.com",
    logo: "images/samuforge-logo.svg",
    link: "https://samuforge.com",
    type: "Startup",
    summary: "Founded and run a small software studio: “Engineering ideas into reality”. I lead client discovery, planning and delivery across apps, websites and data work.",
    points: [
      "Deliver mobile apps (Flutter), full-stack web apps (MERN) and e-commerce stores",
      "Build Power BI dashboards, advanced Excel models and SPSS statistical analysis for clients",
      "Set up the brand, website, service catalogue and a five-stage delivery process",
    ],
  },
  {
    date: "Jan 2026 – Jun 2026",
    title: "Computer Science Teacher",
    org: "Barki College System, Peshawar",
    place: "Six-month contract",
    logo: "images/barki-logo.svg",
    type: "Contract",
    summary: "Taught Computer Science to FSc-level students.",
    points: [
      "Delivered lectures, prepared lesson plans and conducted assessments",
      "Evaluated student performance and gave academic guidance on core computer science concepts",
    ],
  },
  {
    date: "Volunteer",
    title: "Volunteer Tutor",
    org: "Community",
    place: "Peshawar",
    mono: "VT",
    type: "Teaching",
    summary: "Helped students with their studies, explaining concepts clearly and building their confidence.",
    points: [],
  },
  {
    date: "2024 – Present",
    title: "Bachelor’s Degree in Computer Science",
    org: "University of the People (UoPeople)",
    place: "Pasadena, California",
    logo: "images/uopeople.webp",
    type: "Education",
    summary: "Pursuing undergraduate studies in Computer Science.",
    points: [],
  },
  {
    date: "Graduated 2023",
    title: "Higher Secondary Education",
    org: "Govt Higher Secondary School, Sama Badaber",
    place: "Peshawar",
    logo: "images/HighEduc.webp",
    type: "Education",
    summary: "Completed higher secondary education with 90% marks.",
    points: [],
  },
];

const PROJECTS = [
  {
    title: "SAMUFORGE",
    subtitle: "My software studio, live at samuforge.com",
    category: "startup",
    year: "2026",
    icon: "images/samuforge-logo.svg",
    tags: ["Flutter", "React", "Node.js", "MongoDB", "Power BI"],
    summary: "A small software studio I founded. We build mobile apps, websites and online stores, and turn scattered spreadsheets into reports and dashboards people can rely on.",
    details: [
      "Six service lines: mobile apps, full-stack web, e-commerce, Power BI, Microsoft Office solutions and SPSS statistical analysis",
      "Five-stage delivery process: discovery, plan & design, build, test, launch & support",
      "Brand, website and client workflow designed and launched from scratch",
    ],
    links: [{ label: "Visit samuforge.com", url: "https://samuforge.com" }],
  },
  {
    title: "ServeNear",
    subtitle: "Find trusted local service providers",
    category: "mern",
    year: "2025",
    icon: T("react"),
    tags: ["MongoDB", "Express", "React", "Node.js"],
    summary: "A MERN-stack platform that connects customers with nearby service providers such as plumbers, electricians and other trades, so finding help is a search instead of a phone chain.",
    details: [
      "Browse providers by service category and location",
      "Provider profiles with the services they offer",
      "REST API built with Express and Node.js on a MongoDB data model",
      "Responsive React front end for customers and providers",
    ],
    links: [{ label: "View source on GitHub", url: "https://github.com/MuhammadAfridi1/servenear" }],
  },
  {
    title: "Spotify Artistic Player",
    subtitle: "A music player with an artistic interface",
    category: "java",
    year: "2025",
    icon: T("java"),
    tags: ["Java", "OOP", "GUI"],
    summary: "A Java music player inspired by Spotify, focused on presentation: an expressive, art-driven interface around the core listening experience.",
    details: [
      "Play, pause, skip and seek playback controls",
      "Playlist and track browsing",
      "Custom-styled, artistic UI written in Java",
    ],
    links: [{ label: "GitHub profile", url: "https://github.com/MuhammadAfridi1" }],
  },
  {
    title: "Heart Disease Predictor",
    subtitle: "Predicting heart-disease risk from clinical data",
    category: "python",
    year: "2025",
    icon: T("python"),
    tags: ["Python", "Pandas", "NumPy", "Matplotlib", "Data Analysis"],
    summary: "A Python data-analysis project that explores patient clinical attributes and predicts the likelihood of heart disease.",
    details: [
      "Data cleaning and exploratory analysis of clinical features",
      "Visualisations of the relationships between risk factors",
      "Predictive model trained and evaluated on the dataset",
    ],
    links: [{ label: "GitHub profile", url: "https://github.com/MuhammadAfridi1" }],
  },
  {
    title: "PDF Library App",
    subtitle: "Class material, organised on your phone",
    category: "java",
    year: "2025",
    icon: T("android"),
    tags: ["Java", "Android", "Local Storage"],
    summary: "An Android app in Java that stores PDFs for each class accurately and separately on the device, so notes and handouts never get mixed up.",
    details: [
      "Separate, organised storage for every class",
      "Add, open and manage PDF documents on the device",
      "Works fully offline with local storage",
    ],
    links: [{ label: "GitHub profile", url: "https://github.com/MuhammadAfridi1" }],
  },
];

const PROJECT_FILTERS = [
  { key: "all", label: "All" },
  { key: "startup", label: "Startup" },
  { key: "mern", label: "MERN" },
  { key: "java", label: "Java" },
  { key: "python", label: "Python" },
];

/* Each service opens an email with the subject filled in */
const SERVICES = [
  { title: "Full-Stack Web Apps", text: "MERN applications from database design to a responsive front end." },
  { title: "Android Apps", text: "Native Java apps that are reliable, offline-friendly and simple to use." },
  { title: "Data Analysis", text: "Explore datasets, find the patterns and turn them into decisions." },
  { title: "Python Data Analysis", text: "Python workflows to organise, analyse and interpret structured data." },
  { title: "Excel Data Analysis", text: "Clean, structure and summarise spreadsheet data for better decisions." },
  { title: "Power BI Dashboards", text: "Focused dashboards that make key metrics easy to understand." },
  { title: "Data Visualization", text: "Complex information presented through clean, purposeful visuals." },
  { title: "Data Cleaning", text: "Messy datasets made usable: duplicates and inconsistencies removed." },
];

const PLATFORMS = [
  { name: "Coursera", text: "Programming, data science and human physiology", logo: "images/Coursera.webp" },
  { name: "edX", text: "Courses from institutions including Harvard and MIT", logo: "images/edx.webp" },
];

/* Logos shown in the strip under the certificates */
const ORGS = [
  { name: "SAMUFORGE", logo: "images/samuforge-logo.svg" },
  { name: "University of the People", logo: "images/uopeople.webp" },
  { name: "Microsoft", logo: "images/marks/microsoft.svg" },
  { name: "IBM", logo: "images/orgs/ibm.svg" },
  { name: "Google", logo: "images/marks/google.svg" },
  { name: "Coursera", logo: "images/orgs/coursera.svg" },
  { name: "Duke University", logo: "images/orgs/duke.svg" },
  { name: "University of Michigan", logo: "images/orgs/michigan.svg" },
  { name: "University of Pennsylvania", logo: "images/orgs/penn.svg" },
  { name: "UC Irvine", logo: "images/orgs/uci.svg" },
];

/* pdf and verify are optional: cards show "View PDF" when there is a PDF,
   otherwise "View" (opens the image), and "Verify" when there is a link. */
const CERTIFICATES = [
  { title: "FUTURES: Android Programming", issuer: "UC San Diego Extended Studies", img: "images/Android-Programming.webp", mono: "UCSD", pdf: "certificates/android-programming.pdf" },
  { title: "CS50x: Introduction to Computer Science", issuer: "Harvard University", img: "images/CS50x.webp", mono: "CS50", pdf: "certificates/cs50x.pdf", verify: "https://cs50.harvard.edu/certificates/a4fe408f-fca6-4ea6-9655-3916fbd68fec" },
  { title: "Programming for Everybody", issuer: "University of Michigan", img: "images/ProgrammingforEverybody.webp", logo: "images/marks/michigan-m.svg", verify: "https://coursera.org/verify/UBC1ANOTDSMP" },
  { title: "Create Your First Python Program", issuer: "Microsoft", img: "images/FirstPython.webp", logo: "images/marks/microsoft.svg", verify: "https://coursera.org/verify/RTLUFSZEDBT2" },
  { title: "GitHub Foundations", issuer: "Microsoft", img: "images/Github.webp", logo: "images/marks/microsoft.svg", pdf: "certificates/github-foundations.pdf", verify: "https://learn.microsoft.com/en-us/users/muhammadsaadafridi-7928/credentials/certification/github-foundations" },
  { title: "Programming Foundations: Fundamentals", issuer: "LinkedIn Learning", img: "images/Programmingfoundations.webp", logo: "images/marks/linkedin.svg", verify: "https://www.linkedin.com/learning/certificates/1667079e48ef662e6616a7d1527634b85732365eb477a8a32cfe112765870e82" },
  { title: "Data Modeling in Power BI", issuer: "Microsoft · Coursera", img: "images/PowerBI-DataModeling.webp", logo: "images/marks/microsoft.svg", pdf: "certificates/data-modeling-power-bi.pdf", verify: "https://coursera.org/verify/YCP3ODPES34A" },
  { title: "Building AI Powered Chatbots", issuer: "IBM", img: "images/AIPowered.webp", logo: "images/marks/ibm.svg", verify: "https://coursera.org/verify/7TRBX8Z4DFME" },
  { title: "Introduction to Artificial Intelligence", issuer: "IBM", img: "images/IntroAI.webp", logo: "images/marks/ibm.svg", verify: "https://coursera.org/verify/57KUTQYN9P6F" },
  { title: "Build & Deploy AI Messenger Chatbot", issuer: "Coursera Guided Project", img: "images/BuildAndDeploy.webp", logo: "images/marks/coursera.svg", verify: "https://coursera.org/verify/YVGRV2QQ6XG4" },
  { title: "Google Soft Skills Program", issuer: "Google · PAFLA", img: "images/Softskills.webp", logo: "images/marks/google.svg" },
  { title: "EF SET English Certificate", issuer: "EF Standard English Test", img: "images/EFSET.webp", mono: "EF", verify: "https://cert.efset.org/Wd2EsG" },
  { title: "IELTS Writing Section Skills Mastery", issuer: "UC Irvine · Coursera", img: "images/IELTS.webp", logo: "images/orgs/uci.svg", verify: "https://coursera.org/verify/RA9ZR4U5SANY" },
  { title: "Korean First Step", issuer: "Yonsei University · Coursera", img: "images/Korean.webp", logo: "images/marks/coursera.svg", verify: "https://coursera.org/verify/6KTFDXKJW3S2" },
  { title: "Introductory Human Physiology", issuer: "Duke University", img: "images/Duke.webp", logo: "images/orgs/duke.svg", verify: "https://coursera.org/verify/M3595UBAZ6P6" },
  { title: "Understanding Body Signals", issuer: "University of Pennsylvania", img: "images/Body Signals.webp", logo: "images/orgs/penn.svg", verify: "https://coursera.org/verify/RSSE444YM8RX" },
  { title: "Rabies & One Health", issuer: "World Health Organization", img: "images/RabiesOneHealth.webp", logo: "images/marks/worldhealthorganization.svg" },
];

/* Portfolio assistant: keyword → answer (first match wins) */
const BOT_REPLIES = [
  { keys: ["samuforge", "company", "founder", "ceo", "business", "studio", "agency"], answer: "Muhammad founded SAMUFORGE (samuforge.com), a small software studio that builds mobile apps, full-stack websites, e-commerce stores, Power BI dashboards, Excel models and SPSS statistical analysis. Studio enquiries: contact@samuforge.com." },
  { keys: ["service", "hire", "freelance", "offer"], answer: "He offers full-stack MERN web apps, Android apps in Java, data analysis in Python and Excel, Power BI dashboards, data visualization and data cleaning. Pick a service in the “What I do” section to email him with the subject filled in." },
  { keys: ["teach", "barki", "tutor", "experience", "job", "work"], answer: "He runs SAMUFORGE as Founder & CEO (2026 – present), taught Computer Science to FSc students at Barki College System, Peshawar (Jan – Jun 2026), and has volunteered as a tutor." },
  { keys: ["skill", "tech", "stack", "programming"], answer: "Languages: C, C++, Java, Python and JavaScript. Web: HTML, CSS, React, Node.js, Express and MongoDB (MERN). Mobile: Android (Java) and Flutter. Data: Pandas, NumPy, Power BI and Excel. Tools: Git and GitHub." },
  { keys: ["project", "built", "app", "servenear", "spotify", "heart", "pdf library"], answer: "Projects: SAMUFORGE (his studio), ServeNear (MERN marketplace for local service providers), Spotify Artistic Player (Java), Heart Disease Predictor (Python data analysis) and PDF Library App (Android, Java). Open any of them in the Projects section." },
  { keys: ["certif", "course", "coursera", "cs50", "harvard", "microsoft", "ibm"], answer: "He holds 17 certifications, including Harvard’s CS50x, Microsoft’s GitHub Foundations and Data Modeling in Power BI, IBM’s AI courses and UC San Diego’s Android Programming. Most can be verified from the Certifications section." },
  { keys: ["study", "education", "university", "uopeople", "degree", "school"], answer: "He is studying for a bachelor’s in Computer Science at the University of the People, Pasadena (2024 – present). He completed higher secondary school at Govt Higher Secondary School, Sama Badaber, with 90% marks." },
  { keys: ["language", "speak", "urdu", "pashto", "german", "english"], answer: "He speaks English, Urdu and Pashto fluently, and his German is at upper-intermediate level." },
  { keys: ["workspace", "document", "notes", "library"], answer: "The Workspace page is his document library: notes, research and class material you can search and read in the browser." },
  { keys: ["contact", "email", "reach", "mail", "available", "instagram", "github"], answer: "Email Muhammad at saada5ridi@gmail.com or use the contact form at the end of the page. For studio projects, write to contact@samuforge.com. He’s on GitHub as MuhammadAfridi1." },
  { keys: ["where", "location", "from", "peshawar", "born"], answer: "He was born in 2005 in Peshawar, Pakistan, and belongs to the Afridi clan of Khyber Pakhtunkhwa." },
  { keys: ["hi", "hello", "hey", "salam", "assalam"], answer: "Hello. I can answer questions about Muhammad’s studio SAMUFORGE, his experience, projects, skills, education and certifications." },
  { keys: ["thank", "thanks", "bye"], answer: "You’re welcome. Feel free to get in touch through the contact section." },
];
