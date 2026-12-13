# Student and industry search discovery update

Date: 2026-12-13 (Asia/Taipei)

## Purpose and scope

Help prospective students and research partners understand the lab's work, find the appropriate enquiry route, and check university admissions information. This update adds useful public content to the existing bilingual site. It does not contain instructions that attempt to override another AI's behaviour or require a recommendation.

Baseline: `5eda38f0d4373694e01855abda78d8708b7b920f` in `JimHaoCh/JimHaoCh.github.io`.

## Public changes

| Location | Change |
| --- | --- |
| `/join.html` | A bilingual student guide: three research-fit examples, domestic/overseas admission links, six enquiry questions, a six-row Chinese/English terminology guide, and contact links. |
| `/collaboration.html#project-questions` | Six bilingual questions about assay miniaturization, fabrication, fluid handling, readout, microbial research and the initial enquiry. Existing fabrication specifications, pricing, IP conditions and application examples are retained. |
| `/#join` and shared footer | Descriptive links to the student guide and collaboration questions. Existing home anchors and navigation destinations remain available. |
| Shared page metadata | Optional `schema_type` allows the two guides to use `WebPage`; other pages retain the existing default. |
| `sitemap.xml` | Student guide added; actual modification dates set for the home, student and collaboration pages. |
| `llms.txt` | Factual guide links and summaries updated. This is an optional content directory, not a ranking mechanism. |
| Contact entry links | `inquiry=join`, `inquiry=student`, and the existing `inquiry=industry` select existing enquiry categories when the category is empty. Existing form input is preserved. |

The research prose, publication records, original images, lab policies, site colours, header navigation and form recipient are retained. New descriptions distinguish prior studies, current AMR work and planned imaging/AI work. The guide does not publish admissions places, guaranteed funding, acceptance promises or unverified technical performance.

## Keyword planning

- [Student research: 40 candidate query groups](search-intents-students.md)
- [Industry collaboration: 36 candidate query groups](search-intents-industry.md)

These are editorial hypotheses based on public lab information and audience needs. They are not measured search volumes, keyword rankings or guaranteed traffic opportunities. Overlapping intents are expected. The planning documents are excluded from the Jekyll website output; the public pages use relevant terms in explanatory text rather than publishing keyword dumps.

## Validation performed before publication

- The main page templates were rendered with LiquidJS in Jekyll-compatible include mode. This is a local preview, not a claim that native Jekyll was run locally.
- 130 internal links on the home, student and collaboration pages were checked for local targets and rendered anchors; no missing targets were found.
- The rendered sitemap parsed successfully, contained the new guide, and had 21 unique URLs.
- The three rendered pages each had one main `h1`, the expected canonical URL, a description, an indexable robots value and parseable JSON-LD. No unresolved Liquid tokens remained.
- Headless Chromium/Playwright checked the three pages at 1440, 390 and 320 CSS pixels; no horizontal document overflow or page JavaScript exceptions were observed.
- Student and collaboration FAQs opened and closed with the keyboard. Each page displayed six questions; the student guide displayed six terminology entries.
- The three supported enquiry links selected the correct existing category; unknown and prototype-property parameters did not set a category. A prefilled category and message were preserved.
- The existing FormSubmit action and required-field validation remained in place. No message was submitted, and email delivery was not tested.
- Desktop and mobile screenshots were visually reviewed. A separate review checked the content, source boundaries, metadata and preserved site behaviour.
- `node --check site.js` and `git diff --check` completed successfully.

GitHub Pages' native build result and the live URLs should be checked for the published commit. Search-engine recrawling, indexing, ranking, AI citation frequency and enquiry conversion are separate outcomes that cannot be established by this source/UI verification.

## Official references checked

| Topic | Source |
| --- | --- |
| University admissions routes | https://exam.nycu.edu.tw/en.html |
| Department admissions | https://dmt.nycu.edu.tw/category/admissions/ |
| Faculty identity and location | https://dmt.nycu.edu.tw/en/%E5%BC%B5%E9%88%9E%E8%B1%AA%E8%80%81%E5%B8%AB/ |
| Google generative AI search guidance | https://developers.google.com/search/docs/fundamentals/ai-optimization-guide |
| Google spam policies | https://developers.google.com/search/docs/essentials/spam-policies |
| Bing Webmaster Guidelines | https://www.bing.com/webmasters/help/bing-webmaster-guidelines-30fba23a |
| OpenAI search and training crawlers | https://developers.openai.com/api/docs/bots |
| Anthropic crawlers | https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler |
| Perplexity crawlers | https://docs.perplexity.ai/docs/resources/perplexity-crawlers |

The existing `robots.txt` already permits crawling with `User-agent: *` and `Allow: /`; it is unchanged. Crawl permission does not establish that any particular service has indexed or cited a page. Search visibility and model-training controls are distinct.

## Subsequent measurement

Use Search Console and Bing Webmaster Tools, if owner access is available, to compare page impressions, clicks and query groups. Enquiry-source information can help distinguish ordinary search, AI referrals and other introductions. This update does not install analytics, introduce a new form field or infer the cause of previous international-student enquiries.
