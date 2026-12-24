# Publishing the packages

npm trusted publishing (no stored token, with provenance) can only be attached to a package that already exists,
so the first release of each package is by hand. Every later release is one workflow run.

| Folder | npm name | Listed automatically after the first publish |
| --- | --- | --- |
| `packages/react` | `@gradescom/react-reviews` | npm search only (React and Next.js have no plugin directory) |
| `packages/vue` | `@gradescom/vue-reviews` | npm search only |
| `packages/svelte` | `@gradescom/svelte-reviews` | npm search only; Svelte Society takes a submission (see below) |
| `packages/hexo` | `hexo-grades-reviews` | hexo.io/plugins after the pull request below |
| `packages/docsify` | `docsify-grades-reviews` | jsDelivr serves it; awesome-docsify by pull request |
| `packages/directus` | `directus-extension-grades-reviews` | Directus Marketplace, within a few hours (keyword `directus-extension`) |
| `packages/sanity` | `sanity-plugin-grades-reviews` | npm keyword `sanity-plugin`; sanity.io/plugins takes a submission |
| `packages/payload` | `payload-plugin-grades-reviews` | github.com/topics/payload-plugin (the repository has the topic) |

The scoped names use the `@gradescom` npm organization (the same as `@gradescom/nuxt`).

## First release (one time, security key)

```sh
git clone https://github.com/smart-sites/grades-reviews-js && cd grades-reviews-js
npm ci && npm test
npm login --auth-type=web
npm publish --workspaces --access public --auth-type=web
```

`npm publish --workspaces` builds (`prepack`) and publishes all eight packages. To publish one:
`cd packages/react && npm publish --access public`.

Then, for each package, on npmjs.com open the package > Settings > Trusted Publisher > GitHub Actions and enter:

- Organization or user: `smart-sites`
- Repository: `grades-reviews-js`
- Workflow filename: `publish.yml`
- Environment name: `npm`

The GitHub environment `npm` already exists in the repository. No secrets are needed.

## Every later release

Raise `version` in the package's `package.json` on `main`, then:

```sh
gh workflow run publish.yml -R smart-sites/grades-reviews-js -f package=react
```

The workflow runs all tests, refuses a version that is already on npm, and publishes that one package with
provenance. Tag the commit `react-v1.0.1` afterwards (tags do not start anything).

The docsify script is also served from GitHub through jsDelivr at the tag `docsify-v<version>`, so
`packages/docsify/dist` is committed; CI fails when it is not the built file.
