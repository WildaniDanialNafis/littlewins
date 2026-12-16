import { readFileSync } from "node:fs";

const pages = [
  ["students", "app/admin/students/page.tsx", ["EntityList", "pagination", "query"]],
  ["teachers", "app/admin/teachers/page.tsx", ["EntityList", "pagination", "query"]],
  ["classes", "app/admin/classes/page.tsx", ["EntityList", "pagination", "query"]],
  ["programs", "app/admin/programs/page.tsx", ["EntityList", "pagination", "query"]],
];
for (const [name, file, needles] of pages) {
  const source = readFileSync(file, "utf8");
  for (const needle of needles) {
    if (!source.includes(needle)) throw new Error(`FRONTEND_TABLE_FEATURE_MISSING:${name}:${needle}`);
  }
}
const entity = readFileSync("components/admin/entity-list.tsx", "utf8");
for (const needle of ["ChevronLeft", "ChevronRight", "pageCount", "onPageChange"]) {
  if (!entity.includes(needle)) throw new Error(`ENTITY_LIST_PAGINATION_MISSING:${needle}`);
}
console.log("[littlewins] Frontend table search/pagination audit: PASS");
