# Phase 004-B · Local migration and verification

**Prepared locally, awaiting approval.** The baseline was the Phase 004 private source backup. The existing hosted website was not modified. No external repository, account connection, domain registration, DNS change, launch, marketing or search submission occurred.

## Architecture and preservation

- The standalone website folder is the repository boundary. Existing editorial templates and artwork were retained. Node renders HTML at build time, using only built-in modules. Python retains the original section publishers and temporary local preview workflow. No database, client framework, remote fonts, tracking code or platform-specific hosting manifest is needed.
- Home is / for English and /zh/ for Chinese. Both languages have about/, writing/, projects/, projects/ncea-study-hub/ and now/ under /en/ or /zh/. New articles use writing/SLUG/ and projects use projects/SLUG/. Filter views use writing/category/KEY/.
- Each language switch links to the corresponding full page. The root always serves English. Explicit paths take precedence over stored preferences, which are used for old fragment links. Static content and navigation work without a routing runtime. JavaScript powers the small-screen menu, Contact, clipboard and old bookmark redirects.
- Project, About and Writing data are unmodified. The single published NCEA record is included as an editable sibling of the repository. No private manuscripts, confidential NCEA source, local configuration, credentials or older ZIPs are included. Public contact details and both autobiography versions are intentionally part of the source. Review those before making any repository public.

## Local evidence

| Check | Result |
|---|---|
| Static build | 24 directory index pages, including 12 primary pages and 12 filtered views. 12 absolute sitemap entries. |
| Root and subdirectory | All generated files returned the expected bytes via local HTTP, with a second request for every HTML document. HTTPS origin simulation used a reserved example name. |
| Browser | 24 routes at 375, 768 and 1280 pixels. All 72 checks returned main content, titles, a single canonical and no horizontal page overflow. |
| Interactions | Reloaded the NCEA detail, switched to Chinese on that detail, opened Contact, dismissed it with Escape and expanded mobile navigation. Legacy NCEA fragment and English About query links redirected correctly. |
| Links and assets | Static internal references checked. The supplied GitHub-hosted NCEA destination returned HTTP 200. No email was sent. |
| Publishing | Isolated preview, public build, withdrawal, draft cover exclusion, six project states, single-language fallback and bilingual article generation tested. Temporary fixtures do not enter the repository or output. |
| Search | Each page contains server-readable text, language tags, canonical, alternate links, description, Open Graph, JSON-LD and favicon. Sitemap excludes filter duplicates. Every page is noindex,nofollow. Robots disallows crawling. |
| Deployment | Local YAML parsing and manual review of workflow triggers, permissions and artifact path. The remote workflow and certificate issuance are untested. |

## Limits and remaining decisions

No physical-device or full assistive-technology certification was performed. Local tests do not prove live GitHub redirects, TLS, DNS propagation, Google indexing, or GitHub account eligibility. Old bookmarks on a different hostname cannot forward themselves. Choose the repository owner, name and visibility before creating it. Approve hosting separately. Domain purchase, DNS changes and search discovery require later approval. Refer to GITHUB-DEPLOYMENT.md and DOMAIN-SETUP.md. There is no active production hostname in this package.
