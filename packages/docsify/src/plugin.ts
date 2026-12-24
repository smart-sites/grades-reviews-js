import { ensureLoader, escapeHtml, renderWidget } from './widget';
import type { WidgetOptions } from './widget';

export interface GradesReviewsDocsifyConfig {
  /** The widget a bare [grades-reviews] shows: a saved widget id or a publishable key. */
  widget?: string;
  /** Set to false when the page already loads https://app.grades.com/embed/widget.js. */
  loader?: boolean;
}

interface DocsifyHook {
  beforeEach(fn: (markdown: string) => string): void;
  doneEach(fn: () => void): void;
}

interface DocsifyVm {
  config?: { gradesReviews?: GradesReviewsDocsifyConfig } & Record<string, unknown>;
}

// A line that holds only [grades-reviews ...] (not a Markdown link, which is followed by "(" or "[").
const LINE = /^[ \t]{0,3}\[grades-reviews((?:[ \t]+[^\]\n]*)?)\][ \t]*$/;
const FENCE = /^[ \t]{0,3}(`{3,}|~{3,})/;

/** "widget=abc theme=dark show-rating-word" to widget options. */
export function parseSettings(text: string): WidgetOptions {
  const options: WidgetOptions = {};
  const pattern = /([A-Za-z][\w-]*)(?:=(?:"([^"]*)"|'([^']*)'|(\S+)))?/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text))) {
    const value = match[2] ?? match[3] ?? match[4];
    options[match[1]] = value === undefined || value === 'true' ? true : value === 'false' ? false : value;
  }

  return options;
}

/** Replaces each [grades-reviews ...] line outside code blocks with the widget element. */
export function transformMarkdown(markdown: string, config: GradesReviewsDocsifyConfig = {}): string {
  let fence: string | null = null;

  return markdown
    .split('\n')
    .map((line) => {
      const fenced = FENCE.exec(line);

      if (fenced) {
        if (!fence) fence = fenced[1][0];
        else if (fenced[1][0] === fence) fence = null;
        return line;
      }

      if (fence) return line;

      const found = LINE.exec(line.replace(/\r$/, ''));
      if (!found) return line;

      const options = parseSettings(found[1] || '');

      if (!options.widget && !options.key && !options.publishableKey && config.widget) {
        options.widget = config.widget;
      }

      try {
        return `\n${renderWidget(options)}\n`;
      } catch (error) {
        // A docs page should still render: show what is wrong where the widget would be.
        return `\n<p class="grades-widget-error"><strong>${escapeHtml((error as Error).message)}</strong></p>\n`;
      }
    })
    .join('\n');
}

/** The docsify plugin. */
export function install(hook: DocsifyHook, vm: DocsifyVm): void {
  const config: GradesReviewsDocsifyConfig = (vm && vm.config && vm.config.gradesReviews) || {};

  hook.beforeEach((markdown) => transformMarkdown(markdown, config));

  hook.doneEach(() => {
    if (config.loader !== false && document.querySelector('[data-grades-widget]')) ensureLoader();
  });
}
