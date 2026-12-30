# Projects · 项目

## Create and edit

Extract the updated ZIP into a new folder. In Terminal, enter the folder containing manage.py. Use Python 3.10+ and Node.js 22+. No packages are needed. Run node build.cjs first. Then run python3 -m http.server 8318 --bind 127.0.0.1 --directory _site and open http://127.0.0.1:8318/en/projects/.

Replace your-slug with a permanent lowercase identifier using letters, digits and single hyphens.

    python3 manage.py projects new your-slug

The command prints the new file path. Edit ../private-site/projects/your-slug/project.json as UTF-8 plain text. The file lives outside the repository. Keep its folder name unchanged to preserve the URL ending /en/projects/your-slug/. The command refuses to overwrite existing files.

| Field | What to enter |
|---|---|
| status | draft until ready, then published |
| state | planned, in-development, in-progress, completed, on-hold or archived |
| start, completion | Optional actual dates in YYYY-MM or YYYY-MM-DD format. Use an empty string if unknown. |
| cover | Optional cover.jpg, cover.png or cover.webp beside project.json. Leave blank for no image. |
| en, zh | Complete one or both. Leave every field in an unused translation blank. |

Each translation needs title, category, description and introduction. Use a short category of your choice. The description appears in the listing. Separate paragraphs in the introduction with the literal JSON escape sequence \n\n. Escape double quotes inside strings as \". Keep straight double quotes around keys and values. Do not add trailing commas.

For optional lists, replace [] with arrays matching these shapes and fill in real values. Omit the date or keep it empty when unknown. Multiple entries are separated by commas and appear in the order entered.

    "milestones": [{"date":"","text":""}],
    "updates": [{"date":"","text":""}],
    "links": [{"label":"","url":""}]

Use full public HTTPS links for GitHub or a project site. Verify each destination. Both languages publish together. A single translation remains readable in either interface. Keep unfinished translations, internal notes and confidential details out of public fields. Remove image metadata and compress covers since images are embedded in the catalogue and load with the site.

## Preview, publish and withdraw

1. Fill required fields and state for every project you want to preview. Run the following from the source folder.

       python3 manage.py projects preview --drafts

2. Open http://127.0.0.1:8318/en/projects/ locally. The temporary preview includes all project drafts. Keep it private. Stop with Control+C and restart after edits. Omit --drafts for a published-only preview.
3. Set status to published for a reviewed project. Updating state alone never publishes it. Archived projects stay listed while published. Build with

       python3 manage.py projects build

4. Check the reported count. The list sorts by start date, newest first. If a build fails, inspect the catalogue and generated output. Resolve the error before deployment.
5. Review src/projects-data.js. Follow GITHUB-DEPLOYMENT.md for approval and deployment. Check /en/projects/ and /zh/projects/ after publishing.
6. To edit or change state, update the same private file and repeat the build and deployment. To withdraw, change status to draft, rebuild and redeploy. To delete, move the folder outside private-site/projects, keeping the parent directory, then rebuild and redeploy. Removal cannot revoke earlier copies or repository history.

Back up private-site and private-writing separately. Every build replaces its entire section. Restore all originals before building from a fresh checkout. Never publish the parent directory. The backup includes the published NCEA source in a sibling directory. Keep it there when adding other projects so it remains in the list.

All build commands update the selected public data file and regenerate _site. Keep drafts outside website. If any command fails, stop before committing or deploying and review the changes.
