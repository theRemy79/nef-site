import crypto from "node:crypto";
import { pbkdf2Async } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";

/** Byte-identical verifier for existing Payload 600k SHA-256 hashes only.
 * Payload retains its own comparison, lockout, sessions and rehash-on-login.
 * All current 100k hashes and unrelated crypto calls keep the native path.
 */
export async function legacyPasswordKey(password: string, salt: string) {
  return Buffer.from(
    await pbkdf2Async(
      sha256,
      new TextEncoder().encode(password),
      new TextEncoder().encode(salt),
      { c: 600000, dkLen: 32 },
    ),
  );
}
export function passwordPBKDF2(
  native: typeof crypto.pbkdf2,
): typeof crypto.pbkdf2 {
  return function (...args: any[]) {
    const [password, salt, iterations, keyLength, digest, callback] = args;
    const legacy =
      typeof password === "string" &&
      typeof salt === "string" &&
      iterations === 600000 &&
      keyLength === 32 &&
      digest === "sha256" &&
      typeof callback === "function";
    if (!legacy) return (native as any)(...args);
    const done = (error: any, key?: Buffer) => {
      if (
        error?.name === "NotSupportedError" &&
        /iteration.*100000/i.test(error.message || "")
      ) {
        void legacyPasswordKey(password, salt).then(
          (key) => callback(null, key),
          (error) => callback(error),
        );
      } else callback(error, key);
    };
    try {
      (native as any)(password, salt, iterations, keyLength, digest, done);
    } catch (error) {
      done(error);
    }
  } as typeof crypto.pbkdf2;
}
const installed = Symbol.for("neb.payload.passwordCompat");
export function installPasswordCompatibility() {
  if ((crypto as any)[installed]) return;
  crypto.pbkdf2 = passwordPBKDF2(crypto.pbkdf2.bind(crypto));
  (crypto as any)[installed] = true;
}
