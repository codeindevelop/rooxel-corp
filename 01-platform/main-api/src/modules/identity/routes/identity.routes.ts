export const IdentityRoutes = {
  BASE: '/identity',
  CREATE: '',
  LIST: '',
  GET: '/:id',
  UPDATE: '/:id',
  DELETE: '/:id',
} as const;

export const IdentityRouteNames = {
  CREATE: 'POST /api/v1/identity',
  LIST: 'GET /api/v1/identity',
  GET: 'GET /api/v1/identity/:id',
  UPDATE: 'PUT /api/v1/identity/:id',
  DELETE: 'DELETE /api/v1/identity/:id',
} as const;
