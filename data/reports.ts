export type ReportStatus = "Published" | "Draft";
export type AttendanceStatus = "Present" | "Late" | "Absent" | "Excused";
export interface ReportRatings { understanding:number|null; activity:number|null; discipline:number|null; communication:number|null; }
export interface ReportMaterial { id:string; title:string; description:string; }
export interface ReportActivity {
  id:string;
  title:string;
  description:string;
  score:number|null;
  ratings:ReportRatings;
  materials:ReportMaterial[];
}
export interface ReportPhoto { id:string; src:string; alt:string; }
export interface Report {
  id:string; studentId:string; teacherId:string; programId:string; classId:string;
  date:string; subject:string; studentName:string; teacher:string; programName:string; className:string;
  status:ReportStatus; duration:number; meetingNumber:number | null; attendance:AttendanceStatus;
  averageScore?:number|null; averageRating?:number|null;
  summary:string; homework:string; teacherNote:string; recommendation:string;
  activities:ReportActivity[]; photos:ReportPhoto[];
}
const photo=(id:string,src:string,alt:string):ReportPhoto=>({id,src,alt});
const ratings=(understanding:number,activity:number,discipline:number,communication:number):ReportRatings=>({understanding,activity,discipline,communication});
const material=(id:string,title:string,description:string):ReportMaterial=>({id,title,description});
const activity=(id:string,title:string,description:string,score:number,scoreRatings:ReportRatings,materials:ReportMaterial[]):ReportActivity=>({id,title,description,score,ratings:scoreRatings,materials});

