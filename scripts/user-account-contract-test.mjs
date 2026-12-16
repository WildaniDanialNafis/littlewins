import fs from "node:fs";

const studentRoute = fs.readFileSync("app/api/students/route.ts", "utf8");
const tutorRoute = fs.readFileSync("app/api/tutors/route.ts", "utf8");
const smoke = fs.readFileSync("scripts/smoke-backend.mjs", "utf8");

for (const [name, source, creator] of [
  ["student", studentRoute, "createStudent"],
  ["tutor", tutorRoute, "createTutor"],
]) {
  if (!source.includes(creator)) throw new Error(`${name.toUpperCase()}_CREATE_ROUTE_BROKEN`);
  if (!source.includes("password")) throw new Error(`${name.toUpperCase()}_PASSWORD_FIELD_MISSING`);
  if (!source.includes("username")) throw new Error(`${name.toUpperCase()}_USERNAME_FIELD_MISSING`);
}

const studentAnchor = smoke.indexOf("const createdStudent =");
const teacherAnchor = smoke.indexOf("const createdTeacher =");
if (studentAnchor < 0) throw new Error("SMOKE_STUDENT_CREATE_ASSERTION_MISSING");
if (teacherAnchor < 0) throw new Error("SMOKE_TEACHER_CREATE_ASSERTION_MISSING");

const studentBlock = smoke.slice(studentAnchor, teacherAnchor);
const teacherBlock = smoke.slice(teacherAnchor, smoke.indexOf("const newStudent =", teacherAnchor));

if (!studentBlock.includes("createdStudent?.id")) {
  throw new Error("SMOKE_STUDENT_RESPONSE_ASSERTION_MISSING");
}
if (studentBlock.includes("createdStudent.user.id")) {
  throw new Error("SMOKE_STUDENT_RESPONSE_SHAPE_STALE");
}
if (!teacherBlock.includes("createdTeacher?.id")) {
  throw new Error("SMOKE_TEACHER_RESPONSE_ASSERTION_MISSING");
}
if (teacherBlock.includes("createdTeacher.user.id")) {
  throw new Error("SMOKE_TEACHER_RESPONSE_SHAPE_STALE");
}

console.log("[littlewins] user-account response contract: PASS");
