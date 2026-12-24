import { install } from './plugin';

type DocsifyConfig = { plugins?: unknown[] } & Record<string, unknown>;

declare global {
  interface Window {
    $docsify?: DocsifyConfig | ((vm: unknown) => DocsifyConfig);
  }
}

const withPlugin = (config: DocsifyConfig): DocsifyConfig => {
  config.plugins = [install, ...(config.plugins || [])];
  return config;
};

// docsify reads window.$docsify when it starts. docsify 5 also takes a function that returns the config.
const current = window.$docsify;

if (typeof current === 'function') {
  window.$docsify = (vm: unknown) => withPlugin(current(vm) || {});
} else {
  window.$docsify = withPlugin(current || {});
}
