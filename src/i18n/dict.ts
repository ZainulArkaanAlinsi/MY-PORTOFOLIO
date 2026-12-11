// All translatable content for the portfolio, in Indonesian / English / Arabic.
// Proper nouns (name, company/school names, tech names, project repo names)
// stay as-is; only descriptive text + UI labels are translated.

export type Lang = 'id' | 'en' | 'ar';

export const LANGS: { code: Lang; label: string; name: string }[] = [
  { code: 'id', label: 'ID', name: 'Bahasa Indonesia' },
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'ar', label: 'AR', name: 'العربية' },
];

export interface AppDict {
  nav: { about: string; skills: string; work: string; journey: string; contact: string; resume: string };
  hero: {
    greeting: string; role: string; subheadline: string;
    viewProjects: string; contactMe: string; downloadResume: string; buildingWith: string; scroll: string; dragRotate: string;
  };
  about: {
    volume: string; est: string; edition: string; tags: string;
    frontPage: string; headline: string; bylinePre: string; reportingFrom: string;
    standfirst: string; body: string[];
    factFile: string; labels: { based: string; role: string; focus: string; experience: string; status: string };
    experienceValue: string;
    pullQuote: string; dailyTools: string; recentDispatches: string; kickers: string[]; dragMe: string;
    statYears: string; statProjects: string; statTech: string;
  };
  skills: {
    kicker: string; headingPre: string; headingEm: string; note: string;
    categories: string[]; spotlight: string; topSkill: string; toolsTracked: string; operational: string; dragCard: string;
  };
  work: {
    kicker: string; headingPre: string; headingEm: string; more: string; all: string;
    spotlight: string; impact: string; viewCode: string; code: string; liveDemo: string;
    categories: string[]; summaries: string[]; impacts: string[];
  };
  journey: {
    kicker: string; headingPre: string; headingEm: string; certifications: string; education: string;
    grades: string[]; photoSlot: string; current: string;
    certsSub: string; eduSub: string; focus: string; eduFocus: string[];
  };
  contact: {
    kicker: string; headingPre: string; headingEm: string; paragraph: string; resume: string; footerNote: string; copy: string; copied: string;
    emailDirect: string; sendEmail: string; available: string;
  };
  statsBand: { years: string; projects: string; tech: string; certs: string };
  // shared dynamic content (by index, matching portfolio.ts arrays)
  exp: { role: string; description: string }[];
  edu: { program: string; description: string };
  languageNames: string[];
  proficiency: string[];
  preloader: string;
  availability: string;
  world: {
    overview: string; close: string; back: string; explore: string; map: string; intro: string; skip: string; keys: string;
    experience: string; contactLead: string; repo: string; tools: string;
    a11y: { language: string; theme: string };
    cs: { overview: string; outcome: string; built: string; role: string; prev: string; next: string; featured: string; more: string; archive: string; problem: string; features: string; apk: string; cases: ({ problem?: string; features: string[]; apk?: string } | null)[]; usedIn: string; project: string; projects: string; gallery: string; open: string; tips: Record<'about' | 'skills' | 'work' | 'journey' | 'contact', string> };
    school: { tab: string; grade: string; semester: string; report: string; total: string; inSemester: string; kinds: Record<'projects' | 'books' | 'teaching' | 'certificates' | 'competitions', string> };
    party: string;
    lab: {
      open: string; title: string; terminal: string; terminalHint: string; devmode: string; game: string; incident: string;
      achievements: string; locked: string; unlocked: string; note: string; close: string;
      ach: Record<'explorer' | 'hunter' | 'debugger' | 'defender' | 'secret', { name: string; desc: string }>;
      play: { intro: string; start: string; tap: string; right: string; wrong: string; next: string; done: string; score: string; again: string; explain: string[] };
      skip: string;
      stack: { name: string; hint: string; intro: string; q: string; right: string; wrong: string; used: string };
      rooms: {
        open: string; title: string; goto: string; names: Record<'desk' | 'server' | 'rpl' | 'ai', string>; blurbs: Record<'desk' | 'server' | 'rpl' | 'ai', string>;
        repos: string; deploy: string; deploying: string; deployed: string; steps: string[];
        things: { projects: string; terminal: string; lamp: string; coffee: string; coffeeLine: string; board: string; books: string; certs: string; open: string; semester: string; profile: string; stack: string; stackSub: string; repos: string; deploy: string; drill: string; brain: string; plant: string; plantLine: string; sofa: string };
        assistant: string; waking: string; hello: string; qs: string[]; as: string[]; busy: string;
      };
    };
    hud: { open: string; place: string };
    guide: { next: string; facts: string[]; rooms: Record<'desk' | 'server' | 'rpl' | 'ai', string[]>; lines: Record<'about' | 'skills' | 'work' | 'journey' | 'contact', string[]> };
    music: { title: string; placeholder: string; play: string; invalid: string; hint: string; cta: string; nudge: string; steps: string[]; playing: string; change: string };
    env: {
      title: string; time: string; weather: string; auto: string;
      times: { morning: string; day: string; golden: string; dusk: string; night: string };
      skies: { clear: string; cloudy: string; rain: string; after: string };
      note: string; sound: string; soundHint: string; photo: string; photoDone: string;
    };
  };
}

