# Grades.com reviews for JavaScript frameworks and headless CMSs

Small, typed packages that put a [Grades.com](https://www.grades.com) review widget on a site: your Google reviews
and reviews from other sites as a rating badge, carousel, grid, list, spotlight quote or floating badge. Choose the
design in Grades.com, add one component, tag or block, and new reviews appear on their own.

Every package writes the same thing: one empty element with `data-` attributes, filled by the Grades.com script
(`https://app.grades.com/embed/widget.js`). None needs an API key, and none has runtime dependencies.

| Package | For | Install |
| --- | --- | --- |
| [`@gradescom/react-reviews`](packages/react) | React, Next.js, Remix | `npm install @gradescom/react-reviews` |
| [`@gradescom/vue-reviews`](packages/vue) | Vue 3, VitePress | `npm install @gradescom/vue-reviews` |
| [`@gradescom/svelte-reviews`](packages/svelte) | Svelte 5, SvelteKit | `npm install @gradescom/svelte-reviews` |
| [`hexo-grades-reviews`](packages/hexo) | Hexo | `npm install hexo-grades-reviews` |
| [`docsify-grades-reviews`](packages/docsify) | docsify | one `<script>` tag |
| [`directus-extension-grades-reviews`](packages/directus) | Directus (Insights panel) | Directus Marketplace or npm |
| [`sanity-plugin-grades-reviews`](packages/sanity) | Sanity Studio | `npm install sanity-plugin-grades-reviews` |
| [`payload-plugin-grades-reviews`](packages/payload) | Payload 3 | `npm install payload-plugin-grades-reviews` |

In their own repositories: [Astro](https://github.com/smart-sites/astro-grades-reviews),
[Nuxt](https://github.com/smart-sites/nuxt-grades-reviews),
[Gatsby](https://github.com/smart-sites/gatsby-plugin-grades-reviews),
[Eleventy](https://github.com/smart-sites/eleventy-plugin-grades-reviews),
[Docusaurus](https://github.com/smart-sites/docusaurus-plugin-grades-reviews),
[Quarto](https://github.com/smart-sites/quarto-grades-reviews) and
[MkDocs](https://github.com/smart-sites/mkdocs-grades-reviews).

## Get your widget code

1. In Grades.com, open [my.grades.com > Review Widgets](https://my.grades.com/review-widgets).
2. Choose a design, adjust it and save it.
3. Copy the widget id from the embed code (`data-widget-id="..."`).

Review Widgets are part of every Grades.com plan (Starter and up); new accounts get a 14-day free trial.

## Develop

```sh
npm install
npm test          # core tests, build every package, then every package's tests
npm run sync      # after editing core/widget.ts: copy it into the packages
```

`core/widget.ts` is the one place that builds the widget element; `scripts/sync-core.mjs` copies it into each
package so a published package stands alone. Releases: see [PUBLISH.md](PUBLISH.md).

## Support

- Widgets: [grades.com/widgets](https://www.grades.com/widgets)
- Help: support@grades.com
- Bugs: [GitHub issues](https://github.com/smart-sites/grades-reviews-js/issues)

## License

MIT; see `LICENSE`. The widget loaded from app.grades.com is part of the Grades.com service and is covered by the
[Grades.com Terms](https://www.grades.com/terms), not by this license.
