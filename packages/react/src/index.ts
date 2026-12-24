'use client';

import { createElement, useEffect } from 'react';
import type { CSSProperties, ReactElement } from 'react';
import { ensureLoader, widgetAttributes } from './widget.js';
import type { WidgetSetting } from './widget.js';

export { LOADER_URL, ensureLoader, renderLoader, renderWidget, widgetAttributes } from './widget.js';
export type { WidgetElement, WidgetOptions, WidgetSetting } from './widget.js';

export interface GradesReviewsProps {
  /** A saved widget id from my.grades.com > Review Widgets, or a publishable key starting with gk_. */
  widget?: string;
  /** A publishable website key, for a widget described by its type and settings. */
  publishableKey?: string;
  /** The layout, such as "carousel", "grid", "list", "badge" or "pill". */
  type?: string;
  /** More widget settings, written as data attributes. */
  options?: Record<string, WidgetSetting | null | undefined>;
  /** Set to false when the page already loads https://app.grades.com/embed/widget.js. */
  loader?: boolean;
  className?: string;
  style?: CSSProperties;
  id?: string;
  /** Any other prop is a widget setting, so theme="dark" works. */
  [setting: string]: unknown;
}

/**
 * Shows a Grades.com review widget.
 *
 *   <GradesReviews widget="SAVED_WIDGET_ID" />
 *   <GradesReviews type="carousel" publishableKey="gk_pub_..." theme="dark" />
 *
 * Renders one empty element on the server and in the browser and adds the Grades.com loader script once; the loader
 * fills the element (also after client-side navigation).
 */
export function GradesReviews(props: GradesReviewsProps): ReactElement {
  const { className, style, id, loader, children: _children, ...settings } = props;
  const { tag, attributes } = widgetAttributes(settings);

  useEffect(() => {
    if (loader !== false) ensureLoader();
  }, [loader]);

  const elementProps: Record<string, unknown> = {
    // A new element when the widget changes: the loader fills each element once.
    key: attributes.map(([name, value]) => `${name}=${value}`).join('&'),
    className: className ? `grades-widget ${className}` : 'grades-widget',
    // The loader puts the widget's frame inside this element: React must leave its content alone.
    dangerouslySetInnerHTML: { __html: '' },
    suppressHydrationWarning: true,
  };

  if (id !== undefined) elementProps.id = id;
  if (style !== undefined) elementProps.style = style;

  for (const [name, value] of attributes) elementProps[name] = value;

  return createElement(tag, elementProps);
}

export default GradesReviews;
