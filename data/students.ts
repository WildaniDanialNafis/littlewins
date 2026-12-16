import type { UserStatus } from "./teachers";

export interface Student {
  id: string;
  name: string;
  studentId: string;
  username?: string;
  accountPassword?: string;
  gradeLevel?: string;
  email: string;
  phone?: string;
  schoolName?: string;
  birthDate?: string;
  notes?: string;
  status: UserStatus;
}

export const students: Student[] = [
  { id: "student-tka-1", name: "Nara Aulia", studentId: "STU-101", email: "nara@littlewins.test", status: "Active" },
  { id: "student-tkb-1", name: "Rafa Alvaro", studentId: "STU-102", email: "rafa@littlewins.test", status: "Active" },
  { id: "student-sd1-1", name: "Adit Prakoso", studentId: "STU-103", email: "adit@littlewins.test", status: "Active" },
  { id: "student-sd2-1", name: "Mila Anjani", studentId: "STU-104", email: "mila@littlewins.test", status: "Active" },
  { id: "student-sd3-1", name: "Dimas Fajar", studentId: "STU-105", email: "dimas@littlewins.test", status: "Active" },
  { id: "student-sd4-1", name: "Keisha Putri", studentId: "STU-106", email: "keisha@littlewins.test", status: "Active" },
  { id: "student-sd5-1", name: "Rafi Maulana", studentId: "STU-107", email: "rafi@littlewins.test", status: "Active" },
  { id: "student-sd6-1", name: "Salma Nadhira", studentId: "STU-108", email: "salma@littlewins.test", status: "Active" },
  { id: "student-smp7-1", name: "Fikri Ramadhan", studentId: "STU-109", email: "fikri@littlewins.test", status: "Active" },
  { id: "student-smp8-1", name: "Zahra Humaira", studentId: "STU-110", email: "zahra@littlewins.test", status: "Active" },
  { id: "student-smp9-1", name: "Rian Saputra", studentId: "STU-111", email: "rian@littlewins.test", status: "Active" },
  {
    id: "student-1",
    name: "Alya Putri",
    studentId: "STU-001",
    email: "alya@littlewins.test",
    status: "Active",
  },
  {
    id: "student-2",
    name: "Raka Pratama",
    studentId: "STU-002",
    email: "raka@littlewins.test",
    status: "Active",
  },
  {
    id: "student-3",
    name: "Nadia Safitri",
    studentId: "STU-003",
    email: "nadia@littlewins.test",
    status: "Active",
  },
  {
    id: "student-4",
    name: "Fajar Ramadhan",
    studentId: "STU-004",
    email: "fajar@littlewins.test",
    status: "Inactive",
  },
];


const additionalStudents: Student[] = [
  ["student-tka-2", "Bima Aditya", "STU-201", "bima"],
  ["student-tka-3", "Caca Maharani", "STU-202", "caca"],
  ["student-tkb-2", "Nino Pratama", "STU-203", "nino"],
  ["student-tkb-3", "Luna Kirana", "STU-204", "luna"],
  ["student-sd1-2", "Rara Ayu", "STU-205", "rara"],
  ["student-sd1-3", "Iqbal Fikri", "STU-206", "iqbal"],
  ["student-sd2-2", "Naila Putri", "STU-207", "naila"],
  ["student-sd2-3", "Bagas Surya", "STU-208", "bagas"],
  ["student-sd3-2", "Rafi Akbar", "STU-209", "rafiakbar"],
  ["student-sd3-3", "Salsa Kirana", "STU-210", "salsa"],
  ["student-sd4-2", "Dito Pranata", "STU-211", "dito"],
  ["student-sd4-3", "Aurelia Nisa", "STU-212", "aurelia"],
  ["student-sd5-2", "Hana Syifa", "STU-213", "hana"],
  ["student-sd5-3", "Kevin Aditya", "STU-214", "kevin"],
  ["student-sd6-2", "Rizky Maulana", "STU-215", "rizky"],
  ["student-sd6-3", "Celine Putri", "STU-216", "celine"],
  ["student-smp7-2", "Arga Wijaya", "STU-217", "arga"],
  ["student-smp7-3", "Nadya Lestari", "STU-218", "nadya"],
  ["student-smp8-2", "Fauzan Hakim", "STU-219", "fauzan"],
  ["student-smp8-3", "Maya Salsabila", "STU-220", "maya"],
  ["student-smp9-2", "Reno Saputra", "STU-221", "reno"],
  ["student-smp9-3", "Tasya Amalia", "STU-222", "tasya"],
  ["student-sma10-1", "Daffa Prasetyo", "STU-223", "daffa"],
  ["student-sma10-2", "Shinta Laras", "STU-224", "shinta"],
  ["student-sma11a-1", "Reza Mahendra", "STU-225", "reza"],
  ["student-sma11a-2", "Nabila Zahra", "STU-226", "nabila"],
  ["student-sma11b-1", "Galih Pramana", "STU-227", "galih"],
  ["student-sma11b-2", "Aisyah Ramadhani", "STU-228", "aisyah"],
  ["student-sma12-1", "Ilham Nugraha", "STU-229", "ilham"],
  ["student-sma12-2", "Putri Anindya", "STU-230", "putri"],
].map(([id, name, studentId, email]) => ({ id, name, studentId, email: `${email}@littlewins.test`, status: "Active" as UserStatus }));

export const allStudents: Student[] = [...students, ...additionalStudents];