const en: AppDict = {
  nav: { about: 'About', skills: 'Skills', work: 'Work', journey: 'Journey', contact: 'Contact', resume: 'Resume' },
  hero: {
    greeting: "Hi, I'm",
    role: 'Full-Stack & Mobile Developer',
    subheadline:
      'I build production-ready mobile and web applications — from Flutter apps with real-time Firebase backends to fast Next.js & Laravel platforms — crafting polished, reliable products from first sketch to deployment.',
    viewProjects: 'View Projects',
    contactMe: 'Contact Me',
    downloadResume: 'Download Resume',
    buildingWith: 'Building with',
    scroll: 'Scroll',
    dragRotate: 'Drag to rotate',
  },
  about: {
    volume: 'Vol. I — About',
    est: '★ Est. 2023 ★',
    edition: 'Portfolio Edition',
    tags: 'Full-Stack · Mobile · Web',
    frontPage: 'Front Page · About the Developer',
    headline: 'Turning ideas into products that actually ship.',
    bylinePre: 'By',
    reportingFrom: 'reporting from',
    standfirst: "Hi — I'm a developer who likes turning rough ideas into real, working software.",
    body: [
      "Currently studying Software and Game Development (PPLG) at SMK IDN Bogor. I focus on building fast, accessible, and well-architected applications — from polished marketing sites to production-grade dashboards and cross-platform mobile apps.",
      'My journey runs from teaching the fundamentals of the web to junior students, to building cross-platform mobile apps and full-stack dashboards used in the real world — attendance systems, booking flows, reader apps, and admin panels.',
      'I care about clean architecture, smooth interaction, and the unglamorous details — error states, offline sync, performance — that decide whether a product feels trustworthy. I work end to end: design, build, deploy, iterate.',
    ],
    factFile: 'Fact File',
    labels: { based: 'Based in', role: 'Role', focus: 'Focus', experience: 'Experience', status: 'Status' },
    experienceValue: '3+ years',
    pullQuote: 'Shipping things that actually work beats shipping things that merely look done.',
    dailyTools: 'Daily tools of the trade',
    recentDispatches: 'Recent Dispatches',
    kickers: ['Career', 'Teaching', 'Craft'],
    dragMe: 'drag me ✦',
    statYears: 'Years coding',
    statProjects: 'Projects built',
    statTech: 'Technologies',
  },
  skills: {
    kicker: 'Toolkit',
    headingPre: 'Skills &',
    headingEm: 'technologies',
    note: 'Pick a category on the laptop — the phone reacts with the top skill.',
    categories: ['Frontend', 'Backend', 'Mobile'],
    spotlight: 'Spotlight',
    topSkill: 'Top skill',
    toolsTracked: 'Tools tracked',
    operational: 'operational',
    dragCard: 'Drag or tap to flip',
  },
  work: {
    kicker: 'Selected work',
    headingPre: 'Featured',
    headingEm: 'projects',
    more: '+{n} more on GitHub',
    all: 'All on GitHub',
    spotlight: 'Spotlight',
    impact: 'Impact — ',
    viewCode: 'View Code',
    code: 'Code',
    liveDemo: 'Live demo',
    categories: ['Internship · Laravel API + Flutter', 'Mobile + Web · Attendance System', 'Web App', 'Full-stack · Laravel + Flutter', 'Full-stack · Flutter + Laravel API', 'Mobile App'],
    summaries: [
      'The calibration system for PT Sidik, an ISO/IEC 17025-accredited lab. Technicians fill digital worksheets on a Flutter app; a Laravel + Filament API recomputes every figure (GUM uncertainty, ILAC-G8 decision rules) from raw readings, routes it through review, and issues PDF certificates with a public QR verification page.',
      'A face-recognition and GPS attendance system for JNE, built with a team of three. Staff clock in from a Flutter Android app that verifies their face and location, while HR follows the day live on a Next.js dashboard — all on a Firebase Firestore + Cloud Functions backend.',
      'Booking Aja, a lodging marketplace for Indonesia. Search hotels by city or island with live rates from LiteAPI, book and cancel in sandbox mode with simulated payment, or browse an 18,781-place lodging directory from OpenStreetMap on a map. iPhone-style interface with dark mode, live on Render.',
      'Buku Siap Pinjam, a library system for borrowing real books. One Laravel API serves an installable website, an admin desk and a Flutter Android app: members request a copy, staff approve and hand it over, and public-domain classics can be read online. iPhone-style interface with dark mode, live on Render.',
      'ZerNews, a news reader for Indonesian and world news. A Flutter app for web and Android reads from its own Laravel API, which gathers official ANTARA News feeds: top story, latest headlines, search with filters, regional sections and saved stories. Every story shows its publisher and time and opens the original article. iPhone-style interface with dark mode.',
      'A Flutter Qur’an app for reading and listening — surah text alongside audio recitation, with search and bookmarks, in a calm interface that keeps being refined.',
    ],
    impacts: [
      'Replaced Excel workbooks and hand-made certificates with one audited flow — output was checked against the lab’s master data and every figure matched.',
      'Turned attendance into something provable rather than reported — a check-in has to match a face and a place, and HR gets the daily recap without chasing anyone.',
      "Rebuilt an old single-hotel app into a live marketplace: prices are always re-checked on the server, a booking can't be sent twice, and 47 automated tests run on every push.",
      'Rebuilt a reading-only Flutter app into a full borrowing system: stock is tracked per physical copy, row locks stop two members taking the same copy, and 65 automated tests run on every push.',
      'Moved the news provider key off the phone into a Laravel backend with caching, rate limits and an RSS fallback, so the app keeps working when a provider fails, and 71 app tests plus 20 API tests run on every push.',
      'A quiet place to read or listen daily, and to pick up exactly where the last session ended.',
    ],
  },
  journey: {
    kicker: 'The journey',
    headingPre: 'Experience &',
    headingEm: 'credentials',
    certifications: 'Certifications',
    education: 'Education',
    grades: ['Excellent', 'Verified', 'Completed', 'Completed', 'Completed', 'Completed', 'Completed'],
    photoSlot: 'Photo coming soon',
    current: 'Ongoing',
    certsSub: 'Verified courses & credentials I have earned',
    eduSub: 'Where I am sharpening the craft',
    focus: 'Focus areas',
    eduFocus: ['Full-stack development', 'Mobile engineering', 'Product thinking'],
  },
  contact: {
    kicker: 'Get in touch',
    headingPre: "Let's build something",
    headingEm: 'great together.',
    paragraph:
      'Open to internships, freelance projects, and collaboration. The fastest way to reach me is email — I usually reply within a day.',
    resume: 'Resume',
    footerNote: 'Built with Next.js, Three.js & ☕',
    copy: 'Copy',
    copied: 'Copied!',
    emailDirect: 'Email me directly',
    sendEmail: 'Send email',
    available: 'Available',
  },
  statsBand: { years: 'Years building', projects: 'Projects shipped', tech: 'Technologies', certs: 'Certifications' },
  exp: [
    {
      role: 'Software Development Intern',
      description:
        'Building CertiCal for an ISO/IEC 17025-accredited calibration lab: a Laravel + Filament API and a Flutter app that record calibrations, compute measurement uncertainty (GUM) and issue QR-verified PDF certificates, shipped through a tested GitHub Actions pipeline.',
    },
    {
      role: 'Workshop Instructor',
      description:
        'Designed and taught a hands-on programming curriculum (HTML, CSS, JavaScript) for junior-high students, including live coding demos and small group projects.',
    },
    {
      role: 'Full-Stack Developer',
      description:
        'Shipped multiple production-style projects across Next.js, Laravel, and Flutter — from admin dashboards to mobile attendance apps with offline sync.',
    },
    {
      role: 'Mobile Engineering',
      description:
        'Completed a certified Flutter & Firebase track, re-implementing ride-sharing patterns (inDrive / Uber clones) with real-time location, auth, and payment flows.',
    },
  ],
  edu: {
    program: 'Software and Game Development (PPLG)',
    description: 'Intensive program focused on full-stack development, mobile engineering, and product thinking.',
  },
  languageNames: ['Indonesian', 'Arabic', 'English'],
  proficiency: ['Native', 'Fluent', 'Intermediate'],
  preloader: 'Loading experience',
  availability: 'Available for internships & freelance',
  world: {
    cs: { overview: 'Overview', outcome: 'Outcome', built: 'Built with', role: 'Role', prev: 'Previous', next: 'Next project', featured: 'Featured project', more: 'More projects', archive: 'All repositories on GitHub', problem: 'Problem', features: 'Key features', apk: 'Download APK', cases: [{ problem: 'Calibration results were worked out on paper worksheets and Excel, and certificates were made by hand.', features: ['Technicians fill worksheets in the app; scanned readings are only suggestions a person must confirm', 'The server computes GUM (JCGM 100:2008) uncertainty, previews included, without rounding intermediate values', 'A validator recomputes every result from raw readings and flags mismatches', 'Someone other than the technician must approve before a certificate exists', 'PDF certificates carry a QR code that opens a public verification page'] }, { features: ['Android app for staff: clock in with face recognition and GPS', 'Next.js admin dashboard for HR with 18+ protected pages', 'Firebase Firestore, Cloud Functions and FCM notifications as the backend'] }, { features: ['Hotel search by city, area or island with live LiteAPI rates, filters and paging', 'Book, keep a voucher with a status timeline and cancel, in sandbox mode with payment always simulated', 'Prices are re-checked on the server and a booking cannot be sent twice', 'A directory of 18,781 lodgings from OpenStreetMap on a Leaflet map', 'iPhone-style interface with dark mode, saved hotels and instant page changes'] }, { problem: 'A reading-only app could not lend the library’s real books; staff still tracked loans by hand.', features: ['Catalogue with live stock per physical copy, search, filters and generated covers', 'Request, approve, hand over and return, with a status stepper and due-date reminders', 'Admin desk with books and copies, CSV import/export, members, reports and an audit log', 'Public-domain classics readable online with saved progress and bookmarks', 'Same account on the installable website and the Flutter Android app'], apk: 'https://github.com/ZainulArkaanAlinsi/peminjaman_tempat_baca-buku/releases/latest/download/buku-siap-pinjam.apk' }, { problem: 'The first version called a news API straight from the phone: the key sat in a public repo, the web version was blocked by CORS, and one provider outage meant an empty screen.', features: ['Home with a top story and latest headlines, infinite scroll and pull to refresh', 'Search with filters (location, language, category, date, sort, source) and topic chips taken from real headlines', 'Regional sections: Indonesia, Nusantara, ASEAN, World and International', 'Saved stories kept on the device, with swipe to delete and undo', 'Laravel API with caching, per-IP rate limits and an RSS fallback; it never makes up articles'], apk: 'https://github.com/ZainulArkaanAlinsi/NEWS_APP_2025/releases/latest/download/zernews.apk' }, { problem: 'Reading, tajwid and memorisation usually need separate apps; MyQuran keeps them in one calm app that is free, ad-free and works offline.', features: ['Verse cards with Uthmani text, translation and colour-coded tajwid you can tap', 'Murottal playback per verse, in the background, with repeat ranges and offline downloads', 'About 10 minutes of guided lessons a day, from hijaiyah letters to tajwid', "Memorisation tracker for ziyadah, murajaah and tasmi' with reviews that fall due"], apk: 'https://github.com/ZainulArkaanAlinsi/Qur-an_App/releases/latest/download/myquran.apk' }], usedIn: 'Used in', project: 'project', projects: 'projects', gallery: 'Credentials', open: 'View credential', tips: { about: 'Who I am and how I work', skills: 'Tech stack, grouped by area', work: 'Projects with code and outcomes', journey: 'Internship, school and certificates', contact: 'Email, GitHub, LinkedIn and CV' } },
    overview: 'Overview', close: 'Close', back: 'All projects', explore: 'Tap a building to explore', map: 'Portfolio map', intro: 'A world built by code', skip: 'Skip', keys: '← → to move, Esc to go back',
    experience: 'Experience', contactLead: 'Find me here', repo: 'Source on GitHub', tools: 'Tools',
    a11y: { language: 'Language', theme: 'Toggle dark mode' },
    school: { tab: 'School', grade: 'Grade', semester: 'Semester', report: 'Student report', total: 'Across four semesters', inSemester: 'This semester', kinds: { projects: 'Projects', books: 'Books', teaching: 'Teaching', certificates: 'Certificates', competitions: 'Competitions' } },
    lab: {
      open: 'Dev Lab', title: 'Developer playground', terminal: 'Terminal', terminalHint: 'Press ` anywhere', devmode: 'Developer mode', game: 'Find the Bug', incident: 'Cyber incident (simulation)',
      achievements: 'Achievements', locked: 'Locked', unlocked: 'Achievement unlocked', note: 'Just for fun: everything here is a simulation and nothing real runs.', close: 'Close',
      ach: { explorer: { name: 'World Explorer', desc: 'Visit all five buildings' }, hunter: { name: 'Code Hunter', desc: 'Open the secret terminal' }, debugger: { name: 'Debugging Master', desc: 'Find 3 of 4 bugs on the first try' }, defender: { name: 'System Defender', desc: 'See the cyber incident through' }, secret: { name: 'Secret Finder', desc: 'Launch the fireworks' } },
      play: { intro: 'Each snippet has one buggy line. Tap it. Four rounds, no timer.', start: 'Start', tap: 'Tap the line with the bug', right: 'Bug found!', wrong: 'Not this one, try again', next: 'Next', done: 'Done!', score: 'First-try finds', again: 'Play again', explain: ['Off by one: i <= arr.length reads past the end; use i < arr.length.', '= assigns instead of comparing; use === null (or is_null).', 'http.get returns a Future; without await, res is not the response yet.', 'Gluing input into SQL allows injection; use a bound parameter.'] },
      stack: { name: 'Guess the Stack', hint: '5 × snippet', intro: 'Read a short snippet and pick the technology. Each answer shows which of my real projects use it.', q: 'Which technology is this?', right: 'Correct!', wrong: 'Not quite. It is', used: 'Used in' },
      skip: 'Skip',
      rooms: {
        open: 'Rooms', title: 'Developer rooms', goto: 'Open',
        names: { desk: 'Workspace', server: 'Server Room', rpl: 'RPL Lab', ai: 'AI Zone' },
        blurbs: { desk: 'Where the code gets written. Three screens, one keyboard, too much coffee.', server: 'Where the apps live. Every project below is a real repository.', rpl: 'My classroom: Software and Game Development at SMK IDN Bogor.', ai: 'Ask the island assistant. It only knows what is true about me.' },
        repos: 'Repositories', deploy: 'Run a deploy (simulation)', deploying: 'Deploying…', deployed: 'Deployed. This was a simulation: nothing was really pushed.',
        steps: ['git push origin main', 'Install dependencies', 'Lint and type check', 'Run tests', 'Build', 'Ship to production', 'Health check'],
        things: { projects: 'Projects', terminal: 'Terminal', lamp: 'Desk lamp', coffee: 'Coffee', coffeeLine: 'Coffee: the one dependency I never update.', board: 'Whiteboard: my school journey', books: 'Books I wrote', certs: 'Certificates', open: 'Open', semester: 'Semester', profile: 'About me', stack: 'Dashboard: my stack', stackSub: 'How many of my featured projects use each technology', repos: 'Server racks: repositories', deploy: 'Deploy cart', drill: 'Clipboard: incident drill', brain: 'Hologram: ~/brain.json', plant: 'Plant', plantLine: 'The only thing in this room that does not need a GPU.', sofa: 'Sofa' },
        assistant: 'Island assistant', waking: 'Waking up the assistant…', hello: 'Hi! I am the island assistant. Pick a question.',
        qs: ['Who is Zainul?', 'Best project?', 'What is his stack?', 'Is he available?', 'How do I reach him?'],
        as: ['Zainul Arkaan Al Insi, a full-stack and mobile developer from Bekasi. He studies Software and Game Development at SMK IDN Bogor and interns at PT Sidik.', 'SIDIK Calibration (CertiCal): a Laravel + Filament API and a Flutter app for an accredited calibration lab. It records calibrations, computes measurement uncertainty and issues QR-verified certificates.', 'Flutter and Dart for mobile. Next.js, React and TypeScript for the web. Laravel, PHP and MySQL on the server, plus Firebase for realtime apps.', 'Yes: he is open to internships and freelance work.', 'Email is the fastest. LinkedIn and GitHub work too, and the CV is one tap away in Contact.'],
        busy: 'Something is already running. Try again in a moment.',
      },
    },
    party: 'You found the secret! Enjoy the fireworks 🎆', hud: { open: 'Open to work', place: 'Bekasi, ID' }, guide: { rooms: { desk: ['Welcome to my desk.', 'Three screens: code, docs and the app running.', 'Open the terminal if you want to poke around.'], server: ['This is where my apps live.', 'Every repo on that list is real.', 'Try a deploy. It is only a simulation.'], rpl: ['This is my classroom at SMK IDN Bogor.', 'I learned web, mobile and game development here.'], ai: ['This is the AI zone.', 'Ask the assistant. It only says true things about me.'] }, next: 'Next message', facts: ['Fun fact: I speak Indonesian, Arabic and English.', 'I study Software and Game Development at SMK IDN Bogor.', 'Right now I intern at PT Sidik, building CertiCal.', "I've taught HTML, CSS and JavaScript to junior-high students.", 'Psst… type my name (z-a-i-n-u-l) or tap the tower three times.'], lines: {
      about: ['Hi! I am Zainul. Welcome to my island.', 'I study software and game development, and I like shipping real things.', 'Tap me and I will tell you more.'],
      skills: ['This is my workbench.', 'Flutter for mobile, Next.js and Laravel for web.', 'I also care about testing and clean APIs.'],
      work: ['These are things I built.', 'Open a card to see the story behind it.', 'SIDIK Calibration is the one I am proudest of now.'],
      journey: ['This is my school journey so far.', 'Pick a semester and see what I made.', 'I have also written books and taught workshops.'],
      contact: ['Want to build something together?', 'Email is the fastest way to reach me.', 'Thanks for stopping by!'],
    } },
    music: { title: 'Music', placeholder: 'Paste a Spotify link', play: 'Play', invalid: 'That is not a Spotify link.', hint: 'Paste a song, album or playlist link and listen while you explore. Log in to Spotify in this browser for full songs.', cta: 'Play music', nudge: 'Want a soundtrack while you explore? Play your own Spotify song here.', steps: ['Open a song or playlist in Spotify', 'Share, then Copy link', 'Paste it below and press Play'], playing: 'Now playing', change: 'Change song' },
    env: {
      title: 'Environment', time: 'Time of day', weather: 'Weather', auto: 'Auto',
      times: { morning: 'Morning', day: 'Day', golden: 'Golden hour', dusk: 'Dusk', night: 'Night' },
      skies: { clear: 'Clear', cloudy: 'Cloudy', rain: 'Light rain', after: 'After rain' },
      note: 'Visual presets, not live weather.',
      sound: 'Sound', soundHint: 'Waves, rain and room sounds. Off until you turn it on.', photo: 'Save photo', photoDone: 'Photo saved',
    },
  },
};

