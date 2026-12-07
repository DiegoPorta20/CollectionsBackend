import { z } from 'zod';
import { todayQuery } from '../../../shared/presentation/schemas.js';
import { ClientsService } from '../application/clients.service.js';
declare const createClientSchema: z.ZodObject<{
    fullName: z.ZodString;
    phone: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    documentId: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    address: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    notes: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
    id: z.ZodOptional<z.ZodUUID>;
}, z.core.$strip>;
declare const updateClientSchema: z.ZodObject<{
    fullName: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>>;
    documentId: z.ZodOptional<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>>;
    address: z.ZodOptional<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>>;
    notes: z.ZodOptional<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>>;
}, z.core.$strip>;
declare const listQuery: z.ZodObject<{
    search: z.ZodOptional<z.ZodString>;
    today: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare class ClientsController {
    private readonly clients;
    constructor(clients: ClientsService);
    list(query: z.infer<typeof listQuery>): Promise<{
        activeLoans: number;
        balance: number;
        overdueAmount: number;
        id: string;
        fullName: string;
        phone: string | null;
        documentId: string | null;
        address: string | null;
        notes: string | null;
        createdAt: string;
        updatedAt: string;
    }[]>;
    get(id: string, query: z.infer<typeof todayQuery>): Promise<{
        loans: {
            id: string;
            clientId: string;
            clientName: string;
            principal: number;
            interestRate: number;
            frequency: "DAILY" | "WEEKLY" | "BIWEEKLY" | "MONTHLY";
            installmentsCount: number;
            startDate: string;
            firstDueDate: string;
            interestAmount: number;
            totalAmount: number;
            installmentAmount: number;
            lateFeePerInstallment: number;
            notes: string | null;
            paidAmount: number;
            balance: number;
            principalPaid: number;
            interestPaid: number;
            lateFeesCollected: number;
            overdueAmount: number;
            overdueInstallments: number;
            daysOverdue: number;
            nextDueDate: string | null;
            nextDueAmount: number | null;
            status: import("../../loans/domain/loan.js").LoanStatus;
            createdAt: string;
            updatedAt: string;
        }[];
        id: string;
        fullName: string;
        phone: string | null;
        documentId: string | null;
        address: string | null;
        notes: string | null;
        createdAt: string;
        updatedAt: string;
    }>;
    create(body: z.infer<typeof createClientSchema>): Promise<{
        id: string;
        fullName: string;
        phone: string | null;
        documentId: string | null;
        address: string | null;
        notes: string | null;
        createdAt: string;
        updatedAt: string;
    }>;
    update(id: string, body: z.infer<typeof updateClientSchema>): Promise<{
        id: string;
        fullName: string;
        phone: string | null;
        documentId: string | null;
        address: string | null;
        notes: string | null;
        createdAt: string;
        updatedAt: string;
    }>;
    delete(id: string): Promise<void>;
}
export {};
