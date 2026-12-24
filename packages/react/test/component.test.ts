// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createElement, act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRoot } from 'react-dom/client';
import GradesReviews, { GradesReviews as Named, LOADER_URL } from '../dist/index.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
});

describe('GradesReviews (React)', () => {
  it('exports the component as default and by name', () => {
    expect(Named).toBe(GradesReviews);
  });

  it('renders one empty element on the server', () => {
    expect(renderToStaticMarkup(createElement(GradesReviews, { widget: 'abc123' }))).toBe(
      '<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc123"></div>',
    );
  });

  it('passes class, style, id and settings', () => {
    const html = renderToStaticMarkup(
      createElement(GradesReviews, {
        type: 'grid',
        publishableKey: 'gk_pub_x',
        theme: 'dark',
        showRatingWord: true,
        className: 'mt-8',
        id: 'reviews',
        style: { maxWidth: 900 },
      }),
    );
    expect(html).toBe(
      '<div class="grades-widget mt-8" id="reviews" style="max-width:900px" data-grades-widget="grid" data-key="gk_pub_x" data-theme="dark" data-show-rating-word="true"></div>',
    );
  });

  it('uses a span for the pill', () => {
    expect(renderToStaticMarkup(createElement(GradesReviews, { type: 'pill', publishableKey: 'gk_pub_x' }))).toMatch(
      /^<span /,
    );
  });

  it('throws a clear error without a widget or key', () => {
    expect(() => renderToStaticMarkup(createElement(GradesReviews, {}))).toThrow(/give a widget id/);
  });

  it('adds the loader script once in the browser, and leaves the filled element alone', async () => {
    const container = document.body.appendChild(document.createElement('div'));
    const root = createRoot(container);

    await act(async () => {
      root.render(createElement('div', null, createElement(GradesReviews, { widget: 'a1' }), createElement(GradesReviews, { widget: 'b2' })));
    });

    expect(document.querySelectorAll(`script[src="${LOADER_URL}"]`).length).toBe(1);

    // The loader fills the element; a re-render with the same widget keeps the content.
    const element = container.querySelector('[data-widget-id="a1"]')!;
    element.innerHTML = '<iframe></iframe>';

    await act(async () => {
      root.render(createElement('div', null, createElement(GradesReviews, { widget: 'a1' }), createElement(GradesReviews, { widget: 'b2' })));
    });

    expect(container.querySelector('[data-widget-id="a1"]')!.innerHTML).toBe('<iframe></iframe>');
    await act(async () => root.unmount());
  });

  it('does not add the loader with loader={false}', async () => {
    const container = document.body.appendChild(document.createElement('div'));
    const root = createRoot(container);

    await act(async () => {
      root.render(createElement(GradesReviews, { widget: 'a1', loader: false }));
    });

    expect(document.querySelector('script')).toBeNull();
    expect(container.innerHTML).not.toContain('data-loader');
    await act(async () => root.unmount());
  });
});
