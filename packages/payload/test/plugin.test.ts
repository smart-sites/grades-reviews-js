import { describe, expect, it } from 'vitest';
import type { Block, Config, Field } from 'payload';
import gradesReviewsPluginDefault, {
  gradesReviewsBlock,
  gradesReviewsPlugin,
  gradesReviewsProps,
  renderGradesReviews,
  validateWidget,
} from '../dist/index.js';

const hero: Block = { slug: 'hero', fields: [{ name: 'heading', type: 'text' }] };

const baseConfig = (): Config =>
  ({
    secret: 'test',
    db: undefined as never,
    collections: [
      { slug: 'pages', fields: [{ name: 'title', type: 'text' }, { name: 'layout', type: 'blocks', blocks: [hero] }] },
      {
        slug: 'posts',
        fields: [
          {
            type: 'tabs',
            tabs: [
              { label: 'Content', fields: [{ type: 'row', fields: [{ name: 'sections', type: 'blocks', blocks: [] }] }] },
            ],
          },
        ],
      },
      { slug: 'users', fields: [] },
    ],
    globals: [{ slug: 'footer', fields: [{ name: 'blocks', type: 'blocks', blocks: [] }] }],
  }) as Config;

const blocksOf = (fields: Field[], name: string): string[] => {
  const field = fields.find((item) => 'name' in item && item.name === name) as Extract<Field, { type: 'blocks' }>;
  return field.blocks.map((block) => block.slug);
};

describe('the block', () => {
  it('is a Payload block with a required widget field and optional layout and theme', () => {
    const block = gradesReviewsBlock();
    expect(block.slug).toBe('gradesReviews');
    expect(block.interfaceName).toBe('GradesReviewsBlock');
    expect(block.labels).toEqual({ singular: 'Grades.com Reviews', plural: 'Grades.com Reviews' });

    const [widget, row] = block.fields as [Extract<Field, { type: 'text' }>, Extract<Field, { type: 'row' }>];
    expect(widget).toMatchObject({ name: 'widget', type: 'text', required: true });
    expect(row.fields.map((field) => ('name' in field ? field.name : ''))).toEqual(['layout', 'theme']);
  });

  it('takes another slug and interface name', () => {
    expect(gradesReviewsBlock({ slug: 'reviews', interfaceName: 'ReviewsBlock' })).toMatchObject({
      slug: 'reviews',
      interfaceName: 'ReviewsBlock',
    });
  });

  it('checks the widget id', () => {
    expect(validateWidget('abc123')).toBe(true);
    expect(validateWidget(' gk_pub_x ')).toBe(true);
    expect(validateWidget('')).toMatch(/Add a widget id/);
    expect(validateWidget(null)).toMatch(/Add a widget id/);
    expect(validateWidget('<div data-widget-id="abc">')).toMatch(/not a widget id/);

    const widget = gradesReviewsBlock().fields[0] as { validate: (value: unknown) => true | string };
    expect(widget.validate('a b')).toMatch(/not a widget id/);
  });
});

describe('the plugin', () => {
  it('adds the block to the named blocks fields, also inside tabs and rows, and to globals', () => {
    expect(gradesReviewsPluginDefault).toBe(gradesReviewsPlugin);

    const config = gradesReviewsPlugin({
      collections: { pages: 'layout', posts: 'sections' },
      globals: { footer: 'blocks' },
    })(baseConfig()) as Config;

    expect(blocksOf(config.collections![0].fields, 'layout')).toEqual(['hero', 'gradesReviews']);

    const tabs = config.collections![1].fields[0] as Extract<Field, { type: 'tabs' }>;
    const row = tabs.tabs[0].fields[0] as Extract<Field, { type: 'row' }>;
    expect(blocksOf(row.fields, 'sections')).toEqual(['gradesReviews']);
    expect(blocksOf(config.globals![0].fields, 'blocks')).toEqual(['gradesReviews']);
    expect(config.collections![2].fields).toEqual([]);
  });

  it('does not add the block twice', () => {
    const plugin = gradesReviewsPlugin({ collections: { pages: 'layout' } });
    const config = plugin(plugin(baseConfig()) as Config) as Config;
    expect(blocksOf(config.collections![0].fields, 'layout')).toEqual(['hero', 'gradesReviews']);
  });

  it('leaves the config alone when disabled or with no targets', () => {
    const config = baseConfig();
    expect(gradesReviewsPlugin({ enabled: false, collections: { pages: 'layout' } })(config)).toBe(config);
    expect(blocksOf((gradesReviewsPlugin()(baseConfig()) as Config).collections![0].fields, 'layout')).toEqual(['hero']);
  });

  it('names what is wrong in the options', () => {
    expect(() => gradesReviewsPlugin({ collections: { nope: 'layout' } })(baseConfig())).toThrow(/no collection "nope"/);
    expect(() => gradesReviewsPlugin({ collections: { pages: 'nope' } })(baseConfig())).toThrow(
      /collection "pages" has no blocks field named "nope"/,
    );
    expect(() => gradesReviewsPlugin({ globals: { nope: 'blocks' } })(baseConfig())).toThrow(/no global "nope"/);
  });
});

describe('the front end helpers', () => {
  it('turns a stored block into component props', () => {
    expect(gradesReviewsProps({ blockType: 'gradesReviews', widget: ' abc123 ', layout: null, theme: null })).toEqual({
      widget: 'abc123',
    });
    expect(gradesReviewsProps({ widget: 'gk_pub_x', layout: 'grid', theme: 'dark' })).toEqual({
      widget: 'gk_pub_x',
      type: 'grid',
      theme: 'dark',
    });
    expect(gradesReviewsProps(undefined)).toEqual({});
  });

  it('renders the widget element', () => {
    expect(renderGradesReviews({ widget: 'abc123' })).toBe(
      '<div class="grades-widget" data-grades-widget="saved" data-widget-id="abc123"></div>',
    );
    expect(() => renderGradesReviews({})).toThrow(/give a widget id/);
  });
});
