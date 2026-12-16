import { verifyPassword, hashPassword } from "../lib/server/password.ts";

process.env.PASSWORD_PEPPER ||= "littlewins-local-test-pepper";
const hash = await hashPassword("SmokePassword#123");
if (!(await verifyPassword("SmokePassword#123", hash))) throw new Error("LOCAL_AUTH_ROUNDTRIP_FAILED");
if (await verifyPassword("WrongPassword#123", hash)) throw new Error("LOCAL_AUTH_NEGATIVE_FAILED");
console.log("[littlewins] local password upgrade contract: PASS");
