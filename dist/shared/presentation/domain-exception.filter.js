var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Catch, HttpStatus } from '@nestjs/common';
import { InvalidCredentialsError } from '../../modules/auth/application/auth.service.js';
import { BusinessRuleError, InvalidInputError, NotFoundError } from '../domain/errors.js';
let DomainExceptionFilter = class DomainExceptionFilter {
    catch(error, host) {
        const statusCode = statusFor(error);
        host.switchToHttp().getResponse().status(statusCode).json({ statusCode, message: error.message });
    }
};
DomainExceptionFilter = __decorate([
    Catch(NotFoundError, BusinessRuleError, InvalidInputError, InvalidCredentialsError)
], DomainExceptionFilter);
export { DomainExceptionFilter };
function statusFor(error) {
    if (error instanceof NotFoundError)
        return HttpStatus.NOT_FOUND;
    if (error instanceof InvalidCredentialsError)
        return HttpStatus.UNAUTHORIZED;
    if (error instanceof InvalidInputError)
        return HttpStatus.BAD_REQUEST;
    return HttpStatus.CONFLICT;
}
//# sourceMappingURL=domain-exception.filter.js.map