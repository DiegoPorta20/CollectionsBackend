import { Catch, HttpStatus, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { InvalidCredentialsError } from '../../modules/auth/application/auth.service.js';
import { BusinessRuleError, InvalidInputError, NotFoundError } from '../domain/errors.js';

/** Maps domain errors to HTTP responses with the same body shape Nest uses for HttpException. */
@Catch(NotFoundError, BusinessRuleError, InvalidInputError, InvalidCredentialsError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(error: Error, host: ArgumentsHost): void {
    const statusCode = statusFor(error);
    host.switchToHttp().getResponse<Response>().status(statusCode).json({ statusCode, message: error.message });
  }
}

function statusFor(error: Error): HttpStatus {
  if (error instanceof NotFoundError) return HttpStatus.NOT_FOUND;
  if (error instanceof InvalidCredentialsError) return HttpStatus.UNAUTHORIZED;
  if (error instanceof InvalidInputError) return HttpStatus.BAD_REQUEST;
  return HttpStatus.CONFLICT;
}
