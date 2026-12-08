import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { LoggerService } from './logger/logger.service.js';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    {
      instrument: ObserveInstrument,
      logger: ['log', 'error', 'warn', 'debug', 'verbose'],
    },
  );

  const configService = app.get(ConfigService);
  const logger = await app.resolve(LoggerService);
  app.useLogger(logger);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // API versioning
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
    prefix: 'v',
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // Get structured app configuration
  const appConfig = configService.get('app')!;

  // CORS
  app.enableCors({
    origin: appConfig.corsOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  // Swagger/OpenAPI Documentation
  const swaggerConfig = configService.get('swagger')!;
  if (swaggerConfig.enabled) {
    const documentBuilder = new DocumentBuilder()
      .setTitle(swaggerConfig.title)
      .setDescription(swaggerConfig.description)
      .setVersion(swaggerConfig.version)
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'Authorization',
          in: 'header',
        },
        'bearer',
      )
      .addOAuth2({
        type: 'oauth2',
        flows: {
          authorizationCode: {
            authorizationUrl:
              swaggerConfig.oauth2.flows.authorizationCode.authorizationUrl,
            tokenUrl: swaggerConfig.oauth2.flows.authorizationCode.tokenUrl,
            scopes: swaggerConfig.oauth2.flows.authorizationCode.scopes,
          },
          clientCredentials: {
            tokenUrl: swaggerConfig.oauth2.flows.authorizationCode.tokenUrl,
            scopes: swaggerConfig.oauth2.flows.authorizationCode.scopes,
          },
        },
      });
    for (const server of swaggerConfig.servers) {
      documentBuilder.addServer(server.url, server.description);
    }

    if (swaggerConfig.externalDocs) {
      documentBuilder.setExternalDoc(
        swaggerConfig.externalDocs.description,
        swaggerConfig.externalDocs.url,
      );
    }

    for (const tag of swaggerConfig.tags) {
      documentBuilder.addTag(tag.name, tag.description);
    }

    const document = SwaggerModule.createDocument(app, documentBuilder.build());
    SwaggerModule.setup(swaggerConfig.path, app, document, {
      jsonDocumentUrl: swaggerConfig.jsonPath,
      yamlDocumentUrl: swaggerConfig.yamlPath,
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
        showExtensions: true,
        showCommonExtensions: true,
      },
    });

    logger.log(`Swagger UI available at ${appConfig.urls.docs}`);
    logger.log(
      `OpenAPI JSON available at ${appConfig.urls.api}${swaggerConfig.jsonPath}`,
    );
  }

  const port = appConfig.port;
  const host = appConfig.host;

  await app.listen(port, host);

  const envName = (process.env.NODE_ENV ?? 'development').toUpperCase();
  const banner = `
  \x1b[36m┌──────────────────────────────────────────────────────┐\x1b[0m
  \x1b[36m│\x1b[0m                                                      \x1b[36m│\x1b[0m
  \x1b[36m│\x1b[0m              \x1b[1mROOXEL MAIN API\x1b[0m                         \x1b[36m│\x1b[0m
  \x1b[36m│\x1b[0m              Redefining Digital Excellence.          \x1b[36m│\x1b[0m
  \x1b[36m│\x1b[0m                                                      \x1b[36m│\x1b[0m
  \x1b[36m│\x1b[0m              Environment : ${envName.padEnd(20, ' ')}\x1b[36m│\x1b[0m
  \x1b[36m│\x1b[0m              Runtime     : Node.js                  \x1b[36m│\x1b[0m
  \x1b[36m│\x1b[0m              Framework   : NestJS                   \x1b[36m│\x1b[0m
  \x1b[36m│\x1b[0m              Port        : ${String(port).padEnd(20, ' ')}\x1b[36m│\x1b[0m
  \x1b[36m│\x1b[0m                                                      \x1b[36m│\x1b[0m
  \x1b[36m└──────────────────────────────────────────────────────┘\x1b[0m

  \x1b[32m✔\x1b[0m Application successfully started.
  \x1b[32m✔\x1b[0m HTTP server listening on http://${host}:${port}
  \x1b[32m✔\x1b[0m API Documentation available at ${appConfig.urls.docs}
`;
  console.log(banner);
}

bootstrap();
