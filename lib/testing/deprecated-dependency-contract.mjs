const TRACKED_DEPRECATED = Object.freeze([
  { name: 'node-domexception', version: '1.0.0', label: 'node-domexception@1.0.0' },
  { name: 'glob', version: '9.3.5', label: 'glob@9.3.5' },
]);

function packageNameFromLocation(location, metadata) {
  if (metadata?.name) return metadata.name;
  const suffix = String(location).split('node_modules/').pop();
  if (!suffix || suffix === location) return '';
  if (suffix.startsWith('@')) return suffix.split('/').slice(0, 2).join('/');
  return suffix;
}

export function findTrackedDeprecatedDependencies(lockPackages = {}) {
  const found = [];
  for (const [location, metadata] of Object.entries(lockPackages)) {
    if (!location || !String(location).includes('node_modules/')) continue;
    const name = packageNameFromLocation(location, metadata);
    for (const tracked of TRACKED_DEPRECATED) {
      if (name === tracked.name && metadata?.version === tracked.version) {
        found.push({ ...tracked, location, actualVersion: metadata.version });
      }
    }
  }
  return found;
}

export function assertTrackedDeprecatedDependenciesAbsent(lockPackages, source = 'package-lock.json') {
  const found = findTrackedDeprecatedDependencies(lockPackages);
  if (found.length) {
    const detail = found.map((entry) => `${entry.label} at ${entry.location}`).join('; ');
    throw new Error(`TRACKED_DEPRECATED_DEPENDENCIES_PRESENT:${source}:${detail}`);
  }
  return true;
}

export const TRACKED_DEPRECATED_DEPENDENCY_LABELS = Object.freeze(
  TRACKED_DEPRECATED.map(({ label }) => label),
);
