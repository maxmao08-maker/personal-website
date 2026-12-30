# Max (Xinzhi) Mao · 茅馨之

Independent static website. The migration build blocks indexing. No remote, active domain or live deployment is included.

## Start locally

Extract into a fresh directory. Keep website/ and private-site/ beside each other. Only website/ belongs in the Git repository. Open Terminal there and use Node.js 22+ and Python 3.10+. No npm, pip or server dependencies are required.

    node build.cjs
    python3 -B check.py
    python3 -m http.server 8319 --bind 127.0.0.1 --directory _site

Open http://127.0.0.1:8319/ and stop with Control+C. Use HTTP so directory indexes and browser features work. To test publication separately, run python3 -B verify.py and python3 -B test_publish.py. The tests use disposable fixtures.

## What lives where

- build.cjs renders static documents in _site, which is disposable. Keep personal files out of _site. Each build replaces this generated directory to prevent withdrawn pages from surviving.
- src/ holds public templates, English and Chinese About content, shared styles, images and production data. src/browser.js handles the menu and contact dialog. src/legacy.js handles old root bookmarks.
- ../private-site/projects/ncea-study-hub/project.json is the editable copy of the already published project. Back up this sibling directory separately. The original NCEA project code is neither needed nor included.
- ../private-writing and ../private-site contain your local originals. Never commit them. Each section build replaces its entire published catalogue. Restore all originals before rebuilding a section on another computer. A repository-only checkout can always rebuild the current public site with node build.cjs.
- See WRITING.md, PROJECTS.md and NOW.md for the individual commands. Use GITHUB-DEPLOYMENT.md for hosting and DOMAIN-SETUP.md for an approved domain.

## Editorial routine

1. Edit outside the repository. Preview locally using the relevant --drafts command. Stop and restart previews after changes.
2. Set only reviewed items to published. Keep confidential information out of all published fields, filenames, images and link targets.
3. Run the relevant Python build. It regenerates public data and then HTML. Check the printed count, git diff and local pages.
4. Check the generated website with python3 -B check.py. Never commit generated _site or archives. After approval, publish the reviewed source using the manual workflow.
5. To withdraw an item, set it to draft, rebuild and redeploy. Earlier public copies and Git history cannot be recalled.

English Home is /. Chinese Home is /zh/. Navigate within the chosen language using the site links. Direct URLs decide language, including English at the root. Each published article/project has two language routes. For a single-language entry, the other interface displays the available text in its original language. Empty Now sections remain hidden. No translations are fabricated.
