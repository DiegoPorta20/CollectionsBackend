import { type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
export declare class DomainExceptionFilter implements ExceptionFilter {
    catch(error: Error, host: ArgumentsHost): void;
}
