# Now · 此刻

Now is a single page of optional short sections. It has no automatic dates or inferred activity.

## First use

Open Terminal in the extracted folder containing manage.py. With Python 3.10+ and Node.js 22+, run once

    python3 manage.py now new

The command creates ../private-site/now.json outside the site folder. If it already exists, edit the existing file. Back it up separately and restore it alongside the source when moving computers.

## Editing

Use a plain text editor and UTF-8. Each section has status, en and zh. Replace the empty strings with your own text. Use the literal sequence \n\n within JSON strings for new paragraphs. Keep straight double quotes and escape embedded double quotes as \".

| Key | English | 中文 |
|---|---|---|
| focus | Current focus | 近期关注 |
| learning | Learning and exploration | 学习与探索 |
| projects | Ongoing projects | 进行中的项目 |
| reading | Reading and interests | 阅读与兴趣 |
| reflections | Recent reflections | 近期思考 |
| plans | Future plans | 未来计划 |
| updated | Last updated | 最后更新 |

Only sections marked published with text in the selected language appear. Both translations of a section share one status. Keep unfinished translations separately. Use draft to hide the whole section. The projects section is independent of the Projects catalogue.

For updated, enter an actual date in YYYY-MM-DD format and set its own status to published. The date stays hidden if the selected language has no visible sections. No date is generated for you.

## Preview and deploy

    python3 manage.py now preview --drafts

Open http://127.0.0.1:8318/en/now/ and try both languages. This serves a local temporary copy. Stop with Control+C after each preview. Restart to pick up changes. Omit --drafts to see only published sections.

When ready, review every published field and run

    python3 manage.py now build

The count includes the optional date record. If the build fails, correct the JSON and rebuild before deploying. Review src/now-data.js and check /en/now/ and /zh/now/. Follow GITHUB-DEPLOYMENT.md. Local edits alone do not deploy.

To withdraw a section or its date, set its status to draft, rebuild and redeploy. Previously published copies may remain in history or caches.

All build commands update the selected public data file and regenerate _site. Keep drafts outside website. If any command fails, stop before committing or deploying and review the changes.
