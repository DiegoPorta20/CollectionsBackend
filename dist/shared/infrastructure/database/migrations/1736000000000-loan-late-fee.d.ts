import type { MigrationInterface, QueryRunner } from 'typeorm';
export declare class LoanLateFee1736000000000 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
