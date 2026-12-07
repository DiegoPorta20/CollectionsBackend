import { z } from 'zod';
export declare const loanTermsSchema: z.ZodObject<{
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
    firstDueDate: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strip>;
export declare const createLoanSchema: z.ZodIntersection<z.ZodObject<{
    id: z.ZodOptional<z.ZodUUID>;
    clientId: z.ZodUUID;
    lateFeePerInstallment: z.ZodDefault<z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>>;
    notes: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>, z.ZodObject<{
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
    firstDueDate: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, z.core.$strip>>;
export type CreateLoanBody = z.infer<typeof createLoanSchema>;
export declare const updateLoanSchema: z.ZodObject<{
    notes: z.ZodOptional<z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>>;
    lateFeePerInstallment: z.ZodOptional<z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>>;
}, z.core.$strip>;
export declare const listLoansQuery: z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<{
        PAID: "PAID";
        OVERDUE: "OVERDUE";
        ACTIVE: "ACTIVE";
    }>>;
    clientId: z.ZodOptional<z.ZodUUID>;
    today: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const createPaymentSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodUUID>;
    amount: z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>;
    lateFee: z.ZodOptional<z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>>;
    paidAt: z.ZodString;
    note: z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
}, z.core.$strip>;
