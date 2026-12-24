import { renderLoader, renderWidget } from './widget';
import type { WidgetOptions } from './widget';

export { LOADER_URL, renderLoader, renderWidget, widgetAttributes } from './widget';
export type { WidgetOptions } from './widget';

/** The `grades_reviews:` block of the site's _config.yml. */
export interface GradesReviewsConfig {
  /** The widget a bare `{% grades_reviews %}` tag shows: a saved widget id or a publishable key. */
  widget?: string;
  /** Set to false when the theme already loads https://app.grades.com/embed/widget.js. */
  loader?: boolean;
}

/** The parts of Hexo this plugin uses. */
export interface HexoLike {
  config?: { grades_reviews?: GradesReviewsConfig | null } & Record<string, unknown>;
  extend: {
    tag: { register(name: string, fn: (args: string[]) => string): void };
    injector?: { register(entry: string, value: string | (() => string), to?: string): void };
  };
}

/**
 * Tag arguments to widget options.
 *
 *   {% grades_reviews WIDGET_ID %}
 *   {% grades_reviews type=carousel key=gk_pub_... theme=dark show_rating_word %}
 *
 * The first bare word is the widget id; name=value is a setting; a later bare word is a setting that is on.
 */
export function parseTagArguments(args: string[] = []): WidgetOptions {
  const options: WidgetOptions = {};

  args.forEach((raw, index) => {
    const arg = String(raw).trim();
    if (!arg) return;

    const split = arg.indexOf('=');

    if (split > 0) {
      const name = arg.slice(0, split);
      const value = arg.slice(split + 1).replace(/^(["'])(.*)\1$/, '$2');
      options[name] = value === 'true' ? true : value === 'false' ? false : value;
    } else if (index === 0) {
      options.widget = arg;
    } else {
      options[arg] = true;
    }
  });

  return options;
}

/** Registers the `grades_reviews` tag and adds the loader script before `</body>` on every page. */
export function register(hexo: HexoLike): void {
  // Read when used: the site config can still change while plugins load.
  const settings = (): GradesReviewsConfig => (hexo.config && hexo.config.grades_reviews) || {};
  const config = settings();

  hexo.extend.tag.register('grades_reviews', (args) => {
    const options = parseTagArguments(args);
    const config = settings();

    if (!options.widget && !options.key && !options.publishableKey && config.widget) {
      options.widget = config.widget;
    }

    return renderWidget(options);
  });

  if (config.loader !== false && hexo.extend.injector) {
    hexo.extend.injector.register('body_end', renderLoader(), 'default');
  }
}

// Hexo loads a plugin with a global named `hexo`.
declare const hexo: HexoLike | undefined;

if (typeof hexo !== 'undefined' && hexo && hexo.extend) {
  register(hexo);
}
