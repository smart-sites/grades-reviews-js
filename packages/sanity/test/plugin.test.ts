import { describe, expect, it } from 'vitest';
import { Schema } from '@sanity/schema';
import { groupProblems, validateSchema } from '@sanity/schema/_internal';
import type { SchemaTypeDefinition } from '@sanity/types';
import gradesReviewsDefault, {
  gradesReviews,
  gradesReviewsProps,
  gradesReviewsType,
  renderGradesReviews,
  validateWidget,
} from '../dist/index.js';

// The plugin's type must be a schema type Sanity accepts (checked by `tsc` in the build of this test).
const asSanityType: SchemaTypeDefinition = gradesReviewsType();

const studioTypes = (plugin = gradesReviews()) => [
  ...plugin.schema.types,
  {
    name: 'page',
    title: 'Page',
    type: 'document',
    fields: [
      { name: 'title', type: 'string' },
      { name: 'reviews', type: plugin.schema.types[0].name },
      { name: 'body', type: 'array', of: [{ type: 'block' }, { type: plugin.schema.types[0].name }] },
    ],
  },
];

describe('the plugin', () => {
  it('is what plugins: [...] takes', () => {
    const plugin = gradesReviews();
    expect(gradesReviewsDefault).toBe(gradesReviews);
    expect(plugin.name).toBe('sanity-plugin-grades-reviews');
    expect(plugin.schema.types.map((type) => type.name)).toEqual(['gradesReviews']);
    expect(asSanityType.name).toBe('gradesReviews');
  });

  it('takes another type name and title', () => {
    const type = gradesReviews({ name: 'reviewWidget', title: 'Reviews' }).schema.types[0];
    expect(type.name).toBe('reviewWidget');
    expect(type.title).toBe('Reviews');
  });

  it('passes Sanity schema validation, as a field, in an array and in Portable Text', () => {
    const problems = groupProblems(validateSchema(studioTypes()).getTypes()).filter((group) =>
      group.problems.some((problem) => problem.severity === 'error'),
    );
    expect(problems).toEqual([]);
  });

  it('compiles with the real Sanity schema compiler', () => {
    const schema = Schema.compile({ name: 'default', types: studioTypes() });
    const type = schema.get('gradesReviews');

    expect(type.jsonType).toBe('object');
    expect(type.fields.map((field: { name: string }) => field.name)).toEqual(['widget', 'layout', 'theme']);
    expect(schema.get('page').fields[1].type.name).toBe('gradesReviews');
  });

  it('previews the chosen widget', () => {
    const { preview } = gradesReviewsType();
    expect(preview.prepare({ widget: 'abc123' })).toEqual({ title: 'Grades.com Reviews', subtitle: 'abc123' });
    expect(preview.prepare({ widget: 'gk_pub_x', layout: 'grid' }).subtitle).toBe('grid \u00b7 gk_pub_x');
    expect(preview.prepare({}).subtitle).toBe('No widget chosen yet');
  });

  it('requires and checks the widget field', () => {
    const calls: unknown[] = [];
    const rule = {
      required() {
        calls.push('required');
        return rule;
      },
      custom(fn: unknown) {
        calls.push(fn);
        return rule;
      },
    };
    gradesReviewsType().fields[0].validation!(rule);
    expect(calls).toEqual(['required', validateWidget]);

    expect(validateWidget('abc123')).toBe(true);
    expect(validateWidget(' gk_pub_x ')).toBe(true);
    expect(validateWidget('')).toBe(true);
    expect(validateWidget('<div data-widget-id="abc">')).toMatch(/not a widget id/);
  });
});

describe('the front end helpers', () => {
  it('turns a stored value into component props', () => {
    expect(gradesReviewsProps({ _type: 'gradesReviews', widget: ' abc123 ' })).toEqual({ widget: 'abc123' });
    expect(gradesReviewsProps({ widget: 'gk_pub_x', layout: 'grid', theme: 'dark' })).toEqual({
      widget: 'gk_pub_x',
      type: 'grid',
      theme: 'dark',
    });
    expect(gradesReviewsProps(null)).toEqual({});
  });

  it('renders the widget element', () => {
    expect(renderGradesReviews({ widget: 'abc123' })).toBe(
      '<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc123"></div>',
    );
    expect(renderGradesReviews({ widget: 'gk_pub_x', layout: 'grid', theme: 'dark' })).toBe(
      '<div class="grades-widget" data-grades-widget="grid" data-key="gk_pub_x" data-theme="dark"></div>',
    );
    expect(() => renderGradesReviews({})).toThrow(/give a widget id/);
  });
});
