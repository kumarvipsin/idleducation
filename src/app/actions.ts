
/**
 * @fileoverview This file re-exports all server actions from the modular action files.
 * This barrel file allows for a single import point for all server actions in the application,
 * while keeping the action logic organized into separate, domain-specific files.
 */
export * from './actions/auth';
export * from './actions/forms';
export * from './actions/admin';
export * from './actions/data';
export * from './actions/user';
export * from './actions/content';
export * from './actions/previous-year-questions';
export * from './actions/free-courses';
export * from './actions/paid-courses';
export * from './actions/premium-courses';
export * from './actions/store-auth';
export * from './actions/store';
export * from './actions/reference-books';
export * from './actions/blog';
export * from './actions/access';
export * from './actions/enrollment';
export * from './actions/course-selection';
