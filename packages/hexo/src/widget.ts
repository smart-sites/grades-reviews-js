// Copied from core/widget.ts by scripts/sync-core.mjs. Edit the original, then run `npm run sync`.
/**
 * Builds the Grades.com widget element. Plain TypeScript with no dependencies, shared by every package in this
 * repository (scripts/sync-core.mjs copies it into each package) and tested on its own. Same embed contract as the
 * Grades.com embed code: one empty element with data- attributes and the loader script
 * https://app.grades.com/embed/widget.js, which fills every element it finds (also ones added later, after
 * client-side navigation).
 */

export const LOADER_URL = 'https://app.grades.com/embed/widget.js';

const NAME = /^[a-z][a-z0-9-]{0,40}$/;
const TYPE = /^[a-z]{1,30}$/;
const REF = /^[A-Za-z0-9_-]{1,120}$/;

export type WidgetSetting = string | number | boolean;

export interface WidgetOptions {
  /** A saved widget id from my.grades.com > Review Widgets, or a publishable key starting with gk_. */
  widget?: string;
  /** A publishable website key, for a widget described by its type and settings. */
  publishableKey?: string;
  /** The same as publishableKey (where the framework allows an option named key). */
  key?: string;
  /** The layout, such as "carousel", "grid", "list", "badge" or "pill". */
  type?: string;
  /** More widget settings, written as data attributes. */
  options?: Record<string, WidgetSetting | null | undefined>;
  /** Any other option is a widget setting too, so theme: "dark" works. */
  [setting: string]: unknown;
}

export interface WidgetElement {
  tag: 'div' | 'span';
  /** data- attributes, in order. */
  attributes: [name: string, value: string][];
}

export function escapeHtml(value: unknown): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** camelCase or snake_case option name to a data attribute name: showRatingWord -> show-rating-word. */
function attributeName(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/_/g, '-')
    .toLowerCase();
}

/**
 * The widget element as a tag name and its data- attributes. Throws on a widget with no id or key, or with
 * characters an id, key or type never has.
 */
export function widgetAttributes(input: WidgetOptions = {}): WidgetElement {
  const { widget: widgetInput, key: keyInput, publishableKey, type, options, ...rest } = input;
  const extra: Record<string, unknown> = { ...rest, ...(options && typeof options === 'object' ? options : {}) };

  let widget = widgetInput ? String(widgetInput) : undefined;
  let key = keyInput || publishableKey ? String(keyInput || publishableKey) : undefined;

  // A value starting with gk_ is a publishable key rather than a saved widget id.
  if (widget && /^gk_/.test(widget) && !key) {
    key = widget;
    widget = undefined;
  }

  if (!widget && !key) {
    throw new Error(
      'Grades.com reviews: give a widget id (widget: "...") or a publishable key (publishableKey: "gk_pub_...").',
    );
  }

  const layout = type ? String(type) : widget ? 'saved' : 'carousel';

  if (!TYPE.test(layout)) {
    throw new Error(`Grades.com reviews: "${layout}" is not a widget type such as "carousel".`);
  }

  for (const [name, value] of Object.entries({ widget, key })) {
    if (value !== undefined && !REF.test(value)) {
      throw new Error(`Grades.com reviews: the ${name} "${value}" has characters a widget id or key never has.`);
    }
  }

  const attributes: [string, string][] = [['grades-widget', layout]];

  if (key) attributes.push(['key', key]);
  if (widget) attributes.push(['widget-id', widget]);

  for (const [rawName, value] of Object.entries(extra)) {
    if (value === undefined || value === null || value === false) continue;
    if (typeof value === 'object' || typeof value === 'function') continue;

    const name = attributeName(rawName);
    const text = value === true ? 'true' : String(value);

    if (!NAME.test(name) || text.length > 500) continue;
    if (attributes.some(([existing]) => existing === name)) continue;

    attributes.push([name, text]);
  }

  return {
    // The rating pill sits inside a line of text.
    tag: layout === 'pill' ? 'span' : 'div',
    attributes: attributes.map(([name, value]) => [`data-${name}`, value]),
  };
}

/** The widget element as HTML: a single empty element. Throws on an invalid widget. */
export function renderWidget(options?: WidgetOptions): string {
  const { tag, attributes } = widgetAttributes(options);
  const data = attributes.map(([name, value]) => ` ${name}="${escapeHtml(value)}"`).join('');

  return `<${tag} class="grades-widget"${data}></${tag}>`;
}

/** The loader script tag as HTML. */
export function renderLoader(): string {
  return `<script src="${LOADER_URL}" defer></script>`;
}

/**
 * Adds the loader script to the page once (in the browser). The loader fills every widget element on the page and
 * watches for elements added later, so calling this after the element is rendered is enough.
 */
export function ensureLoader(doc: Document | undefined = typeof document === 'undefined' ? undefined : document): void {
  if (!doc || !doc.head) return;
  if (doc.querySelector(`script[src="${LOADER_URL}"]`)) return;

  const script = doc.createElement('script');
  script.src = LOADER_URL;
  script.defer = true;
  doc.head.appendChild(script);
}
