"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { type Report, type ReportPhoto } from "@/data/reports";
import { useAuth } from "@/components/auth/auth-provider";
import type { Student } from "@/data/students";
import type { Teacher } from "@/data/teachers";
import type { SchoolClass } from "@/data/classes";
import type { Program } from "@/data/programs";
import type { UserRole } from "@/lib/navigation";
import {
  createClass as createClassApi,
  createProgram as createProgramApi,
  createReport as createReportApi,
  createStudent as createStudentApi,
  createTeacher as createTeacherApi,
  deleteReportPhoto,
  deleteClass as deleteClassApi,
  deleteProgram as deleteProgramApi,
  deleteReport as deleteReportApi,
  deleteStudent as deleteStudentApi,
  deleteTeacher as deleteTeacherApi,
  getReportDetail,
  loadAll,
  updateClass as updateClassApi,
  updateProgram as updateProgramApi,
  updateReport as updateReportApi,
  updateStudent as updateStudentApi,
  updateTeacher as updateTeacherApi,
  uploadReportPhoto,
  getDashboardSummary,
  type DashboardSummary,
} from "@/lib/client-api";

interface Profile {
  name: string;
  email: string;
  phone: string;
}

interface SettingsState {
  notifications: boolean;
  emailNotifications: boolean;
  language: "id" | "en";
  meetingStartDate: string;
}

interface SimulationState {
  reports: Report[];
  students: Student[];
  programs: Program[];
  teachers: Teacher[];
  classes: SchoolClass[];
  profiles: Record<UserRole, Profile>;
  settings: SettingsState;
  dashboard: DashboardSummary | null;
  reportsNextCursor: string | null;
}

interface DashboardStats {
  totalReports: number;
  publishedReports: number;
  draftReports: number;
  activeStudents: number;
  activeTeachers: number;
  totalClasses: number;
  averageScore: number;
}

interface SimulationContextValue extends SimulationState {
  hydrated: boolean;
  dataSource: "api" | "simulation";
  refreshFromApi: () => Promise<void>;
  refreshReport: (id: string) => Promise<void>;
  storageError: boolean;
  getStudentById: (studentId: string) => Student | undefined;
  getTeacherById: (teacherId: string) => Teacher | undefined;
  getClassById: (classId: string) => SchoolClass | undefined;
  getProgramById: (programId: string) => Program | undefined;
  getReportsForStudent: (studentId: string) => Report[];
  getReportsForTeacher: (teacherId: string) => Report[];
  getReportsForClass: (classId: string) => Report[];
  getReportsForProgram: (programId: string) => Report[];
  getDashboardStats: (reports?: Report[]) => DashboardStats;
  createReport: (report: Report) => Promise<Report>;
  updateReport: (id: string, report: Report) => Promise<Report>;
  deleteReport: (id: string) => Promise<void>;
  createStudent: (student: Student) => Promise<Student>;
  updateStudent: (id: string, student: Student) => Promise<Student>;
  deleteStudent: (id: string) => Promise<void>;
  createTeacher: (teacher: Teacher) => Promise<Teacher>;
  updateTeacher: (id: string, teacher: Teacher) => Promise<Teacher>;
  deleteTeacher: (id: string) => Promise<void>;
  createClass: (schoolClass: SchoolClass) => Promise<SchoolClass>;
  updateClass: (id: string, schoolClass: SchoolClass) => Promise<SchoolClass>;
  deleteClass: (id: string) => Promise<void>;
  createProgram: (program: Program) => Promise<Program>;
  updateProgram: (id: string, program: Program) => Promise<Program>;
  deleteProgram: (id: string) => Promise<void>;
  updateProfile: (role: UserRole, profile: Profile) => void;
  updateSettings: (settings: Partial<SettingsState>) => void;
  resetSimulation: () => Promise<void>;
  refreshDashboard: () => Promise<void>;
}
function clampRating(value: unknown) {
  if (value === null || value === undefined || value === "") return null;
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return null;
  return Math.min(5, Math.max(1, Math.round(numericValue)));
}

