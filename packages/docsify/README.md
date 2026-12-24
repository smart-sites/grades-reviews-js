# Grades.com reviews for docsify

Show your Google reviews and reviews from other sites on a docsify site with a [Grades.com](https://www.grades.com)
review widget. Add one script, write one line in a Markdown page, and new reviews appear on their own.

The plugin writes one empty element where the line is and adds the Grades.com script when a page has a widget; the
script fills the element. 3 KB, no dependencies.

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

- docsify 4 or 5
- A Grades.com plan with Review Widgets (Starter and up; new accounts get a 14-day free trial)

## Install

Add the script to `index.html`, before or after docsify:

```html
<script src="https://cdn.jsdelivr.net/gh/smart-sites/grades-reviews-js@docsify-v1.0.0/packages/docsify/dist/docsify-grades-reviews.min.js"></script>
```

The same file is in the npm package `docsify-grades-reviews` (`dist/docsify-grades-reviews.min.js`), if you host
your scripts yourself or use an npm CDN.

## Get your widget code

1. In Grades.com, open [my.grades.com > Review Widgets](https://my.grades.com/review-widgets).
2. Choose a design, adjust it and save it.
3. Copy the widget id from the embed code (`data-widget-id="..."`).

## Use it

Write this on a line of its own in any page:

```md
## What our customers say

[grades-reviews widget=YOUR_WIDGET_ID]
```

If your embed code has a publishable key (`data-key="gk_pub_..."`) instead of a widget id, give the layout and the
key. Any other setting in the embed code can be given too, without the `data-` prefix:

```md
[grades-reviews type=carousel key=gk_pub_... theme=dark]
[grades-reviews type=grid key=gk_pub_... show-rating-word]
```

| Setting | What it does |
| --- | --- |
| `widget=` | The saved widget id from Grades.com. Shows the widget with all its saved settings. |
| `key=` | A publishable website key, for a widget described by `type` and settings. |
| `type=` | The layout, such as `carousel`, `grid`, `list` or `badge`. Defaults to `saved` with a widget id and `carousel` with a key. |
| anything else | Becomes a `data-` setting of the widget, such as `theme=dark`. A name alone means `true`. |

A line inside a code block, a Markdown link named `[grades-reviews](...)` and a mention in the middle of a sentence
are left as they are. A line with neither a widget id nor a key shows a clear message in its place.

## Options

```html
<script>
  window.$docsify = {
    gradesReviews: {
      // The widget a bare [grades-reviews] line shows.
      widget: 'YOUR_WIDGET_ID',
      // Set to false when the page already loads https://app.grades.com/embed/widget.js.
      loader: true,
    },
  };
</script>
```

## Privacy and security

The plugin needs no API key. A widget id or a publishable key only reads public reviews. Only `data-` attributes are
written, and their values are escaped. The visitor's browser loads the widget from app.grades.com; if your site uses a
Content-Security-Policy, allow `script-src https://app.grades.com` and `frame-src https://app.grades.com`.

## Tests

```sh
git clone https://github.com/smart-sites/grades-reviews-js && cd grades-reviews-js
npm install
npm test
```

The tests check the Markdown transform for every case and run the built script in a real docsify site (docsify 4 in jsdom, pages from a local server).

## Support

- Widgets: [grades.com/widgets](https://www.grades.com/widgets)
- Help: support@grades.com
- Bugs: [GitHub issues](https://github.com/smart-sites/grades-reviews-js/issues)

## License

MIT; see `LICENSE`. The widget loaded from app.grades.com is part of the Grades.com service and is covered by the
[Grades.com Terms](https://www.grades.com/terms), not by this license.
