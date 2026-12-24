import { definePanel } from '@directus/extensions-sdk';
import { defineComponent, h, onMounted } from 'vue';
import { ensureLoader, widgetAttributes } from './widget';

export const EMPTY_NOTICE = 'Add a widget id from my.grades.com > Review Widgets in the panel options.';

/**
 * The panel: one empty element for the widget, filled by the Grades.com loader script. With no widget id yet, or an
 * impossible one, the panel says what to do instead of staying blank.
 */
export const GradesReviewsPanel = defineComponent({
  name: 'GradesReviewsPanel',
  props: {
    showHeader: { type: Boolean, default: false },
    /** A saved widget id from my.grades.com > Review Widgets, or a publishable key starting with gk_. */
    widget: { type: String, default: '' },
    /** The layout for a publishable key, such as "carousel". A saved widget keeps its own layout. */
    layout: { type: String, default: '' },
    /** "light" or "dark"; empty keeps the widget's own setting. */
    theme: { type: String, default: '' },
  },
  setup(props) {
    onMounted(() => ensureLoader());

    return () => {
      const widget = (props.widget || '').trim();
      let content;

      try {
        const { tag, attributes } = widgetAttributes({
          widget: widget || undefined,
          type: props.layout || undefined,
          theme: props.theme || undefined,
        });

        // A new element when the widget changes: the loader fills each element once.
        content = h(tag, { key: JSON.stringify(attributes), class: 'grades-widget', ...Object.fromEntries(attributes) });
      } catch (error) {
        content = h(
          'p',
          { class: 'grades-reviews-panel-notice', style: { margin: 0, color: 'var(--theme--foreground-subdued)' } },
          widget ? (error as Error).message : EMPTY_NOTICE,
        );
      }

      return h(
        'div',
        {
          class: 'grades-reviews-panel',
          style: { height: '100%', overflow: 'auto', boxSizing: 'border-box', padding: props.showHeader ? '0 12px 12px' : '12px' },
        },
        [content],
      );
    };
  },
});

export default definePanel({
  id: 'grades-reviews',
  name: 'Grades.com Reviews',
  icon: 'reviews',
  description: 'Show your Google reviews and reviews from other sites with a Grades.com review widget.',
  component: GradesReviewsPanel,
  options: [
    {
      field: 'widget',
      name: 'Widget id or publishable key',
      type: 'string',
      meta: {
        interface: 'input',
        width: 'full',
        options: { placeholder: 'From my.grades.com > Review Widgets', trim: true },
        note: 'The value of data-widget-id (or data-key) in the embed code of a saved widget.',
      },
    },
    {
      field: 'layout',
      name: 'Layout',
      type: 'string',
      meta: {
        interface: 'select-dropdown',
        width: 'half',
        options: {
          allowNone: true,
          choices: [
            { text: 'Carousel', value: 'carousel' },
            { text: 'Grid', value: 'grid' },
            { text: 'List', value: 'list' },
            { text: 'Rating summary', value: 'summary' },
            { text: 'Spotlight', value: 'spotlight' },
          ],
        },
        note: 'Only with a publishable key. A saved widget keeps the layout chosen in Grades.com.',
      },
    },
    {
      field: 'theme',
      name: 'Theme',
      type: 'string',
      meta: {
        interface: 'select-dropdown',
        width: 'half',
        options: {
          allowNone: true,
          choices: [
            { text: 'Light', value: 'light' },
            { text: 'Dark', value: 'dark' },
          ],
        },
      },
    },
  ],
  minWidth: 20,
  minHeight: 12,
});
