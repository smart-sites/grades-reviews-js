/** Settings under `window.$docsify.gradesReviews`. */
export interface GradesReviewsDocsifyConfig {
  /** The widget a bare [grades-reviews] shows: a saved widget id or a publishable key. */
  widget?: string;
  /** Set to false when the page already loads https://app.grades.com/embed/widget.js. */
  loader?: boolean;
}

declare global {
  interface Window {
    $docsify?: { gradesReviews?: GradesReviewsDocsifyConfig; plugins?: unknown[] } & Record<string, unknown>;
  }
}
