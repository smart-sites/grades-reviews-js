<!--
  Shows a Grades.com review widget.

    <GradesReviews widget="SAVED_WIDGET_ID" />
    <GradesReviews type="carousel" publishableKey="gk_pub_..." theme="dark" />

  Renders one empty element on the server and in the browser and adds the Grades.com loader script once; the loader
  fills the element (also after client-side navigation).
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { ensureLoader, widgetAttributes } from './widget.js';
  import type { WidgetSetting } from './widget.js';

  interface Props {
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
    class?: string;
    style?: string;
    id?: string;
    /** Any other prop is a widget setting, so theme="dark" works. */
    [setting: string]: unknown;
  }

  let { class: className = '', style, id, loader = true, ...settings }: Props = $props();

  const element = $derived(widgetAttributes(settings));
  const data = $derived(Object.fromEntries(element.attributes));

  onMount(() => {
    if (loader !== false) ensureLoader();
  });
</script>

<!-- A new element when the widget changes: the loader fills each element once. -->
{#key JSON.stringify(element.attributes)}
  <svelte:element
    this={element.tag}
    class={className ? `grades-widget ${className}` : 'grades-widget'}
    {id}
    {style}
    {...data}
  ></svelte:element>
{/key}
