// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createApp, h, nextTick } from 'vue';
// The built extension, as Directus loads it (vue and the extensions SDK come from the Directus app).
import panel from '../dist/index.js';

const LOADER = 'https://app.grades.com/embed/widget.js';
const manifest = JSON.parse(readFileSync(resolve(__dirname, '../package.json'), 'utf8'));

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

async function mount(props: Record<string, unknown>) {
  const container = document.body.appendChild(document.createElement('div'));
  const app = createApp({ render: () => h(panel.component, props) });
  app.mount(container);
  await nextTick();
  return { app, container };
}

describe('the Directus extension', () => {
  it('has what the Marketplace reads from package.json', () => {
    expect(manifest.keywords).toContain('directus-extension');
    expect(manifest['directus:extension']).toMatchObject({ type: 'panel', path: 'dist/index.js', source: 'src/index.ts' });
    expect(manifest['directus:extension'].host).toBeTruthy();
    expect(manifest.files).toContain('dist');
  });

  it('is a panel with options an editor can fill in', () => {
    expect(panel.id).toBe('grades-reviews');
    expect(panel.name).toBe('Grades.com Reviews');
    expect(panel.minWidth).toBeGreaterThan(0);
    expect(panel.minHeight).toBeGreaterThan(0);
    expect(panel.options.map((option: { field: string }) => option.field)).toEqual(['widget', 'layout', 'theme']);
  });

  it('keeps vue and the SDK out of the bundle', () => {
    const source = readFileSync(resolve(__dirname, '../dist/index.js'), 'utf8');
    expect(source).toMatch(/from ['"]vue['"]/);
    expect(source).toMatch(/from ['"]@directus\/extensions-sdk['"]/);
    expect(source.length).toBeLessThan(20000);
  });
});

describe('the panel', () => {
  it('shows a saved widget and adds the loader once', async () => {
    const first = await mount({ widget: ' abc123 ', showHeader: true });
    const second = await mount({ widget: 'other' });

    expect(first.container.querySelector('.grades-reviews-panel')!.innerHTML).toBe(
      '<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc123"></div>',
    );
    expect(document.querySelectorAll(`script[src="${LOADER}"]`).length).toBe(1);
    first.app.unmount();
    second.app.unmount();
  });

  it('shows a layout and theme with a publishable key', async () => {
    const { app, container } = await mount({ widget: 'gk_pub_x', layout: 'grid', theme: 'dark' });
    expect(container.querySelector('.grades-widget')!.outerHTML).toBe(
      '<div class="grades-widget" data-grades-widget="grid" data-key="gk_pub_x" data-theme="dark"></div>',
    );
    app.unmount();
  });

  it('says what to do with no widget id, and what is wrong with a bad one', async () => {
    const empty = await mount({});
    expect(empty.container.textContent).toContain('Add a widget id from my.grades.com');
    expect(empty.container.querySelector('.grades-widget')).toBeNull();
    empty.app.unmount();

    const bad = await mount({ widget: 'a b<c' });
    expect(bad.container.textContent).toContain('has characters a widget id or key never has');
    expect(bad.container.innerHTML).not.toContain('<c');
    bad.app.unmount();
  });
});
