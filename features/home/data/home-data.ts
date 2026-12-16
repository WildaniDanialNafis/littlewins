import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  ClipboardCheck,
  GraduationCap,
  Image as ImageIcon,
  LockKeyhole,
  MessageCircle,
  ShieldCheck,
  Users,
} from "lucide-react";

import type {
  HomeModule,
  HomeStat,
  InfoCardData,
  QuickFact,
  WorkflowPreviewItem,
  WorkflowStep,
} from "../types";

export const APP_NAME = "LittleWins";
export const APP_SUBTITLE = "Learning & Tutoring Workspace";

export const modules: HomeModule[] = [
  {
    title: "Sesi Les",
    description:
      "Buat satu laporan lengkap untuk setiap pertemuan siswa dengan tutor.",
    detail: "Siswa → Tutor → Laporan",
    icon: ClipboardCheck,
    href: "/login?next=/admin/reports",
    tone: "bg-emerald-50 text-emerald-600",
    accent: "border-emerald-100 hover:border-emerald-200",
  },
  {
    title: "Siswa",
    description:
      "Kelola siswa yang menjadi pemilik riwayat sesi dan perkembangan belajar.",
    detail: "Identitas siswa",
    icon: Users,
    href: "/login?next=/admin/students",
    tone: "bg-violet-50 text-violet-600",
    accent: "border-violet-100 hover:border-violet-200",
  },
  {
    title: "Tutor",
    description:
      "Kelola tutor yang membuat dan menjalankan sesi pembelajaran.",
    detail: "Identitas tutor",
    icon: GraduationCap,
    href: "/login?next=/admin/teachers",
    tone: "bg-sky-50 text-sky-600",
    accent: "border-sky-100 hover:border-sky-200",
  },
  {
    title: "Kelas",
    description:
      "Sediakan pilihan kelas sederhana dari TK sampai SMA untuk setiap sesi.",
    detail: "TK → SMA",
    icon: BookOpen,
    href: "/login?next=/admin/classes",
    tone: "bg-emerald-50 text-emerald-600",
    accent: "border-emerald-100 hover:border-emerald-200",
  },
  {
    title: "Mata Les",
    description:
      "Kelola master mata les yang dipilih langsung ketika membuat sesi.",
    detail: "Master program",
    icon: CalendarCheck2,
    href: "/login?next=/admin/programs",
    tone: "bg-amber-50 text-amber-600",
    accent: "border-amber-100 hover:border-amber-200",
  },
];

export const workflowSteps: WorkflowStep[] = [
  {
    label: "Pilih Siswa",
    shortLabel: "Siswa",
    description: "Tentukan siswa yang mengikuti pertemuan.",
    icon: Users,
  },
  {
    label: "Pilih Tutor & Kelas",
    shortLabel: "Sesi",
    description: "Hubungkan sesi dengan tutor dan kelas yang sesuai.",
    icon: GraduationCap,
  },
  {
    label: "Isi Laporan",
    shortLabel: "Laporan",
    description: "Catat mata les, nilai, kehadiran, aktivitas, dan materi.",
    icon: ClipboardCheck,
  },
  {
    label: "Kirim ke Orang Tua",
    shortLabel: "Hasil",
    description: "Satu laporan merangkum apa yang dipelajari dan tindak lanjutnya.",
    icon: MessageCircle,
  },
];

export const stats: HomeStat[] = [
  { value: "1", label: "Siswa", description: "per laporan" },
  { value: "1", label: "Tutor", description: "per sesi" },
  { value: "1", label: "Mata Les", description: "per sesi" },
  { value: "∞", label: "Riwayat", description: "per siswa" },
];

export const quickFacts: QuickFact[] = [
  { icon: ShieldCheck, label: "Data berbasis akun" },
  { icon: CalendarCheck2, label: "Satu sesi = satu laporan" },
  { icon: MessageCircle, label: "Siap dibaca orang tua" },
];

export const workflowPreview: WorkflowPreviewItem[] = [
  {
    label: "Laporan sesi",
    student: "Azka Ghifari Hidayat",
    subject: "Matematika",
    score: 88,
    status: "Selesai",
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    label: "Tutor",
    student: "Laila Hafidzah",
    subject: "Pendampingan",
    score: 0,
    status: "Tutor aktif",
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    label: "Dokumentasi",
    student: "Azka Ghifari Hidayat",
    subject: "Materi & aktivitas",
    score: 0,
    status: "Tersimpan",
    tone: "bg-violet-50 text-violet-700",
  },
];

export const infoCards: InfoCardData[] = [
  {
    icon: ClipboardCheck,
    title: "Sesi adalah pusat LittleWins",
    description:
      "Setiap pertemuan menghasilkan satu laporan yang menghubungkan siswa, tutor, kelas, mata les, penilaian, dan catatan pembelajaran.",
  },
  {
    icon: MessageCircle,
    title: "Dibuat untuk orang tua",
    description:
      "Ringkasan, nilai, kehadiran, materi, aktivitas, PR, catatan tutor, dan rekomendasi berada dalam satu laporan.",
  },
  {
    icon: ImageIcon,
    title: "Dokumentasi tetap terhubung",
    description:
      "Materi, aktivitas, dan foto disimpan sebagai bagian dari sesi sehingga konteks pembelajaran tidak terpisah.",
  },
];

export const brandIcon = LockKeyhole;
export const workflowEndIcon = ArrowRight;
