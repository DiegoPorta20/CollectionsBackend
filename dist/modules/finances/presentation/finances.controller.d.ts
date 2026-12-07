import { z } from 'zod';
import { FinancesService } from '../application/finances.service.js';
declare const createMovementSchema: z.ZodObject<{
    type: z.ZodEnum<{
        INCOME: "INCOME";
        EXPENSE: "EXPENSE";
    }>;
    amount: z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>;
    date: z.ZodString;
    description: z.ZodString;
    id: z.ZodOptional<z.ZodUUID>;
}, z.core.$strip>;
declare const updateMovementSchema: z.ZodObject<{
    type: z.ZodOptional<z.ZodEnum<{
        INCOME: "INCOME";
        EXPENSE: "EXPENSE";
    }>>;
    amount: z.ZodOptional<z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>>;
    date: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const listQuery: z.ZodObject<{
    from: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const yearQuery: z.ZodObject<{
    year: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export declare class FinancesController {
    private readonly finances;
    constructor(finances: FinancesService);
    year(query: z.infer<typeof yearQuery>): Promise<{
        year: number;
        months: {
            interestEarned: number;
            otherIncome: number;
            total: number;
            expenses: number;
            net: number;
            month: string;
        }[];
        totals: {
            interestEarned: number;
            otherIncome: number;
            total: number;
            expenses: number;
            net: number;
        };
    }>;
    list(query: z.infer<typeof listQuery>): Promise<{
        id: string;
        type: "INCOME" | "EXPENSE";
        amount: number;
        date: string;
        description: string;
        createdAt: string;
        updatedAt: string;
    }[]>;
    create(body: z.infer<typeof createMovementSchema>): Promise<{
        id: string;
        type: "INCOME" | "EXPENSE";
        amount: number;
        date: string;
        description: string;
        createdAt: string;
        updatedAt: string;
    }>;
    update(id: string, body: z.infer<typeof updateMovementSchema>): Promise<{
        id: string;
        type: "INCOME" | "EXPENSE";
        amount: number;
        date: string;
        description: string;
        createdAt: string;
        updatedAt: string;
    }>;
    delete(id: string): Promise<void>;
}
export {};
