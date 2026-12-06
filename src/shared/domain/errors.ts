/** Domain errors. The presentation layer maps them to HTTP status codes (see DomainExceptionFilter). */

export class NotFoundError extends Error {
  constructor(entity: string, id: string) {
    super(`${entity} ${id} no existe`);
    this.name = 'NotFoundError';
  }
}

/** A business rule was violated, e.g. a payment greater than the balance. */
export class BusinessRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BusinessRuleError';
  }
}

/** The request is well-formed but a value is wrong, e.g. the current password does not match. */
export class InvalidInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidInputError';
  }
}
