import { hashPassword, verifyPassword, runKnownAnswerTest } from "./auth-crypto.mjs";
await runKnownAnswerTest();
const password = "contract-test-password-123";
const hash = await hashPassword(password, "contract-test-pepper");
if (!await verifyPassword(password, hash, "contract-test-pepper")) throw new Error("AUTH_CONTRACT_POSITIVE_FAILED");
if (await verifyPassword(`wrong-${password}`, hash, "contract-test-pepper")) throw new Error("AUTH_CONTRACT_NEGATIVE_FAILED");
console.log("[littlewins] production auth contract: PASS");
