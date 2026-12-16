import "server-only";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function requestIdFrom(request?: Request): string {
  const incoming = request?.headers.get("x-request-id")?.trim();
  return incoming && incoming.length <= 128 ? incoming : crypto.randomUUID();
}

export function jsonOk<T>(data: T, status = 200, headers?: HeadersInit, requestId?: string) {
  return Response.json(
    { ok: true, data },
    {
      status,
      headers: {
        "Cache-Control": "private, no-store",
        "X-Request-ID": requestId ?? crypto.randomUUID(),
        ...headers,
      },
    },
  );
}

const knownErrors: Record<string, { status: number; code: string; message: string }> = {
  UNAUTHENTICATED: { status: 401, code: "UNAUTHENTICATED", message: "Silakan login terlebih dahulu." },
  FORBIDDEN: { status: 403, code: "FORBIDDEN", message: "Anda tidak memiliki akses ke data ini." },
  INVALID_JSON: { status: 400, code: "INVALID_JSON", message: "Body JSON tidak valid." },
  INVALID_FIELD: { status: 400, code: "INVALID_FIELD", message: "Input tidak valid." },
  INVALID_CREDENTIALS: { status: 401, code: "INVALID_CREDENTIALS", message: "Username atau password salah." },
  INVALID_ID: { status: 400, code: "INVALID_ID", message: "ID tidak valid." },
  PROGRESS_NOT_FOUND: { status: 404, code: "PROGRESS_NOT_FOUND", message: "Progress belum tersedia." },
  REPORT_CREATE_FAILED: { status: 500, code: "REPORT_CREATE_FAILED", message: "Laporan gagal dibuat." },
  EVENT_APPEND_FAILED: { status: 500, code: "EVENT_APPEND_FAILED", message: "Event laporan gagal dicatat." },
  AUTH_SECRET_MISSING: { status: 500, code: "AUTH_CONFIG_ERROR", message: "Authentication secret belum dikonfigurasi." },
  STUDENT_SCOPE_MISSING: { status: 403, code: "FORBIDDEN", message: "Scope siswa tidak tersedia." },
  TEACHER_SCOPE_MISSING: { status: 403, code: "FORBIDDEN", message: "Scope tutor tidak tersedia." },
  PHOTO_TOO_LARGE: { status: 413, code: "PHOTO_TOO_LARGE", message: "Ukuran foto terlalu besar." },
  INVALID_PHOTO: { status: 400, code: "INVALID_PHOTO", message: "Format foto tidak valid." },
  REPORT_NOT_FOUND: { status: 404, code: "REPORT_NOT_FOUND", message: "Laporan tidak ditemukan." },
  STUDENT_NOT_FOUND: { status: 404, code: "STUDENT_NOT_FOUND", message: "Siswa tidak ditemukan." },
  TEACHER_NOT_FOUND: { status: 404, code: "TEACHER_NOT_FOUND", message: "Tutor tidak ditemukan." },
  CLASS_NOT_FOUND: { status: 404, code: "CLASS_NOT_FOUND", message: "Kelas tidak ditemukan." },
  REPORT_RELATION_INVALID: { status: 422, code: "REPORT_RELATION_INVALID", message: "Relasi siswa, tutor, kelas, atau mata les tidak valid." },
  INVALID_STATUS_TRANSITION: { status: 409, code: "INVALID_STATUS_TRANSITION", message: "Perubahan status laporan tidak diizinkan." },
  UNSUPPORTED_MEDIA_TYPE: { status: 415, code: "UNSUPPORTED_MEDIA_TYPE", message: "Content-Type harus application/json." },
  PROGRAM_NOT_FOUND: { status: 404, code: "PROGRAM_NOT_FOUND", message: "Mata les tidak ditemukan." },
  PROGRAM_HAS_REPORTS: { status: 409, code: "PROGRAM_HAS_REPORTS", message: "Mata les masih dipakai oleh laporan." },
  CLASS_HAS_REPORTS: { status: 409, code: "CLASS_HAS_REPORTS", message: "Kelas masih dipakai oleh laporan." },
  STUDENT_HAS_REPORTS: { status: 409, code: "STUDENT_HAS_REPORTS", message: "Siswa masih memiliki laporan." },
  TUTOR_HAS_REPORTS: { status: 409, code: "TUTOR_HAS_REPORTS", message: "Tutor masih memiliki laporan." },
  PHOTO_LIMIT_REACHED: { status: 409, code: "PHOTO_LIMIT_REACHED", message: "Maksimal 10 foto per laporan." },
  PASSWORD_TOO_SHORT: { status: 400, code: "PASSWORD_TOO_SHORT", message: "Password akun minimal 8 karakter." },
  INVALID_USERNAME: { status: 400, code: "INVALID_USERNAME", message: "Username harus 3-64 karakter dan hanya boleh berisi huruf kecil, angka, titik, garis bawah, atau tanda hubung." },
  USERNAME_TAKEN: { status: 409, code: "USERNAME_TAKEN", message: "Username sudah digunakan." },
  USER_CREATE_FAILED: { status: 500, code: "USER_CREATE_FAILED", message: "Akun pengguna gagal dibuat." },
  LOGIN_RATE_LIMITED: { status: 429, code: "LOGIN_RATE_LIMITED", message: "Terlalu banyak percobaan login. Silakan coba lagi nanti." },
};

