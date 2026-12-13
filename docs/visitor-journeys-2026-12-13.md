# Student and collaboration journeys — 2026-12-13

Baseline: `6c83e01a1efe451c3713222c18004a0bebdc69b6`.

## Scope

Improve the existing site's student and collaborator paths without changing research claims, admissions policies, funding and training rules, fabrication pricing, IP terms, scientific calculators or contact delivery.

- Homepage actions and mobile shortcuts connect directly to student research and collaboration.
- Three student research disclosures preserve existing descriptions and add specific evidence, work topics and introductory resources.
- Three collaboration disclosures distinguish existing drawings, assay needs and chip integration; relevant technique sections link into these paths.
- One optional bilingual draft builder serves both audiences. It uses fixed public topic IDs in URLs; free text is stored in the current tab's session storage, with restoration limited to a 12-hour window and remains editable before a visitor submits the existing FormSubmit form.
- An existing message, inquiry category and topic are preserved when a new draft arrives. Visitors can keep the original or append within the 4000-character limit. A new draft entering an empty form receives its own category and topic.
- Native details targets open on direct links, same-page links, hash changes and history navigation. Query changes are not swallowed by smooth-scroll interception.
- The local lab guide connects the admissions and collaboration material through contextual shortcuts and traditional Chinese, simplified Chinese and English queries. All previous 73 answer texts remain unchanged.
- Resource search has separate loading, ready and error states, a retry action, bilingual descriptions and controls, persistent filters when selecting examples, and incremental results.

## Validation before publication

- Rendered principal pages using LiquidJS in Jekyll-compatible include mode (not a local native Jekyll build).
- Nine page audits: 386 internal links and 134 asset references; unique element IDs, one h1 per page and valid embedded JSON.
- 25 jsdom integration checks using rendered page HTML and production inquiry.js, including a joint site.js run: routing, editable/English drafts, empty fields, same-tab restoration, existing content preservation, exact/over-limit appends, stale-preview recovery, invalid parameters, mismatched audiences and unavailable storage.
- 16 pure-function and simulated-DOM checks for lab-guide intents, contextual routes, existing answers, language/reset, search error persistence/retry, malformed indices, filters, bilingual cards, incremental results and focus.
- 15 additional jsdom checks for direct/hash/same-page disclosure links, query-aware navigation and preserving history scroll position.
- JavaScript syntax and git whitespace checks.

Independent review found and resolved: metadata retained from an old empty form, unrelated topic assignment when keeping an old message, and unnecessary preview invalidation after changing a student inquiry type.

Native browser checks and the GitHub Pages build are separate from these DOM tests. No test email is sent, and no postal or email delivery claim is based on frontend validation. Mobile Safari and screen-reader testing are not represented by jsdom.

## Maintenance

`_data/inquiry_topics.json` is the allowlist for topic IDs. Keep topic and audience pairs consistent in student cards, collaboration cards, the helper and links. Never transfer free-text drafts in a URL.

Shared draft UI lives in `_includes/inquiry-builder.html` and `_includes/inquiry-contact.html`; behavior and styles are in `inquiry.js` and `inquiry.css`. The scripts are loaded through `_includes/inquiry-assets.html` from both the homepage and shared page head.

For rollback, revert the visitor-journey commit rather than resetting later repository history. The baseline above identifies the preceding published version.
