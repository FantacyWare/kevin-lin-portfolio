# Kevin Lin's engineering portfolio

A complete static portfolio with real pages for Home, Work, Experience, Lab,
About, and Contact; four detailed case studies; a sources page; and a custom 404.
The orange edition takes visual inspiration from Good Fella while retaining
the original résumé-backed engineering content. All layout code, canvas artwork,
and system illustrations are original.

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

- Eleven addressable views, plus a 404, with route-specific metadata and static
  deep-link entry documents. Every entry includes all views, so internal
  navigation switches in memory without another document request.
- Responsive desktop and mobile navigation, with current-page indicators.
- A sparse portrait made of about 2,200 independent orange glyph particles.
  Dark facial planes and fine contours replace the dense photographic fill.
  A shallow 3D relief adds perspective, slow rotation, and a shared 6.4-second
  breathing cycle. Pointer movement eases the pose rather than scattering dots.
  A matching vector fallback is immediately available, including without JavaScript.
  Motion pauses offscreen, in hidden tabs, with the Motion control, and when
  reduced motion is requested; resuming preserves the animation clock.
- Choreographed initial word reveals, a moving signal strip, floating
  interface illustrations, animated data paths, pointer-reactive project covers,
  and scroll-linked photo depth. The Motion control pauses decorative animation
  across views; operating-system reduced-motion preferences take priority.
  First-viewport content appears immediately when switching views.
- Case-study category filters and accessible keyboard-operated discipline tabs.
- Three working browser-based simulations: document review gates, idempotent
  event processing, and a canary deployment guardrail.
- Dark and light themes saved in the browser.
- Public LinkedIn and GitHub connections, with no personal email, phone number,
  mailing address, personal-location copy, or email form in this edition.
- Photography for Amazon, Workday, GuideStone, and Rutgers Busch Campus
  (Hill Center), with source credits. Images are requested with the initial
  document and decoded in advance.
- Twenty-four tests covering lab logic, navigation, particle geometry, sparse
  sampling, perspective, and coherent breathing, plus build checks
  for deep links, assets, unique IDs, accessibility references, local module
  imports, and accidental publication of contact details.
- GitHub Actions verifies on both Linux and Windows with Node 24. A stable
  test-and-build gate requires both platforms to succeed. Netlify independently
  runs the same verification before publishing main.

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
The published application and this new source bundle omit private contact
details. Existing Git history and older deployments are not rewritten by this
source update.

Experience sidebars are humorous explanations of résumé-backed work, not
invented incident reports or coworker quotations. Specific personal anecdotes
can replace them after Kevin provides the actual incidents.

## Where to edit

```text
src/data.mjs                   Profile, project stories, experience, skills, sources
src/app.mjs                    Tabs, filters, lab interactions, theme and menu
src/router.mjs                 In-memory navigation, history, focus, scroll state
src/router-logic.mjs           Pure URL and click-handling rules
src/portrait.mjs               Particle renderer and animation lifecycle
src/portrait-model.mjs         Sparse sampling, 3D projection, breathing geometry
src/portrait-points.mjs        Precomputed portrait point data
src/experience-notes.mjs       Résumé-backed humorous engineering asides
src/motion.mjs                 Progressive motion, reveal timing, pause preferences
src/logic.mjs                  Pure simulation functions
src/assets/styles.css         Responsive layouts and visual styling
src/assets/                   Local photography, fonts, favicon
scripts/page-templates.mjs     Page markup and reusable components
scripts/build.mjs              Renders the source into dist
scripts/generate-portrait.mjs  Regenerates point data and the vector fallback
scripts/check-site.mjs         Checks generated pages and portable entry routes
scripts/serve.mjs              Local development server
test/logic.test.mjs            Lab behavior and HTML escaping tests
test/router.test.mjs           Internal routes, deep links and native link behavior
test/portrait.test.mjs         Sparse sampling, depth, coherent motion, fallback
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
Office photos illustrate the organizations, not Kevin's personal location.
The campus image is the Hill Center on Busch Campus, rather than Old Queens.

The lab's open-source radar references LangGraph, OpenTelemetry Demo, Feast,
and Temporal. It credits the original projects and treats suggested applications
as future directions, not work Kevin claims to have authored.

Typography: locally served DM Sans with familiar Helvetica/Arial headings,
Georgia editorial asides, and Courier New engineering labels. The original
bundled font licenses are included in credits/.

## Portrait integration

The supplied portrait is represented by 2,225 individual orange glyphs with
large dark areas between them. Contour-weighted sampling removes the dense
photographic fill. src/portrait-points.mjs contains the shallow 3D relief;
src/portrait-model.mjs supplies perspective, gentle yaw and pitch, coherent
breathing, and bounded pointer influence. The depth is an artistic relief,
not a measured 3D scan. No portrait bitmap is drawn by the animation.

profile.portrait points to assets/kevin-particle-portrait.svg, the matching
static vector fallback. The PNG from the earlier edition is retained only as
the local source for regeneration. Run node scripts/generate-portrait.mjs
after changing the sampling algorithm or that source artwork, then commit the
generated point module and SVG. Ordinary builds need no image-processing tools
or extra npm packages. The running application never uploads the portrait.

Rendering pauses offscreen, in a hidden tab, or when Motion or reduced-motion
preferences disable animation. The animation clock freezes and resumes from
the same pose. The initial fallback and in-memory navigation keep the same
sparse visual treatment throughout.

## Apply the particle portrait update

See UPDATE-PARTICLE-PORTRAIT.txt. The update ZIP contains only changed source
files; copy its contents into your existing repository on the feature branch.
If PR #1 is still open, a new commit and push to feat/orange-portfolio updates
that same PR and Netlify preview. If it has merged, create a new feature branch
from current main and open a new PR. Keep your existing .git directory.

## Apply the first update to the existing GitHub repository

See UPDATE-ORANGE-THEME.txt for the patch-based feature-branch workflow.
Keep your existing .git directory and origin. No changes are pushed to your
GitHub repository or live Netlify site by opening this source bundle.

## Windows path regression

Filesystem entry paths are converted to URL paths through routeForEntry in
src/router-logic.mjs. Regression tests exercise both win32 and posix paths,
including the 404 page and nested case-study entries. GitHub Actions additionally
runs the full suite on native windows-latest and ubuntu-latest runners.
