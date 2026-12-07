import { z } from 'zod';
import { SyncService } from '../application/sync.service.js';
declare const syncSchema: z.ZodObject<{
    since: z.ZodNullable<z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>>;
    clients: z.ZodDefault<z.ZodArray<z.ZodObject<{
        fullName: z.ZodString;
        phone: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        documentId: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        address: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        notes: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        id: z.ZodUUID;
        createdAt: z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>;
        updatedAt: z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>;
        deletedAt: z.ZodNullable<z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>>;
    }, z.core.$strip>>>;
    loans: z.ZodDefault<z.ZodArray<z.ZodObject<{
        clientId: z.ZodUUID;
        principal: z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>;
        interestRate: z.ZodNumber;
        frequency: z.ZodEnum<{
            DAILY: "DAILY";
            WEEKLY: "WEEKLY";
            BIWEEKLY: "BIWEEKLY";
            MONTHLY: "MONTHLY";
        }>;
        installmentsCount: z.ZodNumber;
        startDate: z.ZodString;
        firstDueDate: z.ZodString;
        interestAmount: z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>;
        totalAmount: z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>;
        lateFeePerInstallment: z.ZodDefault<z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>>;
        notes: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        id: z.ZodUUID;
        createdAt: z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>;
        updatedAt: z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>;
        deletedAt: z.ZodNullable<z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>>;
    }, z.core.$strip>>>;
    payments: z.ZodDefault<z.ZodArray<z.ZodObject<{
        loanId: z.ZodUUID;
        amount: z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>;
        lateFee: z.ZodDefault<z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>>;
        paidAt: z.ZodString;
        note: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
        id: z.ZodUUID;
        createdAt: z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>;
        updatedAt: z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>;
        deletedAt: z.ZodNullable<z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>>;
    }, z.core.$strip>>>;
    movements: z.ZodDefault<z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<{
            INCOME: "INCOME";
            EXPENSE: "EXPENSE";
        }>;
        amount: z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>;
        date: z.ZodString;
        description: z.ZodString;
        id: z.ZodUUID;
        createdAt: z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>;
        updatedAt: z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>;
        deletedAt: z.ZodNullable<z.ZodPipe<z.ZodISODateTime, z.ZodTransform<Date, string>>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare class SyncController {
    private readonly syncService;
    constructor(syncService: SyncService);
    sync(body: z.infer<typeof syncSchema>): Promise<{
        serverTime: string;
        clients: {
            fullName: string;
            phone: string | null;
            documentId: string | null;
            address: string | null;
            notes: string | null;
            id: string;
            createdAt: string | null;
            updatedAt: string | null;
            deletedAt: string | null;
        }[];
        loans: {
            clientId: string;
            principal: number;
            interestRate: number;
            frequency: "DAILY" | "WEEKLY" | "BIWEEKLY" | "MONTHLY";
            installmentsCount: number;
            startDate: string;
            firstDueDate: string;
            interestAmount: number;
            totalAmount: number;
            lateFeePerInstallment: number;
            notes: string | null;
            id: string;
            createdAt: string | null;
            updatedAt: string | null;
            deletedAt: string | null;
        }[];
        payments: {
            loanId: string;
            amount: number;
            lateFee: number;
            paidAt: string;
            note: string | null;
            id: string;
            createdAt: string | null;
            updatedAt: string | null;
            deletedAt: string | null;
        }[];
        movements: {
            type: "INCOME" | "EXPENSE";
            amount: number;
            date: string;
            description: string;
            id: string;
            createdAt: string | null;
            updatedAt: string | null;
            deletedAt: string | null;
        }[];
        rejected: {
            entity: import("../application/sync.service.js").SyncEntity;
            id: string;
            reason: string;
        }[];
    }>;
}
export {};
