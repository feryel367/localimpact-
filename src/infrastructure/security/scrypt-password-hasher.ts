import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { PasswordHasher } from "@/application/ports";

const deriveKey = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  length: number,
) => Promise<Buffer>;

const SALT_BYTES = 16;
const KEY_BYTES = 64;

export class ScryptPasswordHasher implements PasswordHasher {
  async hash(password: string) {
    const salt = randomBytes(SALT_BYTES);
    const key = await deriveKey(password, salt, KEY_BYTES);
    return `${salt.toString("hex")}:${key.toString("hex")}`;
  }

  async verify(password: string, hash: string) {
    const [salt, expected] = hash.split(":").map((part) => Buffer.from(part, "hex"));
    const key = await deriveKey(password, salt, KEY_BYTES);
    return timingSafeEqual(key, expected);
  }
}
