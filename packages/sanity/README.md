# Grades.com reviews for Sanity

Let editors add your Google reviews and reviews from other sites to any page with a
[Grades.com](https://www.grades.com) review widget. The plugin adds a `gradesReviews` type to Sanity Studio: use it
as a field, in a page builder array or inside Portable Text. Your front end shows it with one component, and new
reviews appear on their own, with no rebuild and no republish.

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

- Sanity Studio v3 or later
- A Grades.com plan with Review Widgets (Starter and up; new accounts get a 14-day free trial)

## Install

```sh
npm install sanity-plugin-grades-reviews
```

Add it to `sanity.config.ts`:

```ts
import { defineConfig } from 'sanity';
import { gradesReviews } from 'sanity-plugin-grades-reviews';

export default defineConfig({
  // ...
  plugins: [gradesReviews()],
});
```

## Get your widget code

1. In Grades.com, open [my.grades.com > Review Widgets](https://my.grades.com/review-widgets).
2. Choose a design, adjust it and save it.
3. Copy the widget id from the embed code (`data-widget-id="..."`).

## Use it in the Studio

Add the type where editors should be able to place reviews:

```ts
import { defineField, defineType } from 'sanity';

export const page = defineType({
  name: 'page',
  type: 'document',
  fields: [
    // A single field:
    defineField({ name: 'reviews', type: 'gradesReviews' }),
    // In a page builder:
    defineField({ name: 'sections', type: 'array', of: [{ type: 'hero' }, { type: 'gradesReviews' }] }),
    // Inside Portable Text:
    defineField({ name: 'body', type: 'array', of: [{ type: 'block' }, { type: 'gradesReviews' }] }),
  ],
});
```

Editors paste the widget id (or a publishable key) and can pick a layout and a theme. The field is required and
checked, so a pasted embed code or a typo is caught in the Studio rather than on the site.

| Field | What it holds |
| --- | --- |
| `widget` | The saved widget id from Grades.com (the value of `data-widget-id`), or a publishable key (`data-key`). |
| `layout` | Only with a publishable key: `carousel`, `grid`, `list`, `summary`, `spotlight` or `badge`. A saved widget keeps the layout chosen in Grades.com. |
| `theme` | `light` or `dark`. Empty keeps the widget's own setting. |

## Show it on your site

`gradesReviewsProps(value)` turns the stored value into the props of a Grades.com component. With React or Next.js
and [`@gradescom/react-reviews`](https://www.npmjs.com/package/@gradescom/react-reviews):

```tsx
import { PortableText } from '@portabletext/react';
import { GradesReviews } from '@gradescom/react-reviews';
import { gradesReviewsProps } from 'sanity-plugin-grades-reviews';

const components = {
  types: {
    gradesReviews: ({ value }) => <GradesReviews {...gradesReviewsProps(value)} />,
  },
};

export function Body({ value }) {
  return <PortableText value={value} components={components} />;
}
```

The same props work with [`@gradescom/vue-reviews`](https://www.npmjs.com/package/@gradescom/vue-reviews),
[`@gradescom/svelte-reviews`](https://www.npmjs.com/package/@gradescom/svelte-reviews),
[`astro-grades-reviews`](https://www.npmjs.com/package/astro-grades-reviews) and
[`@gradescom/nuxt`](https://www.npmjs.com/package/@gradescom/nuxt). Without a component,
`renderGradesReviews(value)` returns the element as HTML and `renderLoader()` the script tag to add once per page.

## Options

```ts
gradesReviews({
  name: 'gradesReviews', // the schema type name
  title: 'Grades.com Reviews', // what editors see
});
```

`gradesReviewsType(options)` returns the type on its own, if you prefer to add it to `schema.types` yourself.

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

The tests compile the type with Sanity's schema compiler, run Sanity's schema validation with the type as a field, in an array and in Portable Text, and type-check it against `@sanity/types`.

## Support

- Widgets: [grades.com/widgets](https://www.grades.com/widgets)
- Help: support@grades.com
- Bugs: [GitHub issues](https://github.com/smart-sites/grades-reviews-js/issues)

## License

MIT; see `LICENSE`. The widget loaded from app.grades.com is part of the Grades.com service and is covered by the
[Grades.com Terms](https://www.grades.com/terms), not by this license.
