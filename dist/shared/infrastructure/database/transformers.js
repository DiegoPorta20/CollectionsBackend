import { centsToDecimalString, decimalStringToCents } from '../../domain/money.js';
export const centsTransformer = {
    to: (value) => (value == null ? value : centsToDecimalString(value)),
    from: (value) => (value == null ? value : decimalStringToCents(value)),
};
export const decimalNumberTransformer = {
    to: (value) => value,
    from: (value) => (value == null ? value : Number(value)),
};
//# sourceMappingURL=transformers.js.map