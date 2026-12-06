export class NotFoundError extends Error {
    constructor(entity, id) {
        super(`${entity} ${id} no existe`);
        this.name = 'NotFoundError';
    }
}
export class BusinessRuleError extends Error {
    constructor(message) {
        super(message);
        this.name = 'BusinessRuleError';
    }
}
export class InvalidInputError extends Error {
    constructor(message) {
        super(message);
        this.name = 'InvalidInputError';
    }
}
//# sourceMappingURL=errors.js.map