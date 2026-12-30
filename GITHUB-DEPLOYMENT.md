# GitHub Pages deployment · approval required

## Current state

Everything is local. No GitHub account, repository name, live origin or domain is configured. The workflow requires a manual run on main and the exact confirmation DEPLOY. Push alone cannot publish with this workflow. A public repository still makes source visible immediately. Never use a Pages URL for confidential previews. Even a private repository normally serves a public site.

## Choosing a repository

- A new public repository on GitHub Free supports Pages at no hosting charge. Standard GitHub-hosted Actions runners are free for public repositories. Source, commit history and the contact address will be readable.
- For personal private source, GitHub Pages requires a qualifying plan such as GitHub Pro. Team and Enterprise plans also support private sources. Private Actions usage is metered against plan allowances. Check current subscription pricing and spending limits before deciding. Restricted visitor access is a separate enterprise feature.
- A custom domain has its own registration and renewal fees. Neither a domain nor a paid service is required for a public project site.

[Pages eligibility](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Plans](https://github.com/pricing) · [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [Pages visibility](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## Local check

Run the README commands in website/. To simulate an HTTPS project origin for metadata, use the following with a reserved example host. This creates files only.

    SITE_URL=https://example.org/personal-site/ node build.cjs
    SITE_URL=https://example.org/personal-site/ python3 -B check.py

For an apex origin use https://example.org/ instead. Canonical, Open Graph, alternate, JSON-LD and sitemap URLs use SITE_URL. Assets and navigation are document-relative. Rebuild with node build.cjs before returning to normal local testing.

## Only after repository approval

1. Choose an independent project repository, for example personal-website. Do not use the existing NCEA repository or any other project. Create an empty repository with the approved visibility, without an initial README or licence.
2. Work only inside website/. A ZIP extraction has no Git history. Initialise a fresh repository there if needed. Replace OWNER and REPO in the commands before use.

       git init -b main
       git add .github/workflows/pages.yml .gitignore src build.cjs check.py manage.py writing.py verify.py test_publish.py *.md
       git diff --cached --stat
       git diff --cached

3. Check that the staged files contain no drafts, secrets, archives or local data. After approval, commit and push.

       git commit -m "Prepare bilingual personal archive for Pages"
       git remote add origin https://github.com/OWNER/REPO.git
       git push -u origin main

## Only after public deployment approval

1. Open repository Settings → Pages → Build and deployment → Source → GitHub Actions. Keep the domain blank initially. Consider a required reviewer on the github-pages environment if the plan supports it.
2. Open Actions → Publish approved website → Run workflow. Choose main and enter DEPLOY. The workflow reads the actual base URL from configure-pages, renders with Node, runs check.py and uploads only _site. The deployment job uses short-lived GitHub permissions. No personal tokens belong in source.
3. Inspect the URL returned by the deployment job. Normally this is https://OWNER.github.io/REPO/. Test links, reload deep pages, switch languages, check Contact and compare the sitemap origin. Keep the existing host untouched until the new deployment passes review.
4. For updates stage only the appropriate public catalogue or source changes, inspect git diff --cached, commit and push. Repeat the manual run after approval. To roll back, revert the unwanted commit and deploy the reviewed revert.

[GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Separate search approval

The migration uses noindex,nofollow in every HTML page and Disallow: / in robots.txt. These are crawler signals, not privacy controls. On a project subpath, crawlers read robots.txt at the host root, so the page-level noindex is essential. After explicit launch and indexing approval, update build.cjs to permit indexing on canonical pages, retain noindex on filter views, emit crawlable robots rules and the final absolute sitemap address. Update check.py staging assertions accordingly. Rebuild, verify HTTPS, canonical URLs and host response headers first. Do not submit a sitemap or request indexing without approval.
