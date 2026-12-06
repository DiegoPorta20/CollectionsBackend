import { Logger, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
export function configureApp(app) {
    const config = app.get((ConfigService));
    app.setGlobalPrefix('api');
    app.use(helmet());
    app.useBodyParser('json', { limit: '5mb' });
    const origins = config
        .get('CORS_ORIGINS', { infer: true })
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
    app.enableCors({ origin: origins.includes('*') ? '*' : origins });
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    app.enableShutdownHooks();
}
async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    configureApp(app);
    const port = app.get((ConfigService)).get('PORT', { infer: true });
    await app.listen(port, '0.0.0.0');
    new Logger('Bootstrap').log(`API listening on http://localhost:${port}/api`);
}
if (process.env.NODE_ENV !== 'test')
    await bootstrap();
//# sourceMappingURL=main.js.map