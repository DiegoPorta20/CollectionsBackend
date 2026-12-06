import { PasswordHasher } from '../domain/user.js';
export declare class ScryptPasswordHasher extends PasswordHasher {
    private readonly logN;
    private readonly dummyHash;
    constructor(logN?: number);
    hash(password: string): Promise<string>;
    verify(password: string, hash: string | undefined): Promise<boolean>;
}
