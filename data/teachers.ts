export type UserStatus = "Active" | "Inactive";

export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone?: string;
  tutorCode?: string;
  username?: string;
  accountPassword?: string;
  bio?: string;
  subject: string;
  classes: number;
  status: UserStatus;
}

export const teachers: Teacher[] = [
  {
    id: "teacher-1",
    name: "Budi Santoso",
    email: "budi@littlewins.test",
    subject: "Matematika",
    classes: 4,
    status: "Active",
  },
  {
    id: "teacher-2",
    name: "Siti Rahma",
    email: "siti@littlewins.test",
    subject: "Fisika",
    classes: 3,
    status: "Active",
  },
  {
    id: "teacher-3",
    name: "Andi Wijaya",
    email: "andi@littlewins.test",
    subject: "Bahasa Indonesia",
    classes: 3,
    status: "Active",
  },
  {
    id: "teacher-4",
    name: "Dewi Lestari",
    email: "dewi@littlewins.test",
    subject: "Biologi",
    classes: 2,
    status: "Inactive",
  },
];
