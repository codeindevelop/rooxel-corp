'use client';

import { ErrorPage } from './ErrorPage';

export function Error500() {
  return <ErrorPage statusCode={500} />;
}