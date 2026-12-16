export interface Program { id: string; name: string; description: string; active: boolean; }
export const programs: Program[] = [
  { id: "program-regular", name: "Les Reguler", description: "Pembelajaran rutin sesuai kebutuhan siswa.", active: true },
  { id: "program-intensive", name: "Les Intensif", description: "Pendampingan intensif dengan target belajar khusus.", active: true },
  { id: "program-prep", name: "Persiapan Ujian", description: "Program fokus untuk persiapan ujian dan evaluasi.", active: true },
  { id: "program-foundation", name: "Penguatan Dasar", description: "Penguatan fondasi sesuai jenjang siswa.", active: true },
];
