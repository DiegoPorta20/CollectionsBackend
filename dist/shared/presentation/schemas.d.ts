import { z } from 'zod';
export declare const dateOnly: z.ZodString;
export declare const uuid: z.ZodUUID;
export declare const idParam: z.ZodUUID;
export declare const percent: z.ZodNumber;
export declare const money: (options?: {
    min?: number;
    max?: number;
}) => z.ZodPipe<z.ZodNumber, z.ZodTransform<number, number>>;
export declare const optionalText: (max: number) => z.ZodPipe<z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodTransform<string | null, string | null | undefined>>;
export declare const todayQuery: z.ZodObject<{
    today: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