function mapUnknownError(error: unknown) {
  if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
    return { status: 409, code: "DUPLICATE", message: "Data sudah ada.", details: null };
  }
  if (error instanceof Error && knownErrors[error.message]) {
    const mapped = knownErrors[error.message];
    return { ...mapped, details: null };
  }
  return null;
}

export function jsonError(error: unknown, requestId: string = crypto.randomUUID()) {
  if (error instanceof ApiError) {
    return Response.json(
      { ok: false, error: { code: error.code, message: error.message, details: error.details ?? null } },
      { status: error.status, headers: { "Cache-Control": "private, no-store", "X-Request-ID": requestId } },
    );
  }

  const mapped = mapUnknownError(error);
  if (mapped) {
    return Response.json(
      { ok: false, error: { code: mapped.code, message: mapped.message, details: mapped.details ?? null } },
      { status: mapped.status, headers: { "Cache-Control": "private, no-store", "X-Request-ID": requestId } },
    );
  }

  console.error(`[${requestId}]`, error);
  return Response.json(
    { ok: false, error: { code: "INTERNAL_ERROR", message: "Terjadi kesalahan pada server.", details: null } },
    { status: 500, headers: { "Cache-Control": "private, no-store", "X-Request-ID": requestId } },
  );
}

export async function readJson<T>(request: Request, maxBytes = 512_000): Promise<T> {
  const rawLength = request.headers.get("content-length");
  const contentLength = rawLength ? Number(rawLength) : 0;
  if (contentLength > maxBytes) {
    throw new ApiError(413, "PAYLOAD_TOO_LARGE", "Payload terlalu besar.");
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Content-Type harus application/json.");
  }

  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > maxBytes) {
    throw new ApiError(413, "PAYLOAD_TOO_LARGE", "Payload terlalu besar.");
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Body JSON tidak valid.");
  }
}

export function requireString(value: unknown, field: string, maxLength = 5000) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new ApiError(400, "INVALID_FIELD", `${field} wajib diisi.`);
  }
  const normalized = value.trim();
  if (normalized.length > maxLength) {
    throw new ApiError(400, "INVALID_FIELD", `${field} terlalu panjang.`);
  }
  return normalized;
}

export function optionalString(value: unknown, field: string, maxLength = 5000) {
  if (value === undefined || value === null || value === "") return undefined;
  return requireString(value, field, maxLength);
}

export function positiveInt(value: unknown, field: string) {
  const numeric = typeof value === "number" || typeof value === "string" ? Number(value) : NaN;
  if (!Number.isSafeInteger(numeric) || numeric <= 0) {
    throw new ApiError(400, "INVALID_FIELD", `${field} tidak valid.`);
  }
  return numeric;
}

export function boundedInt(value: unknown, field: string, min: number, max: number) {
  const numeric = typeof value === "number" || typeof value === "string" ? Number(value) : NaN;
  if (!Number.isInteger(numeric) || numeric < min || numeric > max) {
    throw new ApiError(400, "INVALID_FIELD", `${field} tidak valid.`);
  }
  return numeric;
}

export function boundedNumber(value: unknown, field: string, min: number, max: number) {
  if (value === undefined || value === null || value === "") return undefined;
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < min || numeric > max) {
    throw new ApiError(400, "INVALID_FIELD", `${field} tidak valid.`);
  }
  return numeric;
}
