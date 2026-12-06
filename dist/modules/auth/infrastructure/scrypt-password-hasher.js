import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { PasswordHasher } from '../domain/user.js';
const KEY_LENGTH = 64;
function derive(password, salt, options) {
    return new Promise((resolve, reject) => scrypt(password, salt, KEY_LENGTH, { ...options, maxmem: 128 * options.N * options.r * 2 }, (err, key) => err ? reject(err) : resolve(key)));
}
export class ScryptPasswordHasher extends PasswordHasher {
    logN;
    dummyHash;
    constructor(logN = 15) {
        super();
        this.logN = logN;
        this.dummyHash = this.hash('dummy-password-for-timing');
    }
    async hash(password) {
        const salt = randomBytes(16);
        const options = { N: 2 ** this.logN, r: 8, p: 1 };
        const key = await derive(password, salt, options);
        return ['scrypt', this.logN, options.r, options.p, salt.toString('base64'), key.toString('base64')].join('$');
    }
    async verify(password, hash) {
        const stored = hash ?? (await this.dummyHash);
        const [scheme, logN, r, p, salt, expected] = stored.split('$');
        if (scheme !== 'scrypt' || !salt || !expected)
            return false;
        const key = await derive(password, Buffer.from(salt, 'base64'), { N: 2 ** Number(logN), r: Number(r), p: Number(p) });
        const expectedKey = Buffer.from(expected, 'base64');
        return key.length === expectedKey.length && timingSafeEqual(key, expectedKey) && hash !== undefined;
    }
}
//# sourceMappingURL=scrypt-password-hasher.js.map