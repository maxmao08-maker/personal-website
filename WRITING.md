# Managing Writing · 文章管理

The site uses static HTML and JavaScript. You can write offline with any plain text editor and Python 3.10+ and Node.js 22+. No account, database or package installation is needed for local work. The site has no browser-based editor.

## 1. Start locally

Extract the ZIP. In Terminal, change directory to the extracted website folder containing writing.py. Keep the folder layout intact. The site and the manuscripts live side by side.

    website/
        writing.py
        WRITING.md
        src/
    private-writing/
        your-slug/
            meta.json
            en.txt
            zh.txt
            cover.png

Only _site is for hosting. Keep private-writing out of Git, hosting uploads and shared folders. Back it up separately, including published originals. The website ZIP does not contain manuscripts. Moving the site also requires moving private-writing to its new parent directory.

## 2. Add a draft

Run one command, replacing your-slug with a permanent, unique identifier. Use lowercase English letters, digits and single hyphens, even for Chinese writing.

    python3 writing.py new your-slug both

Replace both with en for English only or zh for Chinese only. The command creates the private folder automatically and refuses to overwrite an existing article. The folder name is the URL identifier. Keep it unchanged when revising the title.

Open meta.json and use this structure. Keep straight double quotes and omit trailing commas.

    {
      "status": "draft",
      "category": "essay",
      "published": "",
      "updated": "",
      "tags": [],
      "cover": ""
    }

| Category key | English | 中文 |
|---|---|---|
| essay | Essays | 思想随笔 |
| dialogue | Philosophy & Dialogues | 哲学与思辨 |
| reading | Reading Notes | 阅读笔记 |
| film | Film & Arts | 影视与艺术 |
| observation | Observations | 社会观察 |
| fragment | Fragments | 思想碎片 |

Choose one category. Tags can be a list of quoted strings separated by commas. Both translations share tags, dates, status, category and image. For a decorative cover, place cover.png, cover.jpg or cover.webp beside meta.json and enter that filename in cover. Use a compressed web image with location metadata removed. The catalogue embeds covers, so large files increase page load time.

## 3. Write and edit

Save each language as UTF-8 plain text. On macOS, use Format → Make Plain Text in TextEdit.

- Line 1 contains the title.
- Line 2 contains the summary. Leave the line blank to omit it.
- Start the body on line 3. Separate paragraphs with blank lines.
- Start a separate block with two hash signs and a space (## ) for a section heading, or a greater-than sign and a space (> ) for a quotation. Single line breaks are preserved. HTML and other Markdown syntax are literal text.

Add or remove en.txt or zh.txt to change language availability. Every present file must have a title and body. A single-language article remains readable under either interface language. The switcher selects the matching translation when both exist. Both files publish together. Keep an unfinished translation outside the article folder.

## 4. Preview privately

    python3 writing.py preview --drafts

Open http://127.0.0.1:8317/en/writing/ on your own computer. This includes all drafts in a temporary copy only. Finish the category, title and body for each draft before using this mode. Stop with Control+C and restart after editing. Keep the preview on localhost and do not share it.

    python3 writing.py preview

This second command shows the published selection only. Check the language switch, category, title, cover and dates before deployment. Use --port 8318 if the default port is busy.

## 5. Publish

1. Set published to the real publication date in YYYY-MM-DD format and status to published. Dates are labels. A future date does not schedule publication. Leave updated empty until a revision.
2. Run the following command from website.

       python3 writing.py build

3. Confirm the printed count. If a build fails, check the catalogue and generated output before continuing. Fix any error before deploying. Never edit src/catalogue.js directly.
4. Review src/catalogue.js, run python3 -B check.py and follow GITHUB-DEPLOYMENT.md.
5. Open /en/writing/your-slug/ or /zh/writing/your-slug/. The three newest published articles populate the homepage.

## 6. Revise, unpublish or delete

- Edit the original files, set updated to the real revision date, keep the original published date, then rebuild and redeploy.
- To unpublish, set status to draft. Rebuild and redeploy. The previous URL will no longer resolve.
- To delete, first back up the folder if wanted, then move the entire article folder outside private-writing. Keep the empty private-writing directory even after removing the last article. Rebuild, check the count and redeploy. Delete the moved folder only when you no longer need it.

Production builds replace the entire catalogue and skip drafts before reading their text or covers. Each published language route enters sitemap.xml on build. Deleting a page cannot erase previous Git history or copies.

All build commands update the selected public data file and regenerate _site. Keep drafts outside website. If any command fails, stop before committing or deploying and review the changes.