export const reports:Report[]=[
  {
    id:"report-1", studentId:"student-1", teacherId:"teacher-1", programId:"program-regular", classId:"class-2",
    date:"2026-08-23", subject:"Matematika", studentName:"Alya Putri", teacher:"Budi Santoso", programName:"Les Reguler", className:"XI IPA 1",
    status:"Published", duration:90, meetingNumber:null, attendance:"Present",
    summary:"Alya mempelajari konsep integral tentu dan mampu menerapkannya pada soal latihan tingkat dasar hingga menengah.",
    homework:"Latihan integral nomor 1–10.", teacherNote:"Pemahaman sangat baik dan konsisten saat mengerjakan latihan.", recommendation:"Lanjutkan ke soal aplikasi integral dengan tingkat kesulitan lebih tinggi.",
    activities:[
      activity("a1","Review materi","Meninjau konsep turunan sebagai dasar integral.",88,ratings(5,4,5,4),[material("m1","Integral tentu","Konsep dan sifat dasar integral tentu.")]),
      activity("a2","Pembahasan konsep","Membahas integral tentu dan batas integral.",90,ratings(5,4,5,4),[material("m2","Aplikasi integral","Penerapan pada masalah sederhana.")]),
      activity("a3","Latihan","Mengerjakan soal secara mandiri lalu dibahas bersama.",86,ratings(4,5,5,4),[]),
    ],
    photos:[photo("p1","https://images.unsplash.com/photo-1523240795612-9a054b0db644","Siswa belajar bersama")],
  },
  {
    id:"report-2", studentId:"student-2", teacherId:"teacher-1", programId:"program-regular", classId:"class-2",
    date:"2026-08-23", subject:"Matematika", studentName:"Raka Pratama", teacher:"Budi Santoso", programName:"Les Reguler", className:"XI IPA 1",
    status:"Published", duration:90, meetingNumber:null, attendance:"Present",
    summary:"Raka memahami konsep dasar integral namun masih membutuhkan pendampingan pada penerapan soal cerita.",
    homework:"Latihan integral nomor 1–6.", teacherNote:"Mampu mengikuti alur pembelajaran tetapi perlu lebih teliti.", recommendation:"Perbanyak latihan soal cerita dan cek kembali langkah perhitungan.",
    activities:[
      activity("a4","Pembahasan materi","Membahas konsep integral dan contoh soal.",78,ratings(3,4,4,4),[material("m3","Integral tentu","Konsep dasar dan latihan.")]),
      activity("a5","Latihan","Latihan bertahap dengan pendampingan.",82,ratings(4,4,4,4),[]),
    ], photos:[]
  },
  {
    id:"report-3", studentId:"student-3", teacherId:"teacher-2", programId:"program-foundation", classId:"class-3",
    date:"2026-08-23", subject:"Fisika", studentName:"Nadia Safitri", teacher:"Siti Rahma", programName:"Penguatan Dasar", className:"XI IPA 2",
    status:"Published", duration:90, meetingNumber:null, attendance:"Present",
    summary:"Nadia memahami gerak harmonik sederhana dengan sangat baik dan mampu menjelaskan kembali konsepnya.",
    homework:"Mengerjakan rangkuman konsep dan 5 soal latihan.", teacherNote:"Sangat aktif bertanya dan mampu menjelaskan proses berpikirnya.", recommendation:"Bisa dilanjutkan ke soal numerik dengan variasi konteks.",
    activities:[
      activity("a6","Apersepsi","Menghubungkan materi dengan fenomena sehari-hari.",91,ratings(5,5,5,5),[material("m4","Gerak harmonik","Konsep dasar gerak harmonik sederhana.")]),
      activity("a7","Eksperimen","Mengamati sistem pegas sederhana.",94,ratings(5,5,5,5),[]),
    ],
    photos:[photo("p2","https://images.unsplash.com/photo-1532094349884-543bc11b234d","Eksperimen sains")]
  },
  {
    id:"report-4", studentId:"student-4", teacherId:"teacher-3", programId:"program-intensive", classId:"class-1",
    date:"2026-08-22", subject:"Bahasa Indonesia", studentName:"Fajar Ramadhan", teacher:"Andi Wijaya", programName:"Les Intensif", className:"X IPA 1",
    status:"Published", duration:75, meetingNumber:null, attendance:"Late",
    summary:"Fajar mempelajari struktur teks eksposisi dan masih membutuhkan penguatan dalam menemukan gagasan utama.",
    homework:"Mencari dua contoh teks eksposisi.", teacherNote:"Perlu lebih percaya diri saat menyampaikan jawaban.", recommendation:"Latihan identifikasi struktur teks sebelum menulis mandiri.",
    activities:[
      activity("a8","Diskusi","Membahas contoh teks eksposisi.",74,ratings(3,3,4,3),[material("m5","Teks eksposisi","Pengertian dan struktur.")]),
      activity("a9","Analisis","Menganalisis struktur teks.",78,ratings(4,3,4,3),[]),
    ], photos:[]
  },
  {
    id:"report-5", studentId:"student-sd1-1", teacherId:"teacher-4", programId:"program-foundation", classId:"class-sd1",
    date:"2026-08-21", subject:"Matematika Dasar", studentName:"Adit Prakoso", teacher:"Dewi Lestari", programName:"Penguatan Dasar", className:"SD 1",
    status:"Published", duration:60, meetingNumber:null, attendance:"Present",
    summary:"Adit berlatih penjumlahan dan pengurangan dua digit menggunakan benda konkret dan soal cerita.",
    homework:"Latihan penjumlahan 10 soal.", teacherNote:"Sangat antusias mengikuti permainan angka.", recommendation:"Mulai kenalkan strategi penjumlahan bersusun secara bertahap.",
    activities:[
      activity("a10","Permainan angka","Belajar penjumlahan dengan kartu angka.",86,ratings(4,5,5,4),[material("m6","Penjumlahan","Penjumlahan dua digit."),material("m7","Soal cerita","Latihan penerapan penjumlahan dalam situasi sehari-hari.")]),
    ], photos:[]
  },
];
export const recentReports=reports.map(({id,date,subject,studentName,className,teacher,status})=>({id,date,subject,studentName,className,teacher,status}));
