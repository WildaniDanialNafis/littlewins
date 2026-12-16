import { CheckCircle2, Clock3, ShieldCheck } from "lucide-react";
import type { LoginFeature } from "../types";

export const APP_NAME = "LittleWins";
export const APP_SUBTITLE = "Learning & Tutoring Workspace";

export const loginFeatures: LoginFeature[] = [
  {
    icon: ShieldCheck,
    title: "Akses berbasis akun",
    description: "Setiap admin, tutor, dan siswa melihat data sesuai akunnya.",
  },
  {
    icon: CheckCircle2,
    title: "Laporan sesi les",
    description: "Catat hasil sesi dan bagikan perkembangan belajar siswa.",
  },
  {
    icon: Clock3,
    title: "Riwayat pembelajaran",
    description: "Data sesi tersimpan untuk melihat perkembangan siswa.",
  },
];
