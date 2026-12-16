export interface SchoolClass {
  id: string;
  name: string;
  status?: "active" | "inactive";
}

export const schoolLevelOptions = [
  "TK A",
  "TK B",
  "SD Kelas 1",
  "SD Kelas 2",
  "SD Kelas 3",
  "SD Kelas 4",
  "SD Kelas 5",
  "SD Kelas 6",
  "SMP Kelas 7",
  "SMP Kelas 8",
  "SMP Kelas 9",
  "SMA Kelas 10",
  "SMA Kelas 11",
  "SMA Kelas 12",
] as const;

export const schoolClassOptions = [
  "TK A",
  "TK B",
  "SD 1",
  "SD 2",
  "SD 3",
  "SD 4",
  "SD 5",
  "SD 6",
  "SMP 7",
  "SMP 8",
  "SMP 9",
  "X IPA 1",
  "XI IPA 1",
  "XI IPA 2",
  "XII IPA 1",
] as const;

export const schoolClasses: SchoolClass[] = [
  { id: "class-tka", name: "TK A", status: "active" },
  { id: "class-tkb", name: "TK B", status: "active" },
  { id: "class-sd1", name: "SD 1", status: "active" },
  { id: "class-sd2", name: "SD 2", status: "active" },
  { id: "class-sd3", name: "SD 3", status: "active" },
  { id: "class-sd4", name: "SD 4", status: "active" },
  { id: "class-sd5", name: "SD 5", status: "active" },
  { id: "class-sd6", name: "SD 6", status: "active" },
  { id: "class-smp7", name: "SMP 7", status: "active" },
  { id: "class-smp8", name: "SMP 8", status: "active" },
  { id: "class-smp9", name: "SMP 9", status: "active" },
  { id: "class-1", name: "X IPA 1", status: "active" },
  { id: "class-2", name: "XI IPA 1", status: "active" },
  { id: "class-3", name: "XI IPA 2", status: "active" },
  { id: "class-4", name: "XII IPA 1", status: "active" },
];
