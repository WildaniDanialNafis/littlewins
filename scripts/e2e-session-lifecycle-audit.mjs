import fs from "node:fs";

const source = fs.readFileSync(new URL("./backend-e2e-test.mjs", import.meta.url), "utf8");
const lines = source.split(/\r?\n/);
for (let i = 0; i < lines.length; i += 1) {
  const line = lines[i];
  if (line.includes("e2eStudent.cookie") || line.includes("e2eTeacher.cookie")) {
    if (!line.includes("staleStudentResponse") && !line.includes("staleTeacherResponse")) {
      throw new Error(`STALE_E2E_COOKIE_USAGE:${i + 1}:${line.trim()}`);
    }
  }
}
console.log("[littlewins] E2E session lifecycle audit: PASS");
