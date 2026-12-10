// School story, taken from the student's own IT reports (4 semesters, SMK IDN).
// Public on purpose: works and achievements only. No ID numbers, address,
// family, birth date or grades.
export type Kind = "projects" | "books" | "teaching" | "certificates" | "competitions";

export type Chapter = {
  grade: "10" | "11";
  semester: 1 | 2 | 3 | 4;
  year: string;
  items: Partial<Record<Kind, readonly string[]>>;
};

export const chapters: readonly Chapter[] = [
  {
    grade: "10",
    semester: 1,
    year: "2024/2025",
    items: {
      projects: ["Portfolio (HTML, CSS, JS)", "Car e-commerce website", "Public complaint website", "Full-stack PHP website"],
      teaching: ["IDN Mengajar, South Jakarta"],
      certificates: ["Responsive Web Design (freeCodeCamp)", "Programming Basics (Dicoding)"],
    },
  },
  {
    grade: "10",
    semester: 2,
    year: "2024/2025",
    items: {
      projects: ["E-commerce UI", "E-Libro library system", "Payroll app", "Booking Aja hotel marketplace (Laravel 12)", "School UI/UX design"],
      books: ["Programmer Beginner Module"],
      teaching: ["3-day workshop, SMPIT Al Kahfi (37 students)"],
      competitions: ["UI/UX design competition, ITB STIKOM Bali"],
      certificates: ["Intro to Full Stack Web Development", "JavaScript fundamentals"],
    },
  },
  {
    grade: "11",
    semester: 3,
    year: "2025/2026",
    items: {
      projects: ["StyleHub mobile commerce", "News app", "Attendo attendance app", "Qur'an app (Flutter)", "Skeduli to-do app"],
      books: ["Flutter Qur'an Development Guide"],
      competitions: ["SKK Migas national graphic design (participant)"],
      certificates: ["Introduction to Flutter", "AI Basics (Dicoding)"],
    },
  },
  {
    grade: "11",
    semester: 4,
    year: "2025/2026",
    items: {
      projects: ["Ticket Scanner (QR)", "Task manager app", "JNE Martapura attendance system"],
      books: ["From Tutorial to Production: Mastering Flutter", "The Story of 30 Friends Exploring 20 Countries in One Year"],
      teaching: ["Web & AI sessions, MA Al-Istiqomah (May 2026)"],
      certificates: ["Node.js Intermediate (HackerRank)", "Introduction to Postman API", "Cyber Security: Threats and Attacks"],
    },
  },
];
