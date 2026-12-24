import type { Block, Config, Field, Plugin } from 'payload';
import { renderWidget, widgetAttributes } from './widget.js';
import type { WidgetOptions } from './widget.js';

export { LOADER_URL, ensureLoader, renderLoader, renderWidget, widgetAttributes } from './widget.js';
export type { WidgetElement, WidgetOptions, WidgetSetting } from './widget.js';

export interface GradesReviewsBlockOptions {
  /** The block slug. Default: "gradesReviews". */
  slug?: string;
  /** The name of the generated TypeScript interface. Default: "GradesReviewsBlock". */
  interfaceName?: string;
}

export interface GradesReviewsPluginOptions extends GradesReviewsBlockOptions {
  /** Collections that get the block: collection slug -> the name of its blocks field, such as { pages: 'layout' }. */
  collections?: Record<string, string>;
  /** Globals that get the block: global slug -> the name of its blocks field. */
  globals?: Record<string, string>;
  /** Set to false to leave the config as it is (the block stays out). */
  enabled?: boolean;
}

/** What Payload stores for one block. */
export interface GradesReviewsBlockData {
  blockType?: string;
  /** A saved widget id from my.grades.com > Review Widgets, or a publishable key starting with gk_. */
  widget?: string | null;
  /** The layout for a publishable key, such as "carousel". A saved widget keeps its own layout. */
  layout?: string | null;
  /** "light" or "dark"; empty keeps the widget's own setting. */
  theme?: string | null;
}

export const LAYOUTS = [
  { label: 'Carousel', value: 'carousel' },
  { label: 'Grid', value: 'grid' },
  { label: 'List', value: 'list' },
  { label: 'Rating summary', value: 'summary' },
  { label: 'Spotlight', value: 'spotlight' },
  { label: 'Rating badge (floating)', value: 'badge' },
];

export const THEMES = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

/** Field validation: true, or what is wrong with the widget id. */
export function validateWidget(value: unknown): true | string {
  if (typeof value !== 'string' || !value.trim()) {
    return 'Add a widget id from my.grades.com > Review Widgets.';
  }

  try {
    widgetAttributes({ widget: value.trim() });
    return true;
  } catch {
    return 'This is not a widget id or a publishable key. Copy the value of data-widget-id (or data-key) from the embed code in my.grades.com > Review Widgets.';
  }
}

/** The "Grades.com Reviews" block: add it to any blocks field, or to the Lexical editor's BlocksFeature. */
export function gradesReviewsBlock(options: GradesReviewsBlockOptions = {}): Block {
  return {
    slug: options.slug || 'gradesReviews',
    interfaceName: options.interfaceName || 'GradesReviewsBlock',
    labels: { singular: 'Grades.com Reviews', plural: 'Grades.com Reviews' },
    fields: [
      {
        name: 'widget',
        label: 'Widget id or publishable key',
        type: 'text',
        required: true,
        validate: (value: unknown) => validateWidget(value),
        admin: {
          description:
            'From my.grades.com > Review Widgets: the value of data-widget-id (or data-key) in the embed code of a saved widget.',
        },
      },
      {
        type: 'row',
        fields: [
          {
            name: 'layout',
            label: 'Layout',
            type: 'select',
            options: LAYOUTS,
            admin: {
              width: '50%',
              description: 'Only with a publishable key. A saved widget keeps the layout chosen in Grades.com.',
            },
          },
          {
            name: 'theme',
            label: 'Theme',
            type: 'select',
            options: THEMES,
            admin: { width: '50%', description: 'Leave empty to keep the widget\u2019s own setting.' },
          },
        ],
      },
    ],
  };
}

/** Finds a blocks field by name, also inside rows, groups, collapsibles and tabs. */
function findBlocksField(fields: Field[], name: string): Extract<Field, { type: 'blocks' }> | undefined {
  for (const field of fields) {
    if (field.type === 'blocks' && field.name === name) return field;

    if ('fields' in field && Array.isArray(field.fields) && field.type !== 'array') {
      const found = findBlocksField(field.fields, name);
      if (found) return found;
    }

    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        const found = findBlocksField(tab.fields, name);
        if (found) return found;
      }
    }
  }

  return undefined;
}

function addBlock(kind: string, slug: string, fields: Field[], fieldName: string, block: Block): void {
  const field = findBlocksField(fields, fieldName);

  if (!field) {
    throw new Error(
      `payload-plugin-grades-reviews: the ${kind} "${slug}" has no blocks field named "${fieldName}". Check the plugin's ${kind}s option.`,
    );
  }

  if (!field.blocks.some((existing) => existing.slug === block.slug)) {
    field.blocks = [...field.blocks, block];
  }
}

/**
 * The Payload plugin: adds the "Grades.com Reviews" block to the blocks fields you name.
 *
 *   plugins: [gradesReviewsPlugin({ collections: { pages: 'layout' } })]
 */
export const gradesReviewsPlugin =
  (options: GradesReviewsPluginOptions = {}): Plugin =>
  (incomingConfig: Config): Config => {
    if (options.enabled === false) return incomingConfig;

    const block = gradesReviewsBlock(options);
    const config: Config = { ...incomingConfig };

    for (const [slug, fieldName] of Object.entries(options.collections || {})) {
      const collection = (config.collections || []).find((item) => item.slug === slug);

      if (!collection) {
        throw new Error(`payload-plugin-grades-reviews: there is no collection "${slug}". Check the plugin's collections option.`);
      }

      addBlock('collection', slug, collection.fields, fieldName, block);
    }

    for (const [slug, fieldName] of Object.entries(options.globals || {})) {
      const global = (config.globals || []).find((item) => item.slug === slug);

      if (!global) {
        throw new Error(`payload-plugin-grades-reviews: there is no global "${slug}". Check the plugin's globals option.`);
      }

      addBlock('global', slug, global.fields, fieldName, block);
    }

    return config;
  };

/** What the front end passes to a Grades.com component: `<GradesReviews {...gradesReviewsProps(block)} />`. */
export function gradesReviewsProps(block: GradesReviewsBlockData | null | undefined): WidgetOptions {
  const props: WidgetOptions = {};
  const widget = block && typeof block.widget === 'string' ? block.widget.trim() : '';

  if (widget) props.widget = widget;
  if (block && block.layout) props.type = block.layout;
  if (block && block.theme) props.theme = block.theme;

  return props;
}

/** The widget element as HTML, for a front end without a component (add the loader script once per page). */
export function renderGradesReviews(block: GradesReviewsBlockData | null | undefined): string {
  return renderWidget(gradesReviewsProps(block));
}

export default gradesReviewsPlugin;
