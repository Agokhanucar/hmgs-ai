import { hash, verify } from '@node-rs/argon2';

// Argon2id with the library defaults (OWASP-recommended family for password storage).
export const hashPassword = (password: string) => hash(password);

export const verifyPassword = (passwordHash: string, password: string) =>
  verify(passwordHash, password);
