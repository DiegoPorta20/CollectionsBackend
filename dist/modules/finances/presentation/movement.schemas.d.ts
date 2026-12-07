import { z } from 'zod';
export declare const movementFields: {
    type: z.ZodEnum<{
        INCOME: "INCOME";
        EXPENSE: "EXPENSE";
    }>;
    amount: z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>;
    date: z.ZodString;
    description: z.ZodString;
};
