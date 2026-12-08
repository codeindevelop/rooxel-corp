export const AccountRoutes = {
  BASE: '/accounts',
  CREATE: '',
  LIST: '',
  GET: '/:id',
  UPDATE: '/:id',
  SUSPEND: '/:id/suspend',
  REACTIVATE: '/:id/reactivate',
  CLOSE: '/:id/close',
  DELETE: '/:id',
} as const;

export const AccountRouteNames = {
  CREATE: 'POST /api/v1/accounts',
  LIST: 'GET /api/v1/accounts',
  GET: 'GET /api/v1/accounts/:id',
  UPDATE: 'PUT /api/v1/accounts/:id',
  SUSPEND: 'PATCH /api/v1/accounts/:id/suspend',
  REACTIVATE: 'PATCH /api/v1/accounts/:id/reactivate',
  CLOSE: 'PATCH /api/v1/accounts/:id/close',
  DELETE: 'DELETE /api/v1/accounts/:id',
} as const;