type PersistedReportWarning = Error & { persistedReport?: Report };

function createPersistedReportWarning(message: string, persistedReport: Report): PersistedReportWarning {
  const warning = new Error(message) as PersistedReportWarning;
  warning.persistedReport = persistedReport;
  return warning;
}

function normalizeReport(report: Report): Report {
  const duration = Number(report.duration);
  return {
    ...report,
    studentId: String(report.studentId ?? ""),
    teacherId: String(report.teacherId ?? ""),
    programId: String(report.programId ?? ""),
    classId: String(report.classId ?? ""),
    status: report.status === "Draft" ? "Draft" : "Published",
    duration: Number.isFinite(duration) ? Math.max(1, Math.round(duration)) : 60,
    activities: Array.isArray(report.activities) ? report.activities.map((item) => ({
      ...item,
      score: item.score == null ? null : Math.min(100, Math.max(0, Number(item.score))),
      ratings: {
        understanding: clampRating(item.ratings?.understanding),
        activity: clampRating(item.ratings?.activity),
        discipline: clampRating(item.ratings?.discipline),
        communication: clampRating(item.ratings?.communication),
      },
      materials: Array.isArray(item.materials) ? item.materials.map((material) => ({ ...material, title: String(material.title ?? "") })) : [],
    })) : [],
    photos: Array.isArray(report.photos) ? report.photos.filter((photo) => typeof photo?.src === "string" && photo.src.length > 0) : [],
    summary: report.summary ?? "",
    homework: report.homework ?? "",
    teacherNote: report.teacherNote ?? "",
    recommendation: report.recommendation ?? "",
  };
}


async function runBounded<T>(items: T[], worker: (item: T) => Promise<void>, concurrency = 3) {
  if (!items.length) return;
  let nextIndex = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const index = nextIndex++;
      if (index >= items.length) return;
      await worker(items[index]);
    }
  });
  await Promise.all(runners);
}

const defaultProfiles: Record<UserRole, Profile> = {
  admin: { name: "Wildani Danial Nafis", email: "", phone: "" },
  teacher: { name: "Laila Hafidzah", email: "", phone: "" },
  student: { name: "Azka Ghifari Hidayat", email: "", phone: "" },
};

const defaultSettings: SettingsState = {
  notifications: true,
  emailNotifications: true,
  language: "id",
  meetingStartDate: "",
};




