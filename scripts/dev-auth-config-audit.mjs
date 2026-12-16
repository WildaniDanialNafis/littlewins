import { DEV_DEMO_USERS, DEV_DEMO_USERS_BY_ROLE, DEV_PASSWORD, DEV_DEMO_ROLES } from './dev-auth-config.mjs';
const roles = new Set(Object.values(DEV_DEMO_USERS));
if (DEV_PASSWORD !== 'password') throw new Error('DEV_AUTH_PASSWORD_CONTRACT_CHANGED');
if (roles.size !== DEV_DEMO_ROLES.length || DEV_DEMO_ROLES.length !== 3) throw new Error('DEV_AUTH_ROLE_SET_INVALID');
for (const [role, username] of Object.entries(DEV_DEMO_USERS_BY_ROLE)) {
  if (DEV_DEMO_USERS[username] !== role) throw new Error(`DEV_AUTH_MAPPING_INVALID:${role}:${username}`);
}
for (const role of ['admin','teacher','student']) {
  if (!DEV_DEMO_USERS_BY_ROLE[role]) throw new Error(`DEV_AUTH_ROLE_MISSING:${role}`);
}
console.log('[DEV-AUTH] PASS — canonical dev credential/role mapping is internally consistent.');
