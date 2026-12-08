import { registerAs } from '@nestjs/config';

export interface SwaggerConfig {
  enabled: boolean;
  title: string;
  description: string;
  version: string;
  path: string;
  jsonPath: string;
  yamlPath: string;
  tags: SwaggerTag[];
  bearerAuth: {
    type: 'http';
    scheme: 'bearer';
    bearerFormat: 'JWT';
    name: string;
    in: 'header';
  };
  oauth2: {
    type: 'oauth2';
    flows: {
      authorizationCode: {
        authorizationUrl: string;
        tokenUrl: string;
        scopes: Record<string, string>;
      };
    };
  };
  servers: SwaggerServer[];
  externalDocs:
    | {
        description: string;
        url: string;
      }
    | undefined;
}

export interface SwaggerTag {
  name: string;
  description: string;
  externalDocs?: {
    description: string;
    url: string;
  };
}

export interface SwaggerServer {
  url: string;
  description: string;
}

export default registerAs('swagger', (): SwaggerConfig => {
  const enabled = process.env.SWAGGER_ENABLED !== 'false';
  const baseUrl = process.env.APP_BASE_URL ?? 'http://localhost:5001';

  return {
    enabled,
    title: 'Rooxel Main API',
    description: `
Centralized Identity, Authentication, Authorization & Security Infrastructure for the Rooxel ecosystem.

## Features
- **Identity Management**: Core identity records, profiles, and lifecycle
- **Account Management**: User accounts, profiles, status, and lifecycle operations
- **Session Management**: Secure session creation, validation, and revocation
- **Authentication**: OAuth 2.1, OpenID Connect, MFA, Passkeys/WebAuthn
- **Authorization**: Permission checks and role management
- **Administration**: Privileged operations, audit logs, OAuth client management
- **Security**: Risk assessment, device management, threat detection

## Authentication
All API endpoints (except public health and discovery) require authentication via Bearer token.

## Rate Limiting
API requests are rate-limited. Default limits: 200 requests per 15-minute window.

## Versioning
API versioning is done via URI: \`/api/v{version}/{endpoint}\`
    `.trim(),
    version: process.env.APP_VERSION ?? '1.0.0',
    path: process.env.SWAGGER_PATH ?? '/api/docs',
    jsonPath: process.env.SWAGGER_JSON_PATH ?? '/api/docs-json',
    yamlPath: process.env.SWAGGER_YAML_PATH ?? '/api/docs-yaml',
    tags: [
      { name: 'Health', description: 'Health check and readiness endpoints' },
      {
        name: 'Identity',
        description: 'Identity management (CRUD, profiles, lifecycle)',
      },
      {
        name: 'Account',
        description: 'Account management (lifecycle, profiles, status)',
      },
      {
        name: 'Session',
        description: 'Session management (create, validate, revoke, list)',
      },
      {
        name: 'Authentication',
        description: 'Authentication flows (sign-in, MFA, passkeys, tokens)',
      },
      {
        name: 'Authorization',
        description: 'Permission checks and role management',
      },
      {
        name: 'Administration',
        description:
          'Admin operations (audit, OAuth clients, security policies)',
      },
      {
        name: 'Security',
        description: 'Security events, risk assessment, device management',
      },
    ],
    bearerAuth: {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'Authorization',
      in: 'header',
    },
    oauth2: {
      type: 'oauth2',
      flows: {
        authorizationCode: {
          authorizationUrl: `${baseUrl}/auth/authorize`,
          tokenUrl: `${baseUrl}/auth/token`,
          scopes: {
            openid: 'OpenID Connect scope',
            profile: 'Profile information',
            email: 'Email address',
            offline_access: 'Refresh token access',
          },
        },
      },
    },
    servers: [
      { url: baseUrl, description: 'Current environment' },
      { url: 'https://api.rooxel.com', description: 'Production' },
      { url: 'https://staging-api.rooxel.com', description: 'Staging' },
    ],
    externalDocs: {
      description: 'Rooxel Main API Documentation',
      url: 'https://docs.rooxel.com/main-api',
    },
  };
});
