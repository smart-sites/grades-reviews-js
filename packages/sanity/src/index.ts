import { renderWidget, widgetAttributes } from './widget.js';
import type { WidgetOptions } from './widget.js';

export { LOADER_URL, ensureLoader, renderLoader, renderWidget, widgetAttributes } from './widget.js';
export type { WidgetElement, WidgetOptions, WidgetSetting } from './widget.js';

export interface GradesReviewsPluginOptions {
  /** The name of the schema type. Default: "gradesReviews". */
  name?: string;
  /** The title editors see. Default: "Grades.com Reviews". */
  title?: string;
}

/** What the Studio stores for one widget. */
export interface GradesReviewsValue {
  _type?: string;
  _key?: string;
  /** A saved widget id from my.grades.com > Review Widgets, or a publishable key starting with gk_. */
  widget?: string;
  /** The layout for a publishable key, such as "carousel". A saved widget keeps its own layout. */
  layout?: string;
  /** "light" or "dark"; empty keeps the widget's own setting. */
  theme?: string;
}

export const LAYOUTS = [
  { title: 'Carousel', value: 'carousel' },
  { title: 'Grid', value: 'grid' },
  { title: 'List', value: 'list' },
  { title: 'Rating summary', value: 'summary' },
  { title: 'Spotlight', value: 'spotlight' },
  { title: 'Rating badge (floating)', value: 'badge' },
] as const;

export const THEMES = [
  { title: 'Light', value: 'light' },
  { title: 'Dark', value: 'dark' },
] as const;

/** What the front end passes to a Grades.com component: `<GradesReviews {...gradesReviewsProps(value)} />`. */
export function gradesReviewsProps(value: GradesReviewsValue | null | undefined): WidgetOptions {
  const props: WidgetOptions = {};
  const widget = value && typeof value.widget === 'string' ? value.widget.trim() : '';

  if (widget) props.widget = widget;
  if (value && value.layout) props.type = value.layout;
  if (value && value.theme) props.theme = value.theme;

  return props;
}

/** The widget element as HTML, for a front end without a component (add the loader script once per page). */
export function renderGradesReviews(value: GradesReviewsValue | null | undefined): string {
  return renderWidget(gradesReviewsProps(value));
}

/** Field validation: true, or what is wrong with the widget id. */
export function validateWidget(value: unknown): true | string {
  if (typeof value !== 'string' || !value.trim()) return true; // "required" reports an empty field.

  try {
    widgetAttributes({ widget: value.trim() });
    return true;
  } catch {
    return 'This is not a widget id or a publishable key. Copy the value of data-widget-id (or data-key) from the embed code in my.grades.com > Review Widgets.';
  }
}

interface RuleLike {
  required(): RuleLike;
  custom(fn: (value: unknown) => true | string): RuleLike;
}

/** The `gradesReviews` object type: use it as a field, in a page builder array or in Portable Text. */
export function gradesReviewsType(options: GradesReviewsPluginOptions = {}) {
  const title = options.title || 'Grades.com Reviews';

  return {
    name: options.name || 'gradesReviews',
    title,
    type: 'object' as const,
    fields: [
      {
        name: 'widget',
        title: 'Widget id or publishable key',
        type: 'string' as const,
        description:
          'From my.grades.com > Review Widgets: the value of data-widget-id (or data-key) in the embed code of a saved widget.',
        validation: (rule: RuleLike) => rule.required().custom(validateWidget),
      },
      {
        name: 'layout',
        title: 'Layout',
        type: 'string' as const,
        description: 'Only with a publishable key. A saved widget keeps the layout chosen in Grades.com.',
        options: { list: LAYOUTS.map((layout) => ({ ...layout })) },
      },
      {
        name: 'theme',
        title: 'Theme',
        type: 'string' as const,
        description: 'Leave empty to keep the widget\u2019s own setting.',
        options: { list: THEMES.map((theme) => ({ ...theme })), layout: 'radio' as const },
      },
    ],
    preview: {
      select: { widget: 'widget', layout: 'layout' },
      prepare(selection: Record<string, unknown>) {
        const widget = typeof selection.widget === 'string' ? selection.widget : '';
        const layout = typeof selection.layout === 'string' ? selection.layout : '';

        return {
          title,
          subtitle: widget ? [layout, widget].filter(Boolean).join(' \u00b7 ') : 'No widget chosen yet',
        };
      },
    },
  };
}

/**
 * The Sanity plugin: adds the `gradesReviews` schema type to the Studio.
 *
 *   // sanity.config.ts
 *   import { gradesReviews } from 'sanity-plugin-grades-reviews'
 *   export default defineConfig({ plugins: [gradesReviews()] })
 */
export function gradesReviews(options: GradesReviewsPluginOptions = {}) {
  return {
    name: 'sanity-plugin-grades-reviews',
    schema: { types: [gradesReviewsType(options)] },
  };
}

export default gradesReviews;
