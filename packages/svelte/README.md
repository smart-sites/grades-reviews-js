# Grades.com reviews for Svelte

Show your Google reviews and reviews from other sites in a Svelte or SvelteKit app with a
[Grades.com](https://www.grades.com) review widget. Add one component to a page and new reviews appear on their
own, with no rebuild.

The component renders one empty element on the server and in the browser and adds the Grades.com script once; the
script fills the element. It is typed and has no dependencies.

## Layouts

Choose the design in Grades.com; the widget shows whichever one you pick:

- Rating badge
- Review button
- Carousel
- Grid
- List with replies
- Spotlight quote
- Floating badge

See them all at [grades.com/widgets](https://www.grades.com/widgets).

## Requirements

- Svelte 5 (SvelteKit 2)
- A Grades.com plan with Review Widgets (Starter and up; new accounts get a 14-day free trial)

## Install

```sh
npm install @gradescom/svelte-reviews
```

## Get your widget code

1. In Grades.com, open [my.grades.com > Review Widgets](https://my.grades.com/review-widgets).
2. Choose a design, adjust it and save it.
3. Copy the widget id from the embed code (`data-widget-id="..."`).

## Use it

```svelte
<script lang="ts">
  import { GradesReviews } from '@gradescom/svelte-reviews';
</script>

<h2>What our customers say</h2>
<GradesReviews widget="YOUR_WIDGET_ID" />
```

### A widget described by a layout and a key

If your embed code has a publishable key (`data-key="gk_pub_..."`) instead of a widget id, give the layout and the
key (a `gk_` value given as `widget` works too). Any other setting in the embed code can be given as a prop,
without the `data-` prefix:

```svelte
<GradesReviews type="carousel" publishableKey="gk_pub_..." theme="dark" />
<GradesReviews type="grid" publishableKey="gk_pub_..." showRatingWord />
```

`showRatingWord` becomes `data-show-rating-word="true"`; snake_case works too. Settings you do not give keep their
value from Grades.com.

## Props

| Prop | What it does |
| --- | --- |
| `widget` | The saved widget id from Grades.com. Shows the widget with all its saved settings. |
| `publishableKey` | A publishable website key, for a widget described by `type` and settings. |
| `type` | The layout, such as `carousel`, `grid`, `list`, `badge` or `pill`. Defaults to `saved` with a widget id and `carousel` with a key. |
| `options` | An object of more settings, if you prefer it to separate props. |
| `loader` | Set to `false` when the page already loads `https://app.grades.com/embed/widget.js`. |
| `class`, `style`, `id` | Go on the widget element as usual. |
| anything else | Becomes a `data-` setting of the widget, such as `theme="dark"`. |

A widget with neither `widget` nor a key throws a clear error instead of rendering nothing.

## Notes

- A floating badge sits in a corner of the window, so put it in `+layout.svelte` rather than a single page: it
  stays on screen after client-side navigation.
- `renderWidget()`, `renderLoader()` and `widgetAttributes()` are exported too, for code that builds HTML itself.

## Privacy and security

The component needs no API key. A widget id or a publishable key only reads public reviews. Only `data-` attributes are
written, and Svelte escapes their values. The visitor's browser loads the widget from app.grades.com; if your site uses a
Content-Security-Policy, allow `script-src https://app.grades.com` and `frame-src https://app.grades.com`.

## Tests

```sh
git clone https://github.com/smart-sites/grades-reviews-js && cd grades-reviews-js
npm install
npm test
```

The tests render the packaged component on the server with `svelte/server` and check the exact markup for every case.

## Support

- Widgets: [grades.com/widgets](https://www.grades.com/widgets)
- Help: support@grades.com
- Bugs: [GitHub issues](https://github.com/smart-sites/grades-reviews-js/issues)

## License

MIT; see `LICENSE`. The widget loaded from app.grades.com is part of the Grades.com service and is covered by the
[Grades.com Terms](https://www.grades.com/terms), not by this license.
