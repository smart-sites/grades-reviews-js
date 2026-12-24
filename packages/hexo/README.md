# Grades.com reviews for Hexo

Show your Google reviews and reviews from other sites on a Hexo site with a [Grades.com](https://www.grades.com)
review widget. Install the plugin, put one tag in a post or page, and new reviews appear on their own, with no
rebuild.

The tag writes one empty element, and the plugin adds the Grades.com script before `</body>`; the script fills the
element. It works with any theme.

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

- Hexo 5 or later
- A Grades.com plan with Review Widgets (Starter and up; new accounts get a 14-day free trial)

## Install

```sh
npm install hexo-grades-reviews
```

Hexo loads the plugin by itself; there is nothing to add to `_config.yml`.

## Get your widget code

1. In Grades.com, open [my.grades.com > Review Widgets](https://my.grades.com/review-widgets).
2. Choose a design, adjust it and save it.
3. Copy the widget id from the embed code (`data-widget-id="..."`).

## Use it

In a post or a page:

```md
## What our customers say

{% grades_reviews YOUR_WIDGET_ID %}
```

If your embed code has a publishable key (`data-key="gk_pub_..."`) instead of a widget id, give the layout and the
key. Any other setting in the embed code can be given too, without the `data-` prefix:

```md
{% grades_reviews type=carousel key=gk_pub_... theme=dark %}
{% grades_reviews type=grid key=gk_pub_... show_rating_word %}
```

| Argument | What it does |
| --- | --- |
| first word, or `widget=` | The saved widget id from Grades.com. Shows the widget with all its saved settings. |
| `key=` | A publishable website key, for a widget described by `type` and settings. |
| `type=` | The layout, such as `carousel`, `grid`, `list`, `badge` or `pill`. Defaults to `saved` with a widget id and `carousel` with a key. |
| anything else | Becomes a `data-` setting of the widget, such as `theme=dark`. A name alone means `true`. |

A tag with neither a widget id nor a key stops the build with a clear error instead of leaving an empty space.

## Options

```yaml
# _config.yml
grades_reviews:
  # The widget a bare {% grades_reviews %} tag shows.
  widget: YOUR_WIDGET_ID
  # Set to false when your theme already loads https://app.grades.com/embed/widget.js.
  loader: true
```

In a theme template, write the element from the Grades.com embed code yourself; the script fills any element with
`data-grades-widget`.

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

The tests start a real Hexo site, load the built plugin the way Hexo loads one from `node_modules`, render the tag and read the injected script.

## Support

- Widgets: [grades.com/widgets](https://www.grades.com/widgets)
- Help: support@grades.com
- Bugs: [GitHub issues](https://github.com/smart-sites/grades-reviews-js/issues)

## License

MIT; see `LICENSE`. The widget loaded from app.grades.com is part of the Grades.com service and is covered by the
[Grades.com Terms](https://www.grades.com/terms), not by this license.
