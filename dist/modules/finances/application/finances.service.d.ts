import { Clock } from '../../../shared/application/clock.js';
import type { DateOnly } from '../../../shared/domain/date-only.js';
import type { Cents } from '../../../shared/domain/money.js';
import { LoanViews } from '../../loans/application/loan-views.js';
import { type YearFinances } from '../domain/finances-report.js';
import { MovementsRepository, type Movement, type MovementType } from '../domain/movement.js';
export interface MovementInput {
    type: MovementType;
    amount: Cents;
    date: DateOnly;
    description: string;
}
export declare class FinancesService {
    private readonly movements;
    private readonly loanViews;
    private readonly clock;
    constructor(movements: MovementsRepository, loanViews: LoanViews, clock: Clock);
    year(year?: number): Promise<YearFinances>;
    list(range: {
        from?: DateOnly;
        to?: DateOnly;
    }): Promise<Movement[]>;
    create(input: MovementInput & {
        id?: string;
    }): Promise<Movement>;
    update(id: string, changes: Partial<MovementInput>): Promise<Movement>;
    delete(id: string): Promise<void>;
    private require;
}
