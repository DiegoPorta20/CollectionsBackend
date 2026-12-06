import { z } from 'zod';
import { ReportsService } from '../application/reports.service.js';
declare const rangeQuery: z.ZodObject<{
    from: z.ZodOptional<z.ZodString>;
    to: z.ZodOptional<z.ZodString>;
    today: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
declare const agendaQuery: z.ZodObject<{
    today: z.ZodOptional<z.ZodString>;
    until: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare class ReportsController {
    private readonly reports;
    constructor(reports: ReportsService);
    dashboard(query: z.infer<typeof rangeQuery>): Promise<{
        period: {
            [k: string]: unknown;
        };
        portfolio: {
            [k: string]: unknown;
        };
        totals: {
            [k: string]: unknown;
        };
        monthly: {
            [k: string]: unknown;
        }[];
    }>;
    agenda(query: z.infer<typeof agendaQuery>): Promise<{
        amountDue: number;
        loanId: string;
        clientId: string;
        clientName: string;
        phone: string | null;
        installmentNumber: number;
        installmentsCount: number;
        dueDate: import("../../../shared/domain/date-only.js").DateOnly;
        isOverdue: boolean;
        daysOverdue: number;
    }[]>;
    payments(query: z.infer<typeof rangeQuery>): Promise<{
        clientId: string;
        clientName: string;
        id: string;
        loanId: string;
        amount: number;
        lateFee: number;
        paidAt: string;
        note: string | null;
        interestPart: number;
        principalPart: number;
        createdAt: string;
        updatedAt: string;
    }[]>;
}
export {};
