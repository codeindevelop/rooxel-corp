/**
 * Jest global setup — executed after the test framework is installed.
 *
 * `reflect-metadata` must be loaded before any NestJS decorator metadata is
 * evaluated, otherwise injection metadata is missing in unit tests.
 */

import 'reflect-metadata';