const id: AppDict = {
  nav: { about: 'Tentang', skills: 'Skill', work: 'Karya', journey: 'Perjalanan', contact: 'Kontak', resume: 'CV' },
  hero: {
    greeting: 'Halo, saya',
    role: 'Developer Full-Stack & Mobile',
    subheadline:
      'Saya membangun aplikasi mobile dan web siap produksi — dari aplikasi Flutter dengan backend Firebase real-time hingga platform Next.js & Laravel yang cepat — merancang produk yang rapi dan andal dari sketsa pertama sampai deployment.',
    viewProjects: 'Lihat Proyek',
    contactMe: 'Hubungi Saya',
    downloadResume: 'Unduh CV',
    buildingWith: 'Dibangun dengan',
    scroll: 'Gulir',
    dragRotate: 'Geser untuk memutar',
  },
  about: {
    volume: 'Vol. I — Tentang',
    est: '★ Sejak 2023 ★',
    edition: 'Edisi Portofolio',
    tags: 'Full-Stack · Mobile · Web',
    frontPage: 'Halaman Utama · Tentang Developer',
    headline: 'Mengubah ide menjadi produk yang benar-benar rilis.',
    bylinePre: 'Oleh',
    reportingFrom: 'melaporkan dari',
    standfirst: 'Halo — saya developer yang suka mengubah ide kasar menjadi software nyata yang berfungsi.',
    body: [
      'Saat ini menempuh jurusan Pengembangan Perangkat Lunak dan Gim (PPLG) di SMK IDN Bogor. Saya fokus membangun aplikasi yang cepat, aksesibel, dan ber-arsitektur baik — dari situs marketing yang rapi hingga dashboard skala produksi dan aplikasi mobile lintas platform.',
      'Perjalanan saya bermula dari mengajar dasar-dasar web ke siswa SMP, hingga membangun aplikasi mobile lintas platform dan dashboard full-stack yang dipakai nyata — sistem absensi, alur booking, aplikasi pembaca, dan panel admin.',
      'Saya peduli pada arsitektur yang bersih, interaksi yang mulus, dan detail tak mencolok — error state, sinkronisasi offline, performa — yang menentukan apakah produk terasa tepercaya. Saya bekerja menyeluruh: desain, bangun, deploy, iterasi.',
    ],
    factFile: 'Profil Singkat',
    labels: { based: 'Berbasis di', role: 'Peran', focus: 'Fokus', experience: 'Pengalaman', status: 'Status' },
    experienceValue: '3+ tahun',
    pullQuote: 'Merilis sesuatu yang benar-benar berfungsi lebih baik daripada yang sekadar terlihat selesai.',
    dailyTools: 'Alat andalan sehari-hari',
    recentDispatches: 'Catatan Terbaru',
    kickers: ['Karier', 'Mengajar', 'Keahlian'],
    dragMe: 'tarik aku ✦',
    statYears: 'Tahun ngoding',
    statProjects: 'Proyek dibuat',
    statTech: 'Teknologi',
  },
  skills: {
    kicker: 'Perkakas',
    headingPre: 'Skill &',
    headingEm: 'teknologi',
    note: 'Pilih kategori di laptop — HP menampilkan skill teratasnya.',
    categories: ['Frontend', 'Backend', 'Mobile'],
    spotlight: 'Sorotan',
    topSkill: 'Skill teratas',
    toolsTracked: 'Jumlah tools',
    operational: 'operasional',
    dragCard: 'Geser atau ketuk untuk ganti',
  },
  work: {
    kicker: 'Karya pilihan',
    headingPre: 'Proyek',
    headingEm: 'unggulan',
    more: '+{n} lagi di GitHub',
    all: 'Semua di GitHub',
    spotlight: 'Sorotan',
    impact: 'Dampak — ',
    viewCode: 'Lihat Kode',
    code: 'Kode',
    liveDemo: 'Demo',
    categories: ['Magang · Laravel API + Flutter', 'Mobile + Web · Sistem Absensi', 'Aplikasi Web', 'Full-stack · Laravel + Flutter', 'Full-stack · Flutter + Laravel API', 'Aplikasi Mobile'],
    summaries: [
      'Sistem kalibrasi untuk PT Sidik, laboratorium terakreditasi ISO/IEC 17025. Teknisi mengisi lembar kerja digital di aplikasi Flutter; API Laravel + Filament menghitung ulang setiap angka (ketidakpastian GUM, aturan keputusan ILAC-G8) dari data mentah, meneruskannya ke pemeriksaan, lalu menerbitkan sertifikat PDF dengan halaman verifikasi QR publik.',
      'Sistem absensi JNE berbasis face recognition dan GPS, digarap bertiga. Karyawan absen lewat aplikasi Android Flutter yang memverifikasi wajah dan lokasinya, sementara HR memantau harinya secara langsung dari dashboard Next.js — semuanya di atas backend Firebase Firestore + Cloud Functions.',
      'Booking Aja, marketplace penginapan untuk Indonesia. Cari hotel per kota atau pulau dengan harga langsung dari LiteAPI, pesan dan batalkan dalam mode sandbox dengan pembayaran simulasi, atau jelajahi direktori 18.781 penginapan dari OpenStreetMap di peta. Tampilan gaya iPhone dengan mode gelap, live di Render.',
      'Buku Siap Pinjam, sistem perpustakaan untuk meminjam buku fisik. Satu API Laravel melayani website yang bisa dipasang, meja admin, dan aplikasi Android Flutter: anggota mengajukan pinjam, petugas menyetujui lalu menyerahkan buku, dan karya klasik domain publik bisa dibaca online. Tampilan gaya iPhone dengan mode gelap, live di Render.',
      'ZerNews, pembaca berita Indonesia dan dunia. Aplikasi Flutter untuk web dan Android membaca dari API Laravel sendiri yang mengumpulkan feed resmi ANTARA News: berita utama, kabar terkini, pencarian dengan filter, seksi per wilayah, dan berita tersimpan. Setiap berita menampilkan penerbit dan waktunya, lalu membuka artikel aslinya. Tampilan gaya iPhone dengan mode gelap.',
      'Aplikasi Qur’an Flutter untuk membaca sekaligus mendengarkan — teks surah berdampingan dengan murottal, dilengkapi pencarian dan bookmark, dalam UI tenang yang terus dipoles.',
    ],
    impacts: [
      'Menggantikan workbook Excel dan sertifikat manual dengan satu alur yang teraudit — hasilnya dicocokkan dengan data master lab dan semua angkanya sama.',
      'Mengubah absensi dari sekadar dilaporkan jadi bisa dibuktikan — satu absen harus cocok wajah dan lokasinya, dan HR dapat rekap harian tanpa perlu menagih.',
      'Membangun ulang aplikasi lama satu hotel jadi marketplace yang live: harga selalu dicek ulang di server, pesanan tidak bisa terkirim dua kali, dan 47 test otomatis jalan di setiap push.',
      'Membangun ulang aplikasi Flutter yang cuma untuk membaca jadi sistem peminjaman lengkap: stok dihitung per eksemplar fisik, row lock mencegah dua anggota mengambil eksemplar yang sama, dan 65 test otomatis jalan di setiap push.',
      'Memindahkan kunci penyedia berita dari HP ke backend Laravel dengan cache, batas request, dan cadangan RSS, jadi aplikasi tetap jalan saat penyedia gagal; 71 test aplikasi dan 20 test API jalan di setiap push.',
      'Tempat yang tenang untuk membaca atau mendengarkan tiap hari, dan melanjutkan tepat dari bacaan terakhir.',
    ],
  },
  journey: {
    kicker: 'Perjalanan',
    headingPre: 'Pengalaman &',
    headingEm: 'kredensial',
    certifications: 'Sertifikat',
    education: 'Pendidikan',
    grades: ['Sangat Baik', 'Terverifikasi', 'Selesai', 'Selesai', 'Selesai', 'Selesai', 'Selesai'],
    photoSlot: 'Foto menyusul',
    current: 'Berjalan',
    certsSub: 'Kursus & kredensial terverifikasi yang saya raih',
    eduSub: 'Tempat saya mengasah keahlian',
    focus: 'Bidang fokus',
    eduFocus: ['Pengembangan full-stack', 'Rekayasa mobile', 'Pola pikir produk'],
  },
  contact: {
    kicker: 'Mari terhubung',
    headingPre: 'Mari bangun sesuatu',
    headingEm: 'yang hebat bersama.',
    paragraph:
      'Terbuka untuk magang, proyek freelance, dan kolaborasi. Cara tercepat menghubungi saya lewat email — biasanya saya balas dalam sehari.',
    resume: 'CV',
    footerNote: 'Dibuat dengan Next.js, Three.js & ☕',
    copy: 'Salin',
    copied: 'Tersalin!',
    emailDirect: 'Email langsung ke saya',
    sendEmail: 'Kirim email',
    available: 'Tersedia',
  },
  statsBand: { years: 'Tahun berkarya', projects: 'Proyek dirilis', tech: 'Teknologi', certs: 'Sertifikat' },
  exp: [
    {
      role: 'Software Development Intern',
      description:
        'Membangun CertiCal untuk laboratorium kalibrasi terakreditasi ISO/IEC 17025: API Laravel + Filament dan aplikasi Flutter yang mencatat kalibrasi, menghitung ketidakpastian pengukuran (GUM), dan menerbitkan sertifikat PDF berverifikasi QR, dirilis lewat pipeline GitHub Actions yang teruji.',
    },
    {
      role: 'Instruktur Workshop',
      description:
        'Merancang dan mengajar kurikulum pemrograman praktik (HTML, CSS, JavaScript) untuk siswa SMP, termasuk demo live coding dan proyek kelompok kecil.',
    },
    {
      role: 'Developer Full-Stack',
      description:
        'Merilis beberapa proyek bergaya produksi dengan Next.js, Laravel, dan Flutter — dari dashboard admin hingga aplikasi absensi mobile dengan sinkronisasi offline.',
    },
    {
      role: 'Rekayasa Mobile',
      description:
        'Menyelesaikan jalur tersertifikasi Flutter & Firebase, membangun ulang pola ride-sharing (klon inDrive / Uber) dengan lokasi real-time, autentikasi, dan alur pembayaran.',
    },
  ],
  edu: {
    program: 'Pengembangan Perangkat Lunak dan Gim (PPLG)',
    description: 'Program intensif yang berfokus pada pengembangan full-stack, rekayasa mobile, dan pola pikir produk.',
  },
  languageNames: ['Indonesia', 'Arab', 'Inggris'],
  proficiency: ['Asli', 'Lancar', 'Menengah'],
  preloader: 'Memuat pengalaman',
  availability: 'Terbuka untuk magang & freelance',
  world: {
    cs: { overview: 'Ringkasan', outcome: 'Hasil', built: 'Dibangun dengan', role: 'Peran', prev: 'Sebelumnya', next: 'Proyek berikutnya', featured: 'Proyek unggulan', more: 'Proyek lain', archive: 'Semua repositori di GitHub', problem: 'Masalah', features: 'Fitur utama', apk: 'Unduh APK', cases: [{ problem: 'Hasil kalibrasi dihitung di lembar kerja kertas dan Excel, dan sertifikat dibuat manual.', features: ['Teknisi mengisi lembar kerja di aplikasi; hasil pindai hanya usulan yang wajib dikonfirmasi manusia', 'Server menghitung ketidakpastian GUM (JCGM 100:2008), termasuk pratinjau, tanpa membulatkan nilai antara', 'Validator menghitung ulang setiap hasil dari data mentah dan menandai selisih', 'Lembar harus disetujui orang selain teknisi sebelum sertifikat terbit', 'Sertifikat PDF punya kode QR yang membuka halaman verifikasi publik'] }, { features: ['Aplikasi Android untuk karyawan: absen dengan face recognition dan GPS', 'Dashboard admin Next.js untuk HR dengan 18+ halaman terproteksi', 'Backend Firebase Firestore, Cloud Functions, dan notifikasi FCM'] }, { features: ['Cari hotel per kota, area, atau pulau dengan harga langsung dari LiteAPI, filter, dan halaman', 'Pesan, simpan voucher dengan timeline status, dan batalkan, dalam mode sandbox dengan pembayaran selalu simulasi', 'Harga dicek ulang di server dan pesanan tidak bisa terkirim dua kali', 'Direktori 18.781 penginapan dari OpenStreetMap di peta Leaflet', 'Tampilan gaya iPhone dengan mode gelap, hotel tersimpan, dan pindah halaman instan'] }, { problem: 'Aplikasi yang cuma untuk membaca tidak bisa meminjamkan buku fisik perpustakaan; petugas masih mencatat pinjaman manual.', features: ['Katalog dengan stok langsung per eksemplar fisik, pencarian, filter, dan sampul otomatis', 'Ajukan, setujui, serahkan, dan kembalikan, dengan stepper status dan pengingat jatuh tempo', 'Meja admin untuk buku dan eksemplar, impor/ekspor CSV, anggota, laporan, dan log aktivitas', 'Karya klasik domain publik bisa dibaca online, progres dan bookmark tersimpan', 'Satu akun di website yang bisa dipasang dan aplikasi Android Flutter'], apk: 'https://github.com/ZainulArkaanAlinsi/peminjaman_tempat_baca-buku/releases/latest/download/buku-siap-pinjam.apk' }, { problem: 'Versi pertama memanggil API berita langsung dari HP: kuncinya ada di repo publik, versi web diblokir CORS, dan satu penyedia bermasalah berarti layar kosong.', features: ['Beranda dengan berita utama dan kabar terkini, infinite scroll, dan tarik untuk refresh', 'Pencarian dengan filter (lokasi, bahasa, kategori, tanggal, urutan, sumber) dan chip topik dari headline asli', 'Seksi per wilayah: Indonesia, Nusantara, ASEAN, Dunia, dan Internasional', 'Berita tersimpan di perangkat, dengan geser untuk hapus dan urungkan', 'API Laravel dengan cache, batas request per IP, dan cadangan RSS; tidak pernah mengarang artikel'], apk: 'https://github.com/ZainulArkaanAlinsi/NEWS_APP_2025/releases/latest/download/zernews.apk' }, { problem: 'Membaca, belajar tajwid, dan menghafal biasanya butuh aplikasi terpisah; MyQuran menyatukannya dalam satu aplikasi yang tenang, gratis, tanpa iklan, dan tetap jalan tanpa internet.', features: ['Kartu per ayat dengan teks Uthmani, terjemahan, dan tajwid berwarna yang bisa diketuk', 'Murottal per ayat, bisa di latar belakang, ulangi rentang ayat, dan unduh untuk offline', 'Sesi belajar ±10 menit per hari, dari huruf hijaiyah sampai tajwid', "Pencatat hafalan ziyadah, murajaah, dan tasmi' dengan jadwal murajaah"], apk: 'https://github.com/ZainulArkaanAlinsi/Qur-an_App/releases/latest/download/myquran.apk' }], usedIn: 'Dipakai di', project: 'proyek', projects: 'proyek', gallery: 'Kredensial', open: 'Lihat kredensial', tips: { about: 'Siapa saya dan cara saya bekerja', skills: 'Teknologi, dikelompokkan per bidang', work: 'Proyek lengkap dengan kode dan hasilnya', journey: 'Magang, sekolah, dan sertifikat', contact: 'Email, GitHub, LinkedIn, dan CV' } },
    overview: 'Ringkasan', close: 'Tutup', back: 'Semua proyek', explore: 'Ketuk bangunan untuk menjelajah', map: 'Peta portofolio', intro: 'Dunia yang dibangun dengan kode', skip: 'Lewati', keys: '← → untuk pindah, Esc untuk kembali',
    experience: 'Pengalaman', contactLead: 'Temukan saya di sini', repo: 'Kode di GitHub', tools: 'Alat',
    a11y: { language: 'Bahasa', theme: 'Ganti mode gelap' },
    school: { tab: 'Sekolah', grade: 'Kelas', semester: 'Semester', report: 'Rapor siswa', total: 'Selama empat semester', inSemester: 'Semester ini', kinds: { projects: 'Proyek', books: 'Buku', teaching: 'Mengajar', certificates: 'Sertifikat', competitions: 'Lomba' } },
    lab: {
      open: 'Dev Lab', title: 'Taman bermain developer', terminal: 'Terminal', terminalHint: 'Tekan ` di mana saja', devmode: 'Mode developer', game: 'Cari Bug', incident: 'Insiden siber (simulasi)',
      achievements: 'Pencapaian', locked: 'Terkunci', unlocked: 'Pencapaian terbuka', note: 'Cuma buat seru-seruan: semua di sini simulasi, tidak ada sistem nyata yang dijalankan.', close: 'Tutup',
      ach: { explorer: { name: 'Penjelajah Dunia', desc: 'Kunjungi kelima bangunan' }, hunter: { name: 'Pemburu Kode', desc: 'Buka terminal rahasia' }, debugger: { name: 'Master Debugging', desc: 'Temukan 3 dari 4 bug pada tebakan pertama' }, defender: { name: 'Penjaga Sistem', desc: 'Ikuti insiden siber sampai selesai' }, secret: { name: 'Penemu Rahasia', desc: 'Nyalakan kembang api' } },
      play: { intro: 'Setiap potongan kode punya satu baris yang salah. Ketuk barisnya. Empat ronde, tanpa batas waktu.', start: 'Mulai', tap: 'Ketuk baris yang ada bug-nya', right: 'Bug ketemu!', wrong: 'Bukan yang ini, coba lagi', next: 'Lanjut', done: 'Selesai!', score: 'Ketemu di tebakan pertama', again: 'Main lagi', explain: ['Off by one: i <= arr.length membaca melewati akhir array; pakai i < arr.length.', '= mengisi nilai, bukan membandingkan; pakai === null (atau is_null).', 'http.get mengembalikan Future; tanpa await, res belum berisi respons.', 'Menyambung input langsung ke SQL membuka celah injection; pakai parameter.'] },
      stack: { name: 'Tebak Stack', hint: '5 × potongan kode', intro: 'Baca potongan kode singkat, lalu tebak teknologinya. Tiap jawaban menunjukkan proyek asliku yang memakainya.', q: 'Ini teknologi apa?', right: 'Benar!', wrong: 'Kurang tepat. Jawabannya', used: 'Dipakai di' },
      skip: 'Lewati',
      rooms: {
        open: 'Ruangan', title: 'Ruangan developer', goto: 'Buka',
        names: { desk: 'Meja Kerja', server: 'Ruang Server', rpl: 'Lab RPL', ai: 'Zona AI' },
        blurbs: { desk: 'Tempat kode ditulis. Tiga layar, satu keyboard, kopi kebanyakan.', server: 'Tempat aplikasinya tinggal. Semua proyek di bawah ini repo asli.', rpl: 'Kelasku: jurusan PPLG di SMK IDN Bogor.', ai: 'Tanya asisten pulau. Dia cuma tahu hal yang benar tentang aku.' },
        repos: 'Repositori', deploy: 'Jalankan deploy (simulasi)', deploying: 'Sedang deploy…', deployed: 'Selesai. Ini cuma simulasi: tidak ada yang benar-benar dikirim.',
        steps: ['git push origin main', 'Pasang dependency', 'Lint dan cek tipe', 'Jalankan tes', 'Build', 'Kirim ke production', 'Cek kesehatan'],
        things: { projects: 'Proyek', terminal: 'Terminal', lamp: 'Lampu meja', coffee: 'Kopi', coffeeLine: 'Kopi: satu-satunya dependency yang nggak pernah aku update.', board: 'Papan tulis: perjalanan sekolahku', books: 'Buku yang aku tulis', certs: 'Sertifikat', open: 'Buka', semester: 'Semester', profile: 'Tentang aku', stack: 'Dashboard: stack-ku', stackSub: 'Berapa proyek unggulanku yang memakai tiap teknologi', repos: 'Rak server: repositori', deploy: 'Troli deploy', drill: 'Papan klip: latihan insiden', brain: 'Hologram: ~/brain.json', plant: 'Tanaman', plantLine: 'Satu-satunya yang di ruangan ini nggak butuh GPU.', sofa: 'Sofa' },
        assistant: 'Asisten pulau', waking: 'Membangunkan asisten…', hello: 'Halo! Aku asisten pulau. Pilih pertanyaan.',
        qs: ['Zainul itu siapa?', 'Proyek terbaiknya?', 'Stack-nya apa?', 'Lagi terima kerjaan?', 'Gimana menghubunginya?'],
        as: ['Zainul Arkaan Al Insi, developer full-stack dan mobile dari Bekasi. Sekolah di SMK IDN Bogor jurusan PPLG dan magang di PT Sidik.', 'SIDIK Calibration (CertiCal): API Laravel + Filament dan aplikasi Flutter untuk lab kalibrasi terakreditasi. Mencatat kalibrasi, menghitung ketidakpastian, dan menerbitkan sertifikat ber-QR.', 'Flutter dan Dart untuk mobile. Next.js, React, dan TypeScript untuk web. Laravel, PHP, dan MySQL di server, plus Firebase untuk aplikasi realtime.', 'Iya: terbuka untuk magang dan freelance.', 'Paling cepat lewat email. LinkedIn dan GitHub juga bisa, dan CV tinggal satu ketukan di Kontak.'],
        busy: 'Ada yang sedang berjalan. Coba lagi sebentar lagi.',
      },
    },
    party: 'Kamu nemu rahasianya! Selamat menikmati kembang api 🎆', hud: { open: 'Terbuka untuk kerja', place: 'Bekasi, ID' }, guide: { rooms: { desk: ['Selamat datang di mejaku.', 'Tiga layar: kode, dokumentasi, dan aplikasinya.', 'Buka terminal kalau mau iseng.'], server: ['Di sini aplikasiku tinggal.', 'Semua repo di daftar itu asli.', 'Coba deploy. Tenang, cuma simulasi.'], rpl: ['Ini kelasku di SMK IDN Bogor.', 'Di sini aku belajar web, mobile, dan game.'], ai: ['Ini zona AI.', 'Tanya asistennya. Dia cuma bilang hal yang benar tentang aku.'] }, next: 'Pesan berikutnya', facts: ['Fakta seru: aku bisa bahasa Indonesia, Arab, dan Inggris.', 'Aku sekolah di SMK IDN Bogor, jurusan PPLG.', 'Sekarang aku magang di PT Sidik, bikin CertiCal.', 'Aku pernah ngajar HTML, CSS, dan JavaScript ke anak SMP.', 'Psst… ketik namaku (z-a-i-n-u-l) atau ketuk menaranya tiga kali.'], lines: {
      about: ['Halo! Aku Zainul. Selamat datang di pulauku.', 'Aku belajar pengembangan software dan game, dan suka bikin karya yang benar-benar dipakai.', 'Ketuk aku, nanti kuceritakan lagi.'],
      skills: ['Ini meja kerjaku.', 'Flutter untuk mobile, Next.js dan Laravel untuk web.', 'Aku juga peduli soal testing dan API yang rapi.'],
      work: ['Ini karya yang sudah kubuat.', 'Buka kartunya untuk lihat ceritanya.', 'SIDIK Calibration yang paling kubanggakan sekarang.'],
      journey: ['Ini perjalanan sekolahku sejauh ini.', 'Pilih semester, lihat apa yang kubuat.', 'Aku juga pernah menulis buku dan mengisi workshop.'],
      contact: ['Mau bikin sesuatu bareng?', 'Email cara tercepat menghubungiku.', 'Makasih sudah mampir!'],
    } },
    music: { title: 'Musik', placeholder: 'Tempel link Spotify', play: 'Putar', invalid: 'Itu bukan link Spotify.', hint: 'Tempel link lagu, album, atau playlist, lalu dengarkan sambil menjelajah. Login Spotify di browser ini supaya lagunya penuh.', cta: 'Putar musik', nudge: 'Mau dengar lagu sambil keliling? Putar lagu Spotify kamu di sini.', steps: ['Buka lagu atau playlist di Spotify', 'Bagikan, lalu Salin link', 'Tempel di bawah, tekan Putar'], playing: 'Sedang diputar', change: 'Ganti lagu' },
    env: {
      title: 'Suasana', time: 'Waktu', weather: 'Cuaca', auto: 'Otomatis',
      times: { morning: 'Pagi', day: 'Siang', golden: 'Sore keemasan', dusk: 'Senja', night: 'Malam' },
      skies: { clear: 'Cerah', cloudy: 'Berawan', rain: 'Hujan ringan', after: 'Usai hujan' },
      note: 'Preset visual, bukan cuaca nyata.',
      sound: 'Suara', soundHint: 'Ombak, hujan, dan suara ruangan. Mati sampai kamu nyalakan.', photo: 'Simpan foto', photoDone: 'Foto tersimpan',
    },
  },
};

