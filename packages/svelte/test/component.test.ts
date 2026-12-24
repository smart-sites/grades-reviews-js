import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import GradesReviews, { GradesReviews as Named, LOADER_URL } from '../dist/index.js';

const clean = (html: string) => html.replace(/<!--.*?-->/g, '');

describe('GradesReviews (Svelte)', () => {
  it('exports the component as default and by name', () => {
    expect(Named).toBe(GradesReviews);
    expect(LOADER_URL).toBe('https://app.grades.com/embed/widget.js');
  });

  it('renders one empty element on the server', () => {
    expect(clean(render(GradesReviews, { props: { widget: 'abc123' } }).body)).toBe(
      '<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc123"></div>',
    );
  });

  it('passes class, style, id and settings', () => {
    const { body } = render(GradesReviews, {
      props: {
        type: 'grid',
        publishableKey: 'gk_pub_x',
        theme: 'dark',
        showRatingWord: true,
        class: 'mt-8',
        id: 'reviews',
        style: 'max-width:900px',
      },
    });
    expect(clean(body)).toBe(
      '<div class="grades-widget mt-8" id="reviews" style="max-width:900px" data-grades-widget="grid" data-key="gk_pub_x" data-theme="dark" data-show-rating-word="true"></div>',
    );
  });

  it('uses a span for the pill', () => {
    expect(clean(render(GradesReviews, { props: { type: 'pill', publishableKey: 'gk_pub_x' } }).body)).toMatch(/^<span /);
  });

  it('throws a clear error without a widget or key', () => {
    expect(() => render(GradesReviews, { props: {} }).body).toThrow(/give a widget id/);
  });
});
