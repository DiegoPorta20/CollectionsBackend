import { type DateOnly } from '../../../shared/domain/date-only.js';
import type { Cents } from '../../../shared/domain/money.js';
import type { Movement } from '../../finances/domain/movement.js';
import type { LoanLedger } from '../../loans/domain/loan-ledger.js';
import type { Loan } from '../../loans/domain/loan.js';
export interface ReportLoan {
    loan: Loan;
    client: {
        id: string;
        fullName: string;
        phone: string | null;
    };
    ledger: LoanLedger;
}
export interface Dashboard {
    period: {
        from: DateOnly;
        to: DateOnly;
        lent: Cents;
        collected: Cents;
        interestEarned: Cents;
        principalRecovered: Cents;
        lateFeesCollected: Cents;
        newLoans: number;
        otherIncome: Cents;
        expenses: Cents;
        net: Cents;
    };
    portfolio: {
        principalOutstanding: Cents;
        receivable: Cents;
        overdue: Cents;
        interestPending: Cents;
        activeLoans: number;
        overdueLoans: number;
        clients: number;
    };
    totals: {
        lent: Cents;
        collected: Cents;
        interestEarned: Cents;
        lateFeesCollected: Cents;
    };
    monthly: {
        month: string;
        lent: Cents;
        collected: Cents;
        interestEarned: Cents;
    }[];
}
export declare function buildDashboard(loans: ReportLoan[], range: {
    from: DateOnly;
    to: DateOnly;
}, clientsCount: number, movements?: Movement[]): Dashboard;
export interface AgendaItem {
    loanId: string;
    clientId: string;
    clientName: string;
    phone: string | null;
    installmentNumber: number;
    installmentsCount: number;
    dueDate: DateOnly;
    amountDue: Cents;
    isOverdue: boolean;
    daysOverdue: number;
}
export declare function buildAgenda(loans: ReportLoan[], today: DateOnly, until: DateOnly): AgendaItem[];