const ar: AppDict = {
  nav: { about: 'نبذة', skills: 'المهارات', work: 'الأعمال', journey: 'المسيرة', contact: 'تواصل', resume: 'السيرة الذاتية' },
  hero: {
    greeting: 'مرحبًا، أنا',
    role: 'مطوّر Full-Stack وتطبيقات الجوال',
    subheadline:
      'أبني تطبيقات جوال وويب جاهزة للإنتاج — من تطبيقات Flutter بخلفية Firebase لحظية إلى منصّات Next.js وLaravel سريعة — أصنع منتجات أنيقة وموثوقة من أول فكرة حتى النشر.',
    viewProjects: 'عرض المشاريع',
    contactMe: 'تواصل معي',
    downloadResume: 'تحميل السيرة الذاتية',
    buildingWith: 'أبني باستخدام',
    scroll: 'مرّر',
    dragRotate: 'اسحب للتدوير',
  },
  about: {
    volume: 'العدد الأول — نبذة',
    est: '★ منذ 2023 ★',
    edition: 'إصدار المعرض',
    tags: 'Full-Stack · جوال · ويب',
    frontPage: 'الصفحة الأولى · عن المطوّر',
    headline: 'أحوّل الأفكار إلى منتجات تُطلَق فعلًا.',
    bylinePre: 'بقلم',
    reportingFrom: 'من',
    standfirst: 'مرحبًا — أنا مطوّر أحبّ تحويل الأفكار الأوّلية إلى برمجيات حقيقية تعمل.',
    body: [
      'أدرس حاليًا تخصص تطوير البرمجيات والألعاب (PPLG) في SMK IDN Bogor. أركّز على بناء تطبيقات سريعة وسهلة الوصول وحسنة البنية — من مواقع تسويقية أنيقة إلى لوحات تحكم بمستوى الإنتاج وتطبيقات جوال متعددة المنصّات.',
      'تمتدّ مسيرتي من تدريس أساسيات الويب للطلاب الصغار، إلى بناء تطبيقات جوال متعددة المنصّات ولوحات تحكم متكاملة تُستخدم فعليًا — أنظمة حضور ومسارات حجز وتطبيقات قراءة ولوحات إدارة.',
      'أهتمّ بالبنية النظيفة والتفاعل السلس والتفاصيل غير اللامعة — حالات الخطأ والمزامنة دون اتصال والأداء — التي تحدّد مدى موثوقية المنتج. أعمل من البداية للنهاية: تصميم، بناء، نشر، تحسين.',
    ],
    factFile: 'بطاقة تعريف',
    labels: { based: 'المقر', role: 'الدور', focus: 'التركيز', experience: 'الخبرة', status: 'الحالة' },
    experienceValue: '+3 سنوات',
    pullQuote: 'إطلاق ما يعمل فعلًا أفضل من إطلاق ما يبدو منجزًا فحسب.',
    dailyTools: 'أدواتي اليومية',
    recentDispatches: 'آخر الأخبار',
    kickers: ['المسيرة', 'تدريس', 'حِرفة'],
    dragMe: 'اسحبني ✦',
    statYears: 'سنوات برمجة',
    statProjects: 'مشاريع منجزة',
    statTech: 'تقنيات',
  },
  skills: {
    kicker: 'الأدوات',
    headingPre: 'المهارات و',
    headingEm: 'التقنيات',
    note: 'اختر فئة على اللابتوب — يعرض الهاتف أعلى مهارة.',
    categories: ['الواجهة', 'الخلفية', 'الجوال'],
    spotlight: 'الأبرز',
    topSkill: 'أعلى مهارة',
    toolsTracked: 'عدد الأدوات',
    operational: 'يعمل',
    dragCard: 'اسحب أو انقر للتبديل',
  },
  work: {
    kicker: 'أعمال مختارة',
    headingPre: 'مشاريع',
    headingEm: 'مميّزة',
    more: '+{n} على GitHub',
    all: 'الكل على GitHub',
    spotlight: 'الأبرز',
    impact: 'الأثر — ',
    viewCode: 'عرض الكود',
    code: 'الكود',
    liveDemo: 'عرض حي',
    categories: ['تدريب عملي · Laravel API + Flutter', 'جوال وويب · نظام حضور', 'تطبيق ويب', 'متكامل · Laravel + Flutter', 'متكامل · Flutter + Laravel API', 'تطبيق جوال'],
    summaries: [
      'نظام المعايرة لشركة PT Sidik، وهو مختبر معتمد وفق ISO/IEC 17025. يملأ الفنيون أوراق العمل الرقمية في تطبيق Flutter، وتعيد واجهة Laravel + Filament حساب كل رقم (عدم اليقين وفق GUM وقواعد القرار ILAC-G8) من القراءات الخام، ثم تمرره للمراجعة وتصدر شهادات PDF مع صفحة تحقق عامة عبر رمز QR.',
      'نظام حضور لـ JNE يعتمد على التعرّف على الوجه وتحديد الموقع، أنجزناه بفريق من ثلاثة. يسجّل الموظفون حضورهم من تطبيق أندرويد بـ Flutter يتحقّق من وجوههم وموقعهم، بينما تتابع الموارد البشرية اليوم لحظيًا عبر لوحة تحكم بـ Next.js — كل ذلك على خلفية Firebase Firestore وCloud Functions.',
      'Booking Aja، منصّة لحجز أماكن الإقامة في إندونيسيا. ابحث عن الفنادق حسب المدينة أو الجزيرة بأسعار مباشرة من LiteAPI، واحجز وألغِ في وضع تجريبي مع دفع محاكى، أو تصفّح دليلًا يضمّ 18,781 مكان إقامة من OpenStreetMap على الخريطة. واجهة بأسلوب iPhone مع وضع داكن، ومنشورة على Render.',
      'Buku Siap Pinjam، نظام مكتبة لاستعارة الكتب الورقية. واجهة Laravel واحدة تخدم موقعًا قابلًا للتثبيت ومكتب إدارة وتطبيق Android بـ Flutter: يطلب الأعضاء نسخة، ويوافق الموظفون ثم يسلّمونها، ويمكن قراءة الكلاسيكيات من الملك العام عبر الإنترنت. واجهة بأسلوب iPhone مع وضع داكن، ومنشورة على Render.',
      'ZerNews، قارئ للأخبار الإندونيسية والعالمية. تطبيق Flutter للويب وAndroid يقرأ من واجهة Laravel خاصة به تجمع خلاصات ANTARA News الرسمية: الخبر الرئيسي وآخر العناوين والبحث مع الفلاتر والأقسام الإقليمية والأخبار المحفوظة. يظهر الناشر والوقت مع كل خبر، ويفتح المقال الأصلي. واجهة بأسلوب iPhone مع وضع داكن.',
      'تطبيق قرآن بـ Flutter للقراءة والاستماع — نصّ السور إلى جانب التلاوة الصوتية، مع بحث وعلامات مرجعية، بواجهة هادئة يتواصل تحسينها.',
    ],
    impacts: [
      'استبدل ملفات Excel والشهادات اليدوية بمسار واحد خاضع للتدقيق — وطوبقت النتائج مع بيانات المختبر المرجعية فتطابقت كل الأرقام.',
      'حوّل الحضور من مجرّد بلاغ إلى أمر قابل للإثبات — كل تسجيل يجب أن يطابق وجهًا ومكانًا، وتحصل الموارد البشرية على الملخّص اليومي دون مطالبة أحد.',
      'أعدت بناء تطبيق قديم لفندق واحد ليصبح منصّة حيّة: يُعاد التحقق من الأسعار على الخادم دائمًا، ولا يمكن إرسال الحجز مرتين، و47 اختبارًا آليًا تعمل مع كل رفع.',
      'أعدت بناء تطبيق Flutter للقراءة فقط ليصبح نظام استعارة كاملًا: يُتتبَّع المخزون لكل نسخة ورقية، وتمنع أقفال الصفوف عضوين من أخذ النسخة نفسها، و65 اختبارًا آليًا تعمل مع كل رفع.',
      'نقلت مفتاح مزوّد الأخبار من الهاتف إلى خلفية Laravel مع تخزين مؤقت وحدود للطلبات وبديل RSS، فيستمر التطبيق في العمل عند تعطّل أحد المزوّدين، و71 اختبارًا للتطبيق و20 اختبارًا للواجهة تعمل مع كل رفع.',
      'مكان هادئ للقراءة أو الاستماع يوميًا، ومتابعة من حيث انتهت آخر جلسة.',
    ],
  },
  journey: {
    kicker: 'المسيرة',
    headingPre: 'الخبرة و',
    headingEm: 'الشهادات',
    certifications: 'الشهادات',
    education: 'التعليم',
    grades: ['ممتاز', 'موثّق', 'مكتمل', 'مكتمل', 'مكتمل', 'مكتمل', 'مكتمل'],
    photoSlot: 'الصورة قريبًا',
    current: 'مستمر',
    certsSub: 'دورات وشهادات موثّقة حصلت عليها',
    eduSub: 'حيث أصقل مهاراتي',
    focus: 'مجالات التركيز',
    eduFocus: ['تطوير متكامل', 'هندسة الجوال', 'التفكير المنتَجي'],
  },
  contact: {
    kicker: 'تواصل معي',
    headingPre: 'لنبنِ شيئًا',
    headingEm: 'رائعًا معًا.',
    paragraph:
      'منفتح على التدريب والمشاريع الحرّة والتعاون. أسرع طريقة للوصول إليّ هي البريد الإلكتروني — عادةً أردّ خلال يوم.',
    resume: 'السيرة الذاتية',
    footerNote: 'بُني بـ Next.js وThree.js و☕',
    copy: 'نسخ',
    copied: 'تم النسخ!',
    emailDirect: 'راسلني مباشرة',
    sendEmail: 'إرسال بريد',
    available: 'متاح',
  },
  statsBand: { years: 'سنوات بناء', projects: 'مشاريع منجزة', tech: 'تقنيات', certs: 'شهادات' },
  exp: [
    {
      role: 'متدرب تطوير برمجيات',
      description:
        'بناء نظام CertiCal لمختبر معايرة معتمد وفق ISO/IEC 17025: واجهة Laravel + Filament وتطبيق Flutter لتسجيل المعايرات وحساب عدم اليقين (GUM) وإصدار شهادات PDF موثقة برمز QR، عبر خط GitHub Actions مُختبَر.',
    },
    {
      role: 'مدرّب ورشة',
      description:
        'صمّمت ودرّست منهجًا عمليًا في البرمجة (HTML وCSS وJavaScript) لطلاب المرحلة الإعدادية، شمل عروضًا حيّة للبرمجة ومشاريع جماعية صغيرة.',
    },
    {
      role: 'مطوّر Full-Stack',
      description:
        'أطلقت عدّة مشاريع بأسلوب إنتاجي باستخدام Next.js وLaravel وFlutter — من لوحات إدارة إلى تطبيقات حضور للجوال بمزامنة دون اتصال.',
    },
    {
      role: 'هندسة تطبيقات الجوال',
      description:
        'أتممت مسارًا معتمدًا في Flutter وFirebase، وأعدت بناء أنماط مشاركة الركوب (نسخ inDrive / Uber) مع تحديد الموقع اللحظي والمصادقة ومسارات الدفع.',
    },
  ],
  edu: {
    program: 'تطوير البرمجيات والألعاب (PPLG)',
    description: 'برنامج مكثّف يركّز على التطوير المتكامل وهندسة الجوال والتفكير المنتَجي.',
  },
  languageNames: ['الإندونيسية', 'العربية', 'الإنجليزية'],
  proficiency: ['لغة أم', 'بطلاقة', 'متوسّط'],
  preloader: 'جارٍ التحميل',
  availability: 'متاح للتدريب والعمل الحر',
  world: {
    cs: { overview: 'نظرة عامة', outcome: 'النتيجة', built: 'التقنيات المستخدمة', role: 'الدور', prev: 'السابق', next: 'المشروع التالي', featured: 'مشروع مميز', more: 'مشاريع أخرى', archive: 'كل المستودعات على GitHub', problem: 'المشكلة', features: 'أهم الميزات', apk: 'تنزيل APK', cases: [{ problem: 'كانت نتائج المعايرة تُحسب على أوراق عمل ورقية وفي Excel، وكانت الشهادات تُعدّ يدويًا.', features: ['يملأ الفنيون أوراق العمل في التطبيق، والقراءات الممسوحة مجرد اقتراحات يؤكدها إنسان', 'يحسب الخادم عدم اليقين وفق GUM (JCGM 100:2008) بما في ذلك المعاينة، دون تقريب القيم الوسيطة', 'يعيد المدقق حساب كل نتيجة من القراءات الخام وينبه إلى أي اختلاف', 'يجب أن يوافق شخص غير الفني قبل إصدار الشهادة', 'تحمل شهادات PDF رمز QR يفتح صفحة تحقق عامة'] }, { features: ['تطبيق Android للموظفين: تسجيل الحضور بالتعرف على الوجه وGPS', 'لوحة تحكم Next.js للموارد البشرية بأكثر من 18 صفحة محمية', 'خلفية Firebase Firestore وCloud Functions وإشعارات FCM'] }, { features: ['البحث عن الفنادق حسب المدينة أو المنطقة أو الجزيرة بأسعار مباشرة من LiteAPI مع فلاتر وتقسيم للصفحات', 'الحجز والاحتفاظ بقسيمة مع خط زمني للحالة والإلغاء، في وضع تجريبي والدفع دائمًا محاكى', 'يُعاد التحقق من الأسعار على الخادم ولا يمكن إرسال الحجز مرتين', 'دليل يضمّ 18,781 مكان إقامة من OpenStreetMap على خريطة Leaflet', 'واجهة بأسلوب iPhone مع وضع داكن وفنادق محفوظة وتنقّل فوري بين الصفحات'] }, { problem: 'تطبيق للقراءة فقط لم يكن يستطيع إعارة كتب المكتبة الورقية، وكان الموظفون يسجّلون الإعارات يدويًا.', features: ['فهرس بمخزون مباشر لكل نسخة ورقية مع بحث وفلاتر وأغلفة مولّدة', 'الطلب والموافقة والتسليم والإرجاع مع مخطط حالة وتذكير بموعد الإرجاع', 'مكتب إدارة للكتب والنسخ واستيراد/تصدير CSV والأعضاء والتقارير وسجل النشاط', 'كلاسيكيات من الملك العام تُقرأ عبر الإنترنت مع حفظ التقدّم والعلامات', 'حساب واحد على الموقع القابل للتثبيت وتطبيق Android بـ Flutter'], apk: 'https://github.com/ZainulArkaanAlinsi/peminjaman_tempat_baca-buku/releases/latest/download/buku-siap-pinjam.apk' }, { problem: 'كانت النسخة الأولى تستدعي واجهة أخبار مباشرة من الهاتف: المفتاح في مستودع عام، ونسخة الويب محجوبة بسبب CORS، وتعطّل مزوّد واحد يعني شاشة فارغة.', features: ['الرئيسية مع الخبر الأبرز وآخر العناوين وتمرير لا نهائي والسحب للتحديث', 'بحث مع فلاتر (الموقع واللغة والفئة والتاريخ والترتيب والمصدر) ومواضيع مقترحة من عناوين حقيقية', 'أقسام إقليمية: إندونيسيا ونوسانتارا وآسيان والعالم والدولي', 'أخبار محفوظة على الجهاز مع السحب للحذف والتراجع', 'واجهة Laravel مع تخزين مؤقت وحدود للطلبات لكل IP وبديل RSS، ولا تختلق أي مقال'], apk: 'https://github.com/ZainulArkaanAlinsi/NEWS_APP_2025/releases/latest/download/zernews.apk' }, { problem: 'القراءة وتعلّم التجويد والحفظ تحتاج عادةً إلى تطبيقات منفصلة؛ يجمعها MyQuran في تطبيق هادئ واحد مجاني بلا إعلانات ويعمل دون إنترنت.', features: ['بطاقات للآيات بالرسم العثماني مع الترجمة وتجويد ملوّن يمكن النقر عليه', 'تلاوة لكل آية في الخلفية مع تكرار المقاطع والتنزيل للاستماع دون إنترنت', 'دروس يومية موجّهة نحو 10 دقائق من الحروف الهجائية إلى التجويد', 'متابعة الحفظ: الزيادة والمراجعة والتسميع مع مواعيد المراجعة'], apk: 'https://github.com/ZainulArkaanAlinsi/Qur-an_App/releases/latest/download/myquran.apk' }], usedIn: 'مستخدم في', project: 'مشروع', projects: 'مشاريع', gallery: 'الشهادات', open: 'عرض الشهادة', tips: { about: 'من أنا وكيف أعمل', skills: 'التقنيات حسب المجال', work: 'مشاريع مع الكود والنتائج', journey: 'التدريب والمدرسة والشهادات', contact: 'البريد وGitHub وLinkedIn والسيرة الذاتية' } },
    overview: 'نظرة عامة', close: 'إغلاق', back: 'كل المشاريع', explore: 'اضغط على مبنى للاستكشاف', map: 'خريطة الأعمال', intro: 'عالم بُني بالكود', skip: 'تخطي', keys: '← → للتنقل، Esc للعودة',
    experience: 'الخبرة', contactLead: 'تجدني هنا', repo: 'الكود على GitHub', tools: 'الأدوات',
    a11y: { language: 'اللغة', theme: 'تبديل الوضع الداكن' },
    school: { tab: 'المدرسة', grade: 'الصف', semester: 'الفصل', report: 'سجل الطالب', total: 'خلال أربعة فصول', inSemester: 'هذا الفصل', kinds: { projects: 'مشاريع', books: 'كتب', teaching: 'تدريس', certificates: 'شهادات', competitions: 'مسابقات' } },
    lab: {
      open: 'مختبر المطوّر', title: 'ساحة المطوّر', terminal: 'الطرفية', terminalHint: 'اضغط ` في أي مكان', devmode: 'وضع المطوّر', game: 'ابحث عن الخطأ', incident: 'حادث سيبراني (محاكاة)',
      achievements: 'الإنجازات', locked: 'مقفل', unlocked: 'تم فتح إنجاز', note: 'للمتعة فقط: كل شيء هنا محاكاة ولا يعمل أي نظام حقيقي.', close: 'إغلاق',
      ach: { explorer: { name: 'مستكشف العالم', desc: 'زر المباني الخمسة' }, hunter: { name: 'صائد الأكواد', desc: 'افتح الطرفية السرية' }, debugger: { name: 'خبير تصحيح الأخطاء', desc: 'اعثر على 3 من 4 أخطاء من المحاولة الأولى' }, defender: { name: 'حامي النظام', desc: 'تابع الحادث السيبراني حتى النهاية' }, secret: { name: 'مكتشف الأسرار', desc: 'أطلق الألعاب النارية' } },
      play: { intro: 'في كل مقطع سطر واحد فيه خطأ. انقر عليه. أربع جولات بلا مؤقت.', start: 'ابدأ', tap: 'انقر على السطر الذي فيه الخطأ', right: 'وجدت الخطأ!', wrong: 'ليس هذا، حاول مرة أخرى', next: 'التالي', done: 'انتهيت!', score: 'من المحاولة الأولى', again: 'العب مرة أخرى', explain: ['خطأ بفارق واحد: i <= arr.length يقرأ بعد نهاية المصفوفة؛ استخدم i < arr.length.', '= يُسند القيمة ولا يقارن؛ استخدم === null أو is_null.', 'http.get يعيد Future؛ دون await لا يكون res هو الاستجابة بعد.', 'دمج المدخلات في SQL يسمح بالحقن؛ استخدم معاملًا مربوطًا.'] },
      stack: { name: 'خمّن التقنية', hint: '5 × مقتطف', intro: 'اقرأ مقتطفًا قصيرًا واختر التقنية. كل إجابة تُظهر مشاريعي الحقيقية التي تستخدمها.', q: 'ما هذه التقنية؟', right: 'صحيح!', wrong: 'ليس تمامًا. الإجابة', used: 'مستخدمة في' },
      skip: 'تخطي',
      rooms: {
        open: 'الغرف', title: 'غرف المطوّر', goto: 'افتح',
        names: { desk: 'مكان العمل', server: 'غرفة الخوادم', rpl: 'مختبر RPL', ai: 'منطقة الذكاء الاصطناعي' },
        blurbs: { desk: 'هنا تُكتب الشيفرة. ثلاث شاشات ولوحة مفاتيح وكثير من القهوة.', server: 'هنا تعيش التطبيقات. كل مشروع أدناه مستودع حقيقي.', rpl: 'فصلي: تطوير البرمجيات والألعاب في SMK IDN Bogor.', ai: 'اسأل مساعد الجزيرة. لا يعرف عني إلا ما هو صحيح.' },
        repos: 'المستودعات', deploy: 'تشغيل نشر (محاكاة)', deploying: 'جارٍ النشر…', deployed: 'تم. كانت هذه محاكاة: لم يُرسل شيء فعلًا.',
        steps: ['git push origin main', 'تثبيت الحزم', 'الفحص والتحقق من الأنواع', 'تشغيل الاختبارات', 'البناء', 'الإرسال إلى الإنتاج', 'فحص السلامة'],
        things: { projects: 'المشاريع', terminal: 'الطرفية', lamp: 'مصباح المكتب', coffee: 'قهوة', coffeeLine: 'القهوة: الاعتماد الوحيد الذي لا أحدّثه أبدًا.', board: 'السبورة: رحلتي الدراسية', books: 'كتب ألّفتها', certs: 'الشهادات', open: 'فتح', semester: 'الفصل', profile: 'عنّي', stack: 'لوحة: تقنياتي', stackSub: 'كم مشروعًا من مشاريعي المميزة يستخدم كل تقنية', repos: 'رفوف الخوادم: المستودعات', deploy: 'عربة النشر', drill: 'اللوح: تمرين حادث', brain: 'المجسّم: ~/brain.json', plant: 'نبتة', plantLine: 'الشيء الوحيد في هذه الغرفة الذي لا يحتاج إلى GPU.', sofa: 'أريكة' },
        assistant: 'مساعد الجزيرة', waking: 'جارٍ إيقاظ المساعد…', hello: 'مرحبًا! أنا مساعد الجزيرة. اختر سؤالًا.',
        qs: ['من هو Zainul؟', 'أفضل مشروع؟', 'ما التقنيات التي يستخدمها؟', 'هل هو متاح؟', 'كيف أتواصل معه؟'],
        as: ['Zainul Arkaan Al Insi، مطوّر ويب وتطبيقات من بيكاسي. يدرس تطوير البرمجيات والألعاب في SMK IDN Bogor ويتدرب في PT Sidik.', 'SIDIK Calibration (CertiCal): واجهة Laravel + Filament وتطبيق Flutter لمختبر معايرة معتمد. يسجّل المعايرات ويحسب عدم اليقين ويصدر شهادات موثقة برمز QR.', 'Flutter وDart للجوال. Next.js وReact وTypeScript للويب. Laravel وPHP وMySQL في الخادم، مع Firebase للتطبيقات اللحظية.', 'نعم: متاح للتدريب والعمل الحر.', 'البريد الإلكتروني أسرع طريقة. LinkedIn وGitHub أيضًا، والسيرة الذاتية في قسم التواصل.'],
        busy: 'هناك شيء قيد التشغيل. حاول بعد لحظة.',
      },
    },
    party: 'وجدت السر! استمتع بالألعاب النارية 🎆', hud: { open: 'متاح للعمل', place: 'بيكاسي، إندونيسيا' }, guide: { rooms: { desk: ['أهلًا بك في مكتبي.', 'ثلاث شاشات: الشيفرة والتوثيق والتطبيق.', 'افتح الطرفية إن أردت الاستكشاف.'], server: ['هنا تعيش تطبيقاتي.', 'كل مستودع في القائمة حقيقي.', 'جرّب النشر. إنه مجرد محاكاة.'], rpl: ['هذا فصلي في SMK IDN Bogor.', 'هنا تعلمت تطوير الويب والجوال والألعاب.'], ai: ['هذه منطقة الذكاء الاصطناعي.', 'اسأل المساعد. لا يقول عني إلا الصحيح.'] }, next: 'الرسالة التالية', facts: ['معلومة طريفة: أتحدث الإندونيسية والعربية والإنجليزية.', 'أدرس تطوير البرمجيات والألعاب في SMK IDN Bogor.', 'أتدرب حاليًا في PT Sidik وأبني CertiCal.', 'درّست HTML وCSS وJavaScript لطلاب المرحلة المتوسطة.', 'همسة… اكتب اسمي (z-a-i-n-u-l) أو انقر على البرج ثلاث مرات.'], lines: {
      about: ['مرحباً! أنا زين. أهلاً بك في جزيرتي.', 'أدرس تطوير البرمجيات والألعاب، وأحب بناء أشياء حقيقية.', 'اضغط عليّ لأخبرك المزيد.'],
      skills: ['هذا مكتب عملي.', 'Flutter للجوال و Next.js و Laravel للويب.', 'وأهتم بالاختبار وواجهات API النظيفة.'],
      work: ['هذه أشياء بنيتها.', 'افتح بطاقة لترى قصتها.', 'أكثر ما أفتخر به الآن SIDIK Calibration.'],
      journey: ['هذه رحلتي الدراسية حتى الآن.', 'اختر فصلاً لترى ما صنعت.', 'وقد ألّفت كتباً وقدّمت ورشاً.'],
      contact: ['هل تريد أن نبني شيئاً معاً؟', 'البريد أسرع طريقة للتواصل.', 'شكراً لزيارتك!'],
    } },
    music: { title: 'الموسيقى', placeholder: 'ألصق رابط Spotify', play: 'تشغيل', invalid: 'هذا ليس رابط Spotify.', hint: 'ألصق رابط أغنية أو ألبوم أو قائمة تشغيل واستمع أثناء التجول. سجّل الدخول إلى Spotify في هذا المتصفح لسماع الأغاني كاملة.', cta: 'شغّل الموسيقى', nudge: 'تريد موسيقى أثناء التجول؟ شغّل أغنيتك من Spotify هنا.', steps: ['افتح أغنية أو قائمة في Spotify', 'اختر مشاركة ثم نسخ الرابط', 'ألصقه بالأسفل واضغط تشغيل'], playing: 'قيد التشغيل', change: 'غيّر الأغنية' },
    env: {
      title: 'الأجواء', time: 'الوقت', weather: 'الطقس', auto: 'تلقائي',
      times: { morning: 'الصباح', day: 'النهار', golden: 'الساعة الذهبية', dusk: 'الغروب', night: 'الليل' },
      skies: { clear: 'صافٍ', cloudy: 'غائم', rain: 'مطر خفيف', after: 'بعد المطر' },
      note: 'إعدادات بصرية، وليست طقسًا حقيقيًا.',
      sound: 'الصوت', soundHint: 'أمواج ومطر وأصوات الغرف. مغلق حتى تشغّله.', photo: 'حفظ صورة', photoDone: 'تم حفظ الصورة',
    },
  },
};

export const DICT: Record<Lang, AppDict> = { id, en, ar };
