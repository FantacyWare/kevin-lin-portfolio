# Kevin Lin's engineering portfolio

A complete static portfolio with real pages for Home, Work, Experience, Lab,
About, and Contact; four detailed case studies; a sources page; and a custom 404.
The design takes inspiration from Aeruk's expressive typography, motion, and
project-led presentation while using original code, copy, and system illustrations.

## Run on Windows in VS Code

Open this folder, choose Terminal > New Terminal, and use the same PowerShell
terminal throughout. Install Node 24 or newer, then run one command at a time:

```powershell
npm.cmd ci
npm.cmd run verify
npm.cmd run dev
```

Open http://localhost:3000. Press Ctrl+C to stop the development server.
There are no third-party npm dependencies. Build scripts use Node's standard
library, and fonts and photographs are served locally.

## What is implemented

- Eleven static pages, plus a 404 page, with direct URLs and page-specific metadata.
- Responsive desktop and mobile navigation, with current-page indicators.
- A procedural animated network globe that respects reduced-motion preferences.
- Choreographed word reveals, page transitions, a moving signal strip, floating
  interface illustrations, animated data paths, pointer-reactive project covers,
  and scroll-linked photo depth. The Motion control pauses decorative animation
  across pages; operating-system reduced-motion preferences take priority.
- Case-study category filters and accessible keyboard-operated discipline tabs.
- Three working browser-based simulations: document review gates, idempotent
  event processing, and a canary deployment guardrail.
- Dark and light themes saved in the browser.
- Contact links, copy-email feedback, and a validated form that opens an email
  draft for the visitor to review and send. It does not silently submit messages.
- Photography for Amazon, Workday, GuideStone, and Rutgers, with source credits.
- Ten logic tests, plus build checks for links, assets, headings, IDs, and controls.
- GitHub Actions and Netlify configuration for the same CI/CD workflow practised
  with Shiplist.

## Content and accuracy

Kevin Lin's uploaded résumé supplies the career history, dates, skills,
education, and reported outcomes. Metrics retain approximate qualifiers where
the résumé does. No employer names, dates, customer counts, testimonials, or
awards have been invented.

Grounded, Relay, Fulfill, and Ledger are descriptive portfolio titles for work
summarized from the résumé. They are not claimed to be official employer
product names. Their visual covers are original system illustrations, not
screenshots of internal tools. No proprietary code, documents, or customer data
are included.

Healthcare is presented as an interest and a synthetic-data lab direction,
not as a past employment claim. The lab uses local deterministic logic rather
than live model calls or employer integrations.

The original résumé PDF is not included in the deployment or source bundle.
The site uses the supplied professional email and city, and omits the phone
number and postal code.

## Where to edit

```text
src/data.mjs                   Profile, project stories, experience, skills, sources
src/app.mjs                    Navigation, interactions, theme, contact, globe
src/motion.mjs                 Progressive motion, reveal timing, pause preferences
src/logic.mjs                  Pure simulation functions
src/assets/styles.css         Responsive layouts and visual styling
src/assets/                   Local photography, fonts, favicon
scripts/page-templates.mjs     Page markup and reusable components
scripts/build.mjs              Renders the source into dist
scripts/check-site.mjs         Checks generated pages and their local targets
scripts/serve.mjs              Local development server
test/logic.test.mjs            Ten meaningful logic tests
.github/workflows/ci.yml       GitHub Actions checks on main and pull requests
netlify.toml                  Netlify build/publish settings
.openai/hosting.json           Identity and static-directory binding for Sites
credits/                      Open Font License documents
```

The generated dist folder is ignored by Git. After editing, rerun
`npm.cmd run verify` to rebuild the output. Refresh the browser to see changes.

## Deploy to Netlify

Push this source as a new GitHub repository, then import that repository in
Netlify. The committed configuration supplies these settings:

```text
Production branch: main
Base directory: repository root (leave empty)
Build command: npm run verify
Publish directory: dist
Node version: 24
Application secrets required: none
```

Netlify runs its verification independently of GitHub Actions. A passing
GitHub job does not substitute for a successful Netlify deployment.

If Netlify starts the production site as private, use the project's visibility
settings to make production public when ready. Share the .netlify.app website
address, rather than the app.netlify.com management URL.

## Daily change workflow

Start from a clean, synchronized main, then use a fresh branch for a focused task:

```powershell
git switch main
git pull --ff-only
git switch -c feat/update-portfolio-copy
```

Edit the intended source file, run verification, review the diff, stage the
appropriate files, commit, and push the feature branch. Open a pull request
into main, inspect its latest checks, and merge after review. Netlify deploys
the updated main automatically. Then synchronize your local main again.

Creating the repository and connecting the hosting provider are one-time setup.
Do not rerun git init or recreate origin for every modification.

## Sources and visual credits

The deployed /credits/ page lists photography publishers and open-source links.
Office photos illustrate the organizations; they do not change Kevin's listed
employment locations of Austin and Dallas.

The lab's open-source radar references LangGraph, OpenTelemetry Demo, Feast,
and Temporal. It credits the original projects and treats suggested applications
as future directions, not work Kevin claims to have authored.

Fonts: DM Sans, Space Grotesk, and Instrument Serif via Google Fonts. Their OFL
documents are included in credits/.
