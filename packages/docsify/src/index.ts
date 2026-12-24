import { install } from './plugin';

declare global {
  interface Window {
    $docsify?: { plugins?: unknown[] } & Record<string, unknown>;
  }
}

// docsify reads window.$docsify.plugins when it starts: load this script before docsify.
window.$docsify = window.$docsify || {};
window.$docsify.plugins = [install, ...(window.$docsify.plugins || [])];
