// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createApp, createSSRApp, h, nextTick } from 'vue';
import { renderToString } from '@vue/server-renderer';
import GradesReviews, { GradesReviewsPlugin, LOADER_URL } from '../dist/index.js';

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

const ssr = (props: Record<string, unknown>) => renderToString(createSSRApp({ render: () => h(GradesReviews, props) }));

describe('GradesReviews (Vue)', () => {
  it('renders one empty element on the server', async () => {
    expect(await ssr({ widget: 'abc123' })).toBe(
      '<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc123"></div>',
    );
  });

  it('passes class, id and kebab-case settings; a bare attribute means true', async () => {
    const html = await ssr({
      type: 'grid',
      'publishable-key': 'gk_pub_x',
      theme: 'dark',
      'show-rating-word': '',
      class: 'mt-8',
      id: 'reviews',
    });
    expect(html).toBe(
      '<div class="grades-widget mt-8" id="reviews" data-grades-widget="grid" data-key="gk_pub_x" data-theme="dark" data-show-rating-word="true"></div>',
    );
  });

  it('uses a span for the pill', async () => {
    expect(await ssr({ type: 'pill', publishableKey: 'gk_pub_x' })).toMatch(/^<span /);
  });

  it('throws a clear error without a widget or key', async () => {
    await expect(ssr({})).rejects.toThrow(/give a widget id/);
  });

  it('registers globally and adds the loader script once in the browser', async () => {
    const container = document.body.appendChild(document.createElement('div'));
    const app = createApp({ render: () => [h(GradesReviews, { widget: 'a1' }), h(GradesReviews, { widget: 'b2' })] });
    app.use(GradesReviewsPlugin);
    app.mount(container);
    await nextTick();

    expect(app.component('GradesReviews')).toBe(GradesReviews);
    expect(container.querySelectorAll('.grades-widget').length).toBe(2);
    expect(document.querySelectorAll(`script[src="${LOADER_URL}"]`).length).toBe(1);
    app.unmount();
  });

  it('does not add the loader with :loader="false"', async () => {
    const container = document.body.appendChild(document.createElement('div'));
    const app = createApp({ render: () => h(GradesReviews, { widget: 'a1', loader: false }) });
    app.mount(container);
    await nextTick();

    expect(document.querySelector('script')).toBeNull();
    expect(container.innerHTML).not.toContain('loader');
    app.unmount();
  });
});
