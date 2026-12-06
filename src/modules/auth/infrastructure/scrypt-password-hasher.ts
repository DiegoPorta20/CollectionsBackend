import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import { PasswordHasher } from '../domain/user.js';

const KEY_LENGTH = 64;

function derive(password: string, salt: Buffer, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, KEY_LENGTH, { ...options, maxmem: 128 * options.N! * options.r! * 2 }, (err, key) =>
      err ? reject(err) : resolve(key),
    ),
  );
}

/** Format: scrypt$<log2 N>$<r>$<p>$<salt base64>$<hash base64> */
export class ScryptPasswordHasher extends PasswordHasher {
  private readonly dummyHash: Promise<string>;

  constructor(private readonly logN = 15) {
    super();
    this.dummyHash = this.hash('dummy-password-for-timing');
  }

  async hash(password: string): Promise<string> {
    const salt = randomBytes(16);
    const options = { N: 2 ** this.logN, r: 8, p: 1 };
    const key = await derive(password, salt, options);
    return ['scrypt', this.logN, options.r, options.p, salt.toString('base64'), key.toString('base64')].join('$');
  }

  async verify(password: string, hash: string | undefined): Promise<boolean> {
    const stored = hash ?? (await this.dummyHash);
    const [scheme, logN, r, p, salt, expected] = stored.split('$');
    if (scheme !== 'scrypt' || !salt || !expected) return false;
    const key = await derive(password, Buffer.from(salt, 'base64'), { N: 2 ** Number(logN), r: Number(r), p: Number(p) });
    const expectedKey = Buffer.from(expected, 'base64');
    return key.length === expectedKey.length && timingSafeEqual(key, expectedKey) && hash !== undefined;
  }
}
