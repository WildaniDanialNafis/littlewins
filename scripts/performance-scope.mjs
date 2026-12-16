const NORMAL_CONCURRENCY_MAX = 5;

export function splitApiPerformanceRows(rows) {
  const normal = [];
  const stress = [];
  const excluded = [];

  for (const row of rows) {
    if (row?.mode === 'sequential') {
      normal.push(row);
      continue;
    }
    const match = typeof row?.mode === 'string' ? /^concurrency-(\d+)$/.exec(row.mode) : null;
    if (!match) {
      excluded.push(row);
      continue;
    }
    const level = Number(match[1]);
    if (!Number.isSafeInteger(level) || level < 1) {
      excluded.push(row);
    } else if (level <= NORMAL_CONCURRENCY_MAX) {
      normal.push(row);
    } else {
      stress.push(row);
    }
  }

  return { normal, stress, excluded };
}

export function splitMixedLoadRows(rows) {
  const normal = [];
  const stress = [];
  const excluded = [];

  for (const row of rows) {
    const level = Number(row?.level);
    if (!Number.isSafeInteger(level) || level < 1) {
      excluded.push(row);
    } else if (level <= NORMAL_CONCURRENCY_MAX) {
      normal.push(row);
    } else {
      stress.push(row);
    }
  }

  return { normal, stress, excluded };
}
