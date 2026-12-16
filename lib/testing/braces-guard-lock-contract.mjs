const GUARD_NAME = '@dieub/braces-depth-guard';
const GUARD_VERSION = '3.0.3-pn.3';

const isBracesConsumerPath = (location) => /(?:^|\/)node_modules\/braces$/.test(location);
const isNodeModulesPath = (location) => /(?:^|\/)node_modules\//.test(location);

/**
 * Validate npm lockfile entries for the braces override without assuming that
 * npm hoists the dependency to the project root. npm is free to keep an
 * overridden transitive package below a consumer's node_modules directory.
 */
export function inspectBracesGuardLock(lockPackages) {
  if (!lockPackages || typeof lockPackages !== 'object') {
    throw new Error('BRACES_GUARD_LOCK_PACKAGES_MISSING');
  }

  const consumerEntries = Object.entries(lockPackages).filter(([location]) =>
    isBracesConsumerPath(location),
  );

  if (!consumerEntries.length) {
    throw new Error('BRACES_GUARD_CONSUMER_LOCK_ENTRY_MISSING');
  }

  const mismatches = consumerEntries.filter(([, metadata]) =>
    metadata?.name !== GUARD_NAME || metadata?.version !== GUARD_VERSION,
  );
  if (mismatches.length) {
    const detail = mismatches.map(([location, metadata]) =>
      `${location}:${metadata?.name ?? 'unknown'}@${metadata?.version ?? 'unknown'}`,
    ).join(', ');
    throw new Error(`BRACES_GUARD_OVERRIDE_NOT_APPLIED:${detail}`);
  }

  const guardEntries = Object.entries(lockPackages).filter(([location, metadata]) =>
    isNodeModulesPath(location)
      && metadata?.name === GUARD_NAME
      && metadata?.version === GUARD_VERSION,
  );
  const guardLocations = new Set(guardEntries.map(([location]) => location));
  for (const [location] of consumerEntries) {
    if (!guardLocations.has(location)) {
      throw new Error(`BRACES_GUARD_CONSUMER_NOT_RESOLVED_TO_PINNED_GUARD:${location}`);
    }
  }

  for (const [location, metadata] of guardEntries) {
    if (!metadata.integrity || !String(metadata.resolved ?? '').startsWith('https://registry.npmjs.org/')) {
      throw new Error(`BRACES_GUARD_LOCK_INTEGRITY_OR_REGISTRY_MISSING:${location}`);
    }
  }

  return guardEntries.map(([location, metadata]) => ({
    location,
    name: metadata.name,
    version: metadata.version,
    integrity: metadata.integrity,
    resolved: metadata.resolved,
  }));
}

export const BRACES_GUARD_EXPECTED = Object.freeze({ name: GUARD_NAME, version: GUARD_VERSION });
