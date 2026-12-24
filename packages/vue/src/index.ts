import { defineComponent, h, onMounted } from 'vue';
import type { App, PropType } from 'vue';
import { ensureLoader, widgetAttributes } from './widget.js';
import type { WidgetSetting } from './widget.js';

export { LOADER_URL, ensureLoader, renderLoader, renderWidget, widgetAttributes } from './widget.js';
export type { WidgetElement, WidgetOptions, WidgetSetting } from './widget.js';

/**
 * Shows a Grades.com review widget.
 *
 *   <GradesReviews widget="SAVED_WIDGET_ID" />
 *   <GradesReviews type="carousel" publishable-key="gk_pub_..." theme="dark" />
 *
 * Renders one empty element on the server and in the browser and adds the Grades.com loader script once; the loader
 * fills the element. Attributes other than the props below become data- settings of the widget.
 */
export const GradesReviews = defineComponent({
  name: 'GradesReviews',
  inheritAttrs: false,
  props: {
    /** A saved widget id from my.grades.com > Review Widgets, or a publishable key starting with gk_. */
    widget: { type: String, default: undefined },
    /** A publishable website key, for a widget described by its type and settings. */
    publishableKey: { type: String, default: undefined },
    /** The layout, such as "carousel", "grid", "list", "badge" or "pill". */
    type: { type: String, default: undefined },
    /** More widget settings, written as data attributes. */
    options: { type: Object as PropType<Record<string, WidgetSetting | null | undefined>>, default: undefined },
    /** Set to false when the page already loads https://app.grades.com/embed/widget.js. */
    loader: { type: Boolean, default: true },
  },
  setup(props, { attrs }) {
    onMounted(() => {
      if (props.loader !== false) ensureLoader();
    });

    return () => {
      // class, style and id go on the element; every other attribute is a widget setting
      // (an attribute written without a value, such as show-rating-word, means true).
      const { class: className, style, id, ...rest } = attrs as Record<string, unknown>;
      const settings = Object.fromEntries(
        Object.entries(rest).map(([name, value]) => [name, value === '' ? true : value]),
      );

      const { tag, attributes } = widgetAttributes({
        ...settings,
        widget: props.widget,
        publishableKey: props.publishableKey,
        type: props.type,
        options: props.options,
      });

      // A new element when the widget changes: the loader fills each element once.
      return h(tag, {
        key: JSON.stringify(attributes),
        class: ['grades-widget', className],
        ...(id === undefined ? {} : { id }),
        ...(style === undefined ? {} : { style }),
        ...Object.fromEntries(attributes),
      });
    };
  },
});

/** app.use(GradesReviewsPlugin) registers <GradesReviews> everywhere. */
export const GradesReviewsPlugin = {
  install(app: App): void {
    app.component('GradesReviews', GradesReviews);
  },
};

export default GradesReviews;
