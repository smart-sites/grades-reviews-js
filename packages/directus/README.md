# Grades.com Reviews panel for Directus

Show your Google reviews and reviews from other sites on a Directus Insights dashboard with a
[Grades.com](https://www.grades.com) review widget. Add the panel, paste a widget id, and new reviews appear on
their own next to your other numbers.

The panel holds one empty element and adds the Grades.com script once; the script fills the element.

## Requirements

- Directus 10.10 or later (also Directus 11)
- A Grades.com plan with Review Widgets (Starter and up; new accounts get a 14-day free trial)

## Install

From the Directus Marketplace: Settings > Marketplace, search for "Grades.com Reviews" and install.

Or with npm, in your Directus project:

```sh
npm install directus-extension-grades-reviews
```

Then restart Directus.

### Allow the widget in the Content-Security-Policy

Directus only loads scripts and frames from itself by default. Allow app.grades.com in the environment of your
Directus project, then restart:

```sh
CONTENT_SECURITY_POLICY_DIRECTIVES__SCRIPT_SRC="array:'self','unsafe-eval',https://app.grades.com"
CONTENT_SECURITY_POLICY_DIRECTIVES__FRAME_SRC="array:'self',https://app.grades.com"
```

Without these two lines the panel stays empty and the browser console names the blocked address.

## Get your widget code

1. In Grades.com, open [my.grades.com > Review Widgets](https://my.grades.com/review-widgets).
2. Choose a design, adjust it and save it.
3. Copy the widget id from the embed code (`data-widget-id="..."`).

## Use it

1. Open Insights and a dashboard, choose Edit, then Create Panel.
2. Choose "Grades.com Reviews".
3. Paste the widget id (or a publishable key) and save.

| Option | What it does |
| --- | --- |
| Widget id or publishable key | The saved widget from Grades.com (the value of `data-widget-id`), or a publishable key (`data-key`). |
| Layout | Only with a publishable key: carousel, grid, list, rating summary or spotlight. A saved widget keeps the layout chosen in Grades.com. |
| Theme | Light or dark. Leave empty to keep the widget's own setting. |

A panel with no widget id says what to add instead of staying blank. Layouts that sit in a line of text or float in
a corner of the window (the pill and the floating badge) are for websites, not for a dashboard panel.

## Privacy and security

The panel needs no API key and stores nothing but its options. A widget id or a publishable key only reads public
reviews. It is an App extension: it runs in the browser of the signed-in Directus user and adds no API endpoints.
The browser loads the widget from app.grades.com.

## Tests

```sh
git clone https://github.com/smart-sites/grades-reviews-js && cd grades-reviews-js
npm install
npm test
```

The tests load the built extension the way Directus does, mount the panel in jsdom and check its markup, its notices and the package.json fields the Marketplace reads.

## Support

- Widgets: [grades.com/widgets](https://www.grades.com/widgets)
- Help: support@grades.com
- Bugs: [GitHub issues](https://github.com/smart-sites/grades-reviews-js/issues)

## License

MIT; see `LICENSE`. The widget loaded from app.grades.com is part of the Grades.com service and is covered by the
[Grades.com Terms](https://www.grades.com/terms), not by this license.