const SimulationContext = createContext<SimulationContextValue | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const { user, hydrated: authHydrated } = useAuth();
  const [state, setState] = useState<SimulationState>({
    reports: [], students: [], programs: [], teachers: [], classes: [], profiles: defaultProfiles, settings: defaultSettings, dashboard: null, reportsNextCursor: null,
  });
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState(false);

  const refreshFromApi = useCallback(async () => {
    if (!user) return;
    const remote = await loadAll();
    setState((current) => ({
      ...current,
      ...remote,
      reports: remote.reports.map(normalizeReport),
      dashboard: remote.dashboard,
      reportsNextCursor: remote.reportsNextCursor,
    }));
    setStorageError(false);
  }, [user]);

  const refreshDashboard = useCallback(async () => {
    if (!user) return;
    const dashboard = await getDashboardSummary();
    setState((current) => ({ ...current, dashboard }));
  }, [user]);

  useEffect(() => {
    if (!authHydrated || !user) {
      const timer = window.setTimeout(() => {
        setState((current) => ({
          ...current,
          reports: [],
          students: [],
          teachers: [],
          classes: [],
          programs: [],
          dashboard: null,
          reportsNextCursor: null,
        }));
        setHydrated(authHydrated);
      }, 0);
      return () => window.clearTimeout(timer);
    }

    let cancelled = false;
    let meetingStartDate = "";
    try {
      meetingStartDate = window.localStorage.getItem("littlewins.meeting-start-date") ?? "";
    } catch {
      // Local preference persistence is best-effort only.
    }

    void loadAll()
      .then((remote) => {
        if (cancelled) return;
        setState((current) => ({
          ...current,
          ...remote,
          settings: meetingStartDate
            ? { ...current.settings, meetingStartDate }
            : current.settings,
          reports: remote.reports.map(normalizeReport),
          dashboard: remote.dashboard,
          reportsNextCursor: remote.reportsNextCursor,
        }));
        setHydrated(true);
      })
      .catch(() => {
        if (cancelled) return;
        setStorageError(true);
        setHydrated(true);
      });
    return () => { cancelled = true; };
  }, [authHydrated, user]);

  const refreshReport = useCallback(async (id: string) => {
    const detail = await getReportDetail(id);
    setState((current) => ({
      ...current,
      reports: current.reports.some((item) => item.id === id)
        ? current.reports.map((item) => (item.id === id ? normalizeReport(detail) : item))
        : [normalizeReport(detail), ...current.reports],
    }));
  }, []);

  const createReport = useCallback(async (report: Report) => {
    const created = await createReportApi(normalizeReport(report));
    let failedPhotoCount = 0;
    await runBounded(report.photos, async (photo) => {
      try {
        await uploadReportPhoto(created.id, photo as ReportPhoto & { src: string });
      } catch {
        failedPhotoCount += 1;
      }
    });

    let persisted = normalizeReport(created);
    try {
      persisted = normalizeReport(await getReportDetail(created.id));
    } catch {
      // The report itself is already persisted; detail refresh can safely be retried from the detail page.
    }

    setState((current) => ({
      ...current,
      reports: [persisted, ...current.reports.filter((item) => item.id !== created.id)],
    }));

    if (failedPhotoCount > 0) {
      throw createPersistedReportWarning(
        `${failedPhotoCount} foto belum tersinkronisasi. Sesi tetap tersimpan dan foto dapat dicoba lagi dari halaman edit.`,
        persisted,
      );
    }
    return persisted;
  }, []);

  const updateReport = useCallback(async (id: string, report: Report) => {
    const before = await getReportDetail(id);
    const normalized = normalizeReport(report);
    await updateReportApi(id, normalized);
    const existingIds = new Set(before.photos.map((photo) => photo.id));
    const currentIds = new Set(report.photos.map((photo) => photo.id));
    let failedPhotoCount = 0;

    const removedPhotos = before.photos.filter((photo) => existingIds.has(photo.id) && !currentIds.has(photo.id));
    await runBounded(removedPhotos, async (photo) => {
      try {
        await deleteReportPhoto(id, photo.id);
      } catch {
        failedPhotoCount += 1;
      }
    });

    const newPhotos = report.photos.filter((photo) => !before.photos.some((item) => item.id === photo.id) && photo.src.startsWith("data:"));
    await runBounded(newPhotos, async (photo) => {
      try {
        await uploadReportPhoto(id, photo as ReportPhoto & { src: string });
      } catch {
        failedPhotoCount += 1;
      }
    });

    let persisted = normalized;
    try {
      persisted = normalizeReport(await getReportDetail(id));
    } catch {
      // Metadata is already persisted; keep the normalized form as a safe local representation.
    }

    setState((current) => ({
      ...current,
      reports: current.reports.map((item) => item.id === id ? persisted : item),
    }));

    if (failedPhotoCount > 0) {
      throw createPersistedReportWarning(
        `${failedPhotoCount} perubahan dokumentasi belum tersinkronisasi. Perubahan sesi tetap tersimpan dan dapat dicoba lagi dari halaman edit.`,
        persisted,
      );
    }
    return persisted;
  }, []);

  const deleteReport = useCallback(async (id: string) => {
    await deleteReportApi(id);
    setState((current) => ({ ...current, reports: current.reports.filter((item) => item.id !== id) }));
  }, []);

  const createStudent = useCallback(async (student: Student) => {
    const created = await createStudentApi(student);
    setState((current) => ({ ...current, students: [...current.students, created] }));
    return created;
  }, []);

  const updateStudent = useCallback(async (id: string, student: Student) => {
    const updated = await updateStudentApi(id, student);
    setState((current) => ({ ...current, students: current.students.map((item) => item.id === id ? updated : item) }));
    return updated;
  }, []);

  const deleteStudent = useCallback(async (id: string) => {
    await deleteStudentApi(id);
    setState((current) => ({ ...current, students: current.students.filter((item) => item.id !== id) }));
  }, []);

  const createTeacher = useCallback(async (teacher: Teacher) => {
    const created = await createTeacherApi(teacher);
    setState((current) => ({ ...current, teachers: [...current.teachers, created] }));
    return created;
  }, []);

  const updateTeacher = useCallback(async (id: string, teacher: Teacher) => {
    const updated = await updateTeacherApi(id, teacher);
    setState((current) => ({ ...current, teachers: current.teachers.map((item) => item.id === id ? updated : item) }));
    return updated;
  }, []);

  const deleteTeacher = useCallback(async (id: string) => {
    await deleteTeacherApi(id);
    setState((current) => ({ ...current, teachers: current.teachers.filter((item) => item.id !== id) }));
  }, []);

  const createClass = useCallback(async (schoolClass: SchoolClass) => {
    const created = await createClassApi(schoolClass);
    setState((current) => ({ ...current, classes: [...current.classes, created] }));
    return created;
  }, []);

  const updateClass = useCallback(async (id: string, schoolClass: SchoolClass) => {
    const updated = await updateClassApi(id, schoolClass);
    setState((current) => ({ ...current, classes: current.classes.map((item) => item.id === id ? updated : item) }));
    return updated;
  }, []);

  const deleteClass = useCallback(async (id: string) => {
    await deleteClassApi(id);
    setState((current) => ({ ...current, classes: current.classes.filter((item) => item.id !== id) }));
  }, []);

  const createProgram = useCallback(async (program: Program) => {
    const created = await createProgramApi(program);
    setState((current) => ({ ...current, programs: [...current.programs, created] }));
    return created;
  }, []);

  const updateProgram = useCallback(async (id: string, program: Program) => {
    const updated = await updateProgramApi(id, program);
    setState((current) => ({ ...current, programs: current.programs.map((item) => item.id === id ? updated : item) }));
    return updated;
  }, []);

  const deleteProgram = useCallback(async (id: string) => {
    await deleteProgramApi(id);
    setState((current) => ({ ...current, programs: current.programs.filter((item) => item.id !== id) }));
  }, []);


  const updateProfile = useCallback((role: UserRole, profile: Profile) => {
    setState((current) => ({ ...current, profiles: { ...current.profiles, [role]: profile } }));
  }, []);

  const updateSettings = useCallback((settings: Partial<SettingsState>) => {
    setState((current) => ({ ...current, settings: { ...current.settings, ...settings } }));
    if (Object.prototype.hasOwnProperty.call(settings, "meetingStartDate")) {
      try {
        const value = settings.meetingStartDate ?? "";
        if (value) window.localStorage.setItem("littlewins.meeting-start-date", value);
        else window.localStorage.removeItem("littlewins.meeting-start-date");
      } catch {
        // Local preference persistence is best-effort only.
      }
    }
  }, []);

  const resetSimulation = useCallback(async () => {
    await refreshFromApi();
  }, [refreshFromApi]);

  const indexes = useMemo(() => ({
    studentsById: new Map(state.students.map((item) => [item.id, item])),
    teachersById: new Map(state.teachers.map((item) => [item.id, item])),
    classesById: new Map(state.classes.map((item) => [item.id, item])),
    programsById: new Map(state.programs.map((item) => [item.id, item])),
  }), [state.students, state.teachers, state.classes, state.programs]);

  const reportIndexes = useMemo(() => {
    const byStudent = new Map<string, Report[]>();
    const byTeacher = new Map<string, Report[]>();
    const byClass = new Map<string, Report[]>();
    const byProgram = new Map<string, Report[]>();
    for (const report of state.reports) {
      for (const [map, key] of [
        [byStudent, report.studentId],
        [byTeacher, report.teacherId],
        [byClass, report.classId],
        [byProgram, report.programId],
      ] as const) {
        const bucket = map.get(key);
        if (bucket) bucket.push(report);
        else map.set(key, [report]);
      }
    }
    return { byStudent, byTeacher, byClass, byProgram };
  }, [state.reports]);

  const getStudentById = useCallback((id: string) => indexes.studentsById.get(id), [indexes.studentsById]);
  const getTeacherById = useCallback((id: string) => indexes.teachersById.get(id), [indexes.teachersById]);
  const getClassById = useCallback((id: string) => indexes.classesById.get(id), [indexes.classesById]);
  const getProgramById = useCallback((id: string) => indexes.programsById.get(id), [indexes.programsById]);
  const getReportsForStudent = useCallback((id: string) => reportIndexes.byStudent.get(id) ?? [], [reportIndexes.byStudent]);
  const getReportsForTeacher = useCallback((id: string) => reportIndexes.byTeacher.get(id) ?? [], [reportIndexes.byTeacher]);
  const getReportsForClass = useCallback((id: string) => reportIndexes.byClass.get(id) ?? [], [reportIndexes.byClass]);
  const getReportsForProgram = useCallback((id: string) => reportIndexes.byProgram.get(id) ?? [], [reportIndexes.byProgram]);

  // Backend/D1 is the single source of truth for user-scoped reports.
  // Do not re-filter with a potentially stale client session/entityId.
  const scopedReports = state.reports;

  const getDashboardStats = useCallback((sourceReports = scopedReports): DashboardStats => {
    if (state.dashboard) {
      return {
        totalReports: state.dashboard.reports,
        publishedReports: state.dashboard.completed_reports,
        draftReports: Math.max(0, state.dashboard.reports - state.dashboard.completed_reports),
        activeStudents: state.dashboard.students,
        activeTeachers: state.dashboard.teachers,
        totalClasses: state.dashboard.classes,
        averageScore: Math.round(Number(state.dashboard.average_score ?? 0)),
      };
    }
    const scores = sourceReports.flatMap((report) => report.activities.map((activity) => activity.score)).filter((value): value is number => typeof value === "number" && Number.isFinite(value));
    return {
      totalReports: sourceReports.length,
      publishedReports: sourceReports.filter((item) => item.status === "Published").length,
      draftReports: sourceReports.filter((item) => item.status === "Draft").length,
      activeStudents: state.students.filter((item) => item.status === "Active").length,
      activeTeachers: state.teachers.filter((item) => item.status === "Active").length,
      totalClasses: state.classes.filter((item) => item.status !== "inactive").length,
      averageScore: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0,
    };
  }, [scopedReports, state.dashboard, state.students, state.teachers, state.classes]);

  const value = useMemo<SimulationContextValue>(() => ({
    ...state, reports: scopedReports, hydrated, dataSource: "api", refreshFromApi, refreshDashboard, refreshReport, storageError,
    getStudentById, getTeacherById, getClassById, getProgramById,
    getReportsForStudent, getReportsForTeacher, getReportsForClass, getReportsForProgram, getDashboardStats,
    createReport, updateReport, deleteReport, createStudent, updateStudent, deleteStudent, createTeacher, updateTeacher, deleteTeacher, createClass, updateClass, deleteClass, createProgram, updateProgram, deleteProgram, updateProfile, updateSettings, resetSimulation,
  }), [state, scopedReports, hydrated, refreshFromApi, refreshDashboard, refreshReport, storageError, getStudentById, getTeacherById, getClassById, getProgramById, getReportsForStudent, getReportsForTeacher, getReportsForClass, getReportsForProgram, getDashboardStats, createReport, updateReport, deleteReport, createStudent, updateStudent, deleteStudent, createTeacher, updateTeacher, deleteTeacher, createClass, updateClass, deleteClass, createProgram, updateProgram, deleteProgram, updateProfile, updateSettings, resetSimulation]);

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

export function useSimulation() {
  const context = useContext(SimulationContext);
  if (!context) throw new Error("useSimulation must be used inside SimulationProvider.");
  return context;
}
