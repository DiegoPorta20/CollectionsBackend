export declare class NotFoundError extends Error {
    constructor(entity: string, id: string);
}
export declare class BusinessRuleError extends Error {
    constructor(message: string);
}
export declare class InvalidInputError extends Error {
    constructor(message: string);
}
