# Grades.com reviews for Payload

Let editors add your Google reviews and reviews from other sites to any page with a
[Grades.com](https://www.grades.com) review widget. The plugin adds a "Grades.com Reviews" block to the layouts you
choose. Your front end shows it with one component, and new reviews appear on their own, with no rebuild and no
republish.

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

- Payload 3
- A Grades.com plan with Review Widgets (Starter and up; new accounts get a 14-day free trial)

## Install

```sh
npm install payload-plugin-grades-reviews
```

Add it to `payload.config.ts` and name the blocks fields that get the block:

```ts
import { buildConfig } from 'payload';
import { gradesReviewsPlugin } from 'payload-plugin-grades-reviews';

export default buildConfig({
  // ...
  plugins: [
    gradesReviewsPlugin({
      // collection slug -> the name of its blocks field
      collections: { pages: 'layout' },
      // globals work the same way
      globals: { footer: 'blocks' },
    }),
  ],
});
```

The plugin finds the blocks field by name, also inside tabs, rows, groups and collapsibles. A collection or a field
that does not exist stops the start with an error that names it.

## Get your widget code

1. In Grades.com, open [my.grades.com > Review Widgets](https://my.grades.com/review-widgets).
2. Choose a design, adjust it and save it.
3. Copy the widget id from the embed code (`data-widget-id="..."`).

## Use it in the admin panel

Editors choose "Grades.com Reviews" in the layout, paste the widget id (or a publishable key) and can pick a layout
and a theme. The widget field is required and checked, so a pasted embed code or a typo is caught on save.

| Field | What it holds |
| --- | --- |
| `widget` | The saved widget id from Grades.com (the value of `data-widget-id`), or a publishable key (`data-key`). |
| `layout` | Only with a publishable key: `carousel`, `grid`, `list`, `summary`, `spotlight` or `badge`. A saved widget keeps the layout chosen in Grades.com. |
| `theme` | `light` or `dark`. Empty keeps the widget's own setting. |

### Add the block yourself

`gradesReviewsBlock()` returns the block, for a blocks field you write by hand or for the Lexical editor:

```ts
import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical';
import { gradesReviewsBlock } from 'payload-plugin-grades-reviews';

// In a blocks field:
{ name: 'layout', type: 'blocks', blocks: [Hero, gradesReviewsBlock()] }

// In rich text:
lexicalEditor({
  features: ({ defaultFeatures }) => [...defaultFeatures, BlocksFeature({ blocks: [gradesReviewsBlock()] })],
});
```

## Show it on your site

`gradesReviewsProps(block)` turns the stored block into the props of a Grades.com component. With Next.js and
[`@gradescom/react-reviews`](https://www.npmjs.com/package/@gradescom/react-reviews):

```tsx
import { GradesReviews } from '@gradescom/react-reviews';
import { gradesReviewsProps } from 'payload-plugin-grades-reviews';

export function RenderBlocks({ blocks }) {
  return blocks.map((block) => {
    if (block.blockType === 'gradesReviews') {
      return <GradesReviews key={block.id} {...gradesReviewsProps(block)} />;
    }
    // ...your other blocks
  });
}
```

Without a component, `renderGradesReviews(block)` returns the element as HTML and `renderLoader()` the script tag
to add once per page.

## Options

| Option | What it does |
| --- | --- |
| `collections` | Collection slug to the name of its blocks field, such as `{ pages: 'layout' }`. |
| `globals` | The same for globals. |
| `slug` | The block slug. Default `gradesReviews`. |
| `interfaceName` | The generated TypeScript interface. Default `GradesReviewsBlock`. |
| `enabled` | `false` leaves the config as it is. |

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

The tests run the plugin over Payload configs (blocks fields at the top level, inside tabs and rows, and in globals), check the error for every wrong option and type-check against Payload's `Config`, `Block` and `Field` types.

## Support

- Widgets: [grades.com/widgets](https://www.grades.com/widgets)
- Help: support@grades.com
- Bugs: [GitHub issues](https://github.com/smart-sites/grades-reviews-js/issues)

## License

MIT; see `LICENSE`. The widget loaded from app.grades.com is part of the Grades.com service and is covered by the
[Grades.com Terms](https://www.grades.com/terms), not by this license.
