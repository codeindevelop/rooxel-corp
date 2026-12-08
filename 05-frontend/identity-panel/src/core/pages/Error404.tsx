'use client';

import { ErrorPage } from './ErrorPage';

export function Error404() {
  return <ErrorPage statusCode={404} />;
}