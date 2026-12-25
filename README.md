# Visualtests GitHub Actions

Choose one step for each screenshot suite. It uploads the screenshots, waits for the
comparison and links to the review from the job summary and pull request.

| What you have               | Action                                                   | What it does                                                         |
| --------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------- |
| Screenshots from your tests | [`upload`](examples/playwright.yml)                      | Reads PNGs from `test-results` or your chosen path and uploads them. |
| A built Storybook           | [`capture-and-upload-storybook`](examples/storybook.yml) | Captures the selected stories in Chromium and uploads them.          |
| A built Ladle site          | [`capture-and-upload-ladle`](examples/ladle.yml)         | Captures the selected stories in Chromium and uploads them.          |

## Quick start

Connect your repository to Visualtests. If you use the
[Playwright SDK](https://github.com/visualtests-dev/sdk), copy **one** workflow to
`.github/workflows/visual.yml`:

- The [standard workflow](examples/playwright.yml) runs on pushes to `main` and same-repository PRs.
  It skips forks before starting a runner.
- The [workflow with fork previews](examples/playwright-with-forks.yml) also runs on fork PRs.
  [Enable previews](#fork-pull-request-previews) in your public repository first.

Both examples use pnpm with a pinned `packageManager` in `package.json`. Match the Playwright
container version to your lockfile, change `main` if needed, and set `suite` to the same name
on your default branch and PRs. Use Playwright’s `webServer` to start the app.

Already taking screenshots? Add this step after your tests, using the full commit SHA
from the [pinned workflow](examples/playwright.yml). Run it in a job with Bash and Node.js
22.23.4 or later on `PATH`. If you're switching from an older Action path, keep or add the
`setup-node` step from the example.

```yaml
- uses: visualtests-dev/action/upload@<commit-sha>
  with:
    suite: pages
    require-sidecars: true
```

Set `path` if your screenshots are outside `test-results`. For plain PNGs, omit
`require-sidecars`. See [permissions](#permissions) for the job settings.

Land the workflow on your default branch and wait for an **accepted** build for each suite. A pull
request that runs before this can report every screenshot as added. Once the baseline exists, make
one visual change on a pull request and check the review link.

Use the same Action for [Vitest Browser Mode](https://visualtests.dev/docs/#vitest) or a
[static deployment](https://visualtests.dev/docs/#static-deployments). Wait for capture to
succeed and set `path` and `suite` from the recipe. Omit `require-sidecars` when uploading plain PNGs.
Use the [cross-browser guide](https://visualtests.dev/docs/cross-browser/) to upload Chrome,
Edge, Firefox, and native Safari screenshots to separate suites.

## Upload Cypress captures

Use `cypress run` or the [official Cypress Action](https://docs.cypress.io/app/continuous-integration/github-actions)
to run your tests. The [Cypress workflow example](https://github.com/visualtests-dev/sdk/tree/main/examples/cypress#run-on-github-actions)
saves the SDK's captures after a successful run, then uploads them with the standard Visualtests
Action. Only the upload job needs `id-token: write`.

## Capture Ladle or Storybook

Copy the [Storybook workflow](examples/storybook.yml) or [Ladle workflow](examples/ladle.yml).
Each builds your stories and runs the matching Action in the same job. The Action checks the
build and story selection before installing Chromium, then uploads after capture succeeds.
On the default branch, wait for an accepted build. Make a visible change in a pull request and
open the review link from the Action's job summary. Both examples skip fork PRs by default.
To include forks, apply the [job settings for fork previews](#fork-pull-request-previews) to
the same Storybook or Ladle workflow.

For a project in a subdirectory such as `web/`, set `working-directory: web` on the build step
and under `with:` on the capture step. If you customized the build output, set `build-dir` relative
to that project directory.

```yaml
- run: pnpm exec storybook build
- uses: visualtests-dev/action/capture-and-upload-storybook@<commit-sha>
```

### Modes and viewports

For a Storybook that defines a string global such as `theme`, you can add
`modes: '{"light":{"theme":"light"},"dark":{"theme":"dark"}}'` under the Action step's `with:`.
Each mode gets its own screenshot at every selected viewport. If a story fixes a global to a
different value, capture reports the mismatch. Storybook captures the viewport by default.
Set `full-page: true` to include scrollable content.

Both actions default to `desktop=1280x800`. To capture desktop and mobile, list both sizes in
`viewports`, as in this Ladle example. Storybook uses the same input.

```yaml
- run: pnpm exec ladle build
- uses: visualtests-dev/action/capture-and-upload-ladle@<commit-sha>
  with:
    viewports: |
      desktop=1280x800
      mobile=390x844
```

Storybook's viewport toolbar changes its preview in the Storybook UI. The action uses the browser
sizes in `viewports`. Ladle captures the full page by default. In a Ladle story,
`meta.visualtests` can override `viewports` or set `fullPage: false` to capture the viewport only.

If you already have a baseline, use the existing `suite` and keep the viewport names and sizes.
If switching from a custom capture changes screenshot names, seed the new names on your default
branch before reviewing pull requests against them.

| Input                | Default                       | What it is                                                                                                  |
| -------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `build-dir`          | `storybook-static` or `build` | Static build directory, relative to `working-directory`.                                                    |
| `working-directory`  | `.`                           | Project directory in the checkout.                                                                          |
| `suite`              | `storybook` or `ladle`        | Name of the suite and its baseline.                                                                         |
| `viewports`          | `desktop=1280x800`            | One `name=WIDTHxHEIGHT[@SCALE]` per line.                                                                   |
| `include`, `exclude` | all stories                   | One story ID pattern per line. Use `*` as a wildcard.                                                       |
| `subset`             | `false`                       | Compare only submitted screenshots. Use the regular suite name and keep full builds on your default branch. |
| `fail-on-changes`    | `false`                       | Fail the step when there are changes to review.                                                             |
| `install-deps`       | `true` on Linux               | Set to `false` when the runner already has Chromium's system dependencies.                                  |
| `modes`              |                               | Storybook only. JSON object mapping mode names to Storybook globals.                                        |
| `full-page`          | `false`                       | Storybook only. Capture the entire scrollable page.                                                         |

The story actions return the same [outputs](#outputs) as the upload action. For separate capture and
upload steps, see the [Ladle workflow](https://github.com/visualtests-dev/sdk/blob/main/examples/ladle/visual.yml)
or [Storybook workflow](https://github.com/visualtests-dev/sdk/blob/main/examples/storybook/visual.yml).

## Permissions

For pushes and same-repository PRs, give the job:

```yaml
permissions:
  contents: read
  id-token: write
```

`id-token: write` lets the action ask GitHub for a short-lived token that says which repository
the upload comes from; it's renewed during a long wait. Setting `permissions:` replaces the
defaults, so keep `contents: read` for `actions/checkout`. You can set them for the whole workflow
or for one job.

## Reviewing a filtered run

For a separate pull-request job that runs a Playwright selection, keep the same suite name and
set `subset: true` on the upload step. For example, after checkout and dependency setup:

```yaml
- run: pnpm exec playwright test --grep @checkout
- uses: visualtests-dev/action/upload@<commit-sha>
  if: ${{ !cancelled() }}
  with:
    suite: pages
    subset: true
```

The check is named `Visual tests (pages) · subset` and links directly to the selected build.
Keep the regular full job on the default branch, using the same suite with `subset` omitted. Keep
the regular full job on pull requests wherever the full-suite check is required.
See the [subset builds guide](https://visualtests.dev/docs/#subset-builds) for examples and review coverage.

## Sharded tests

When Playwright runs in shards across a matrix, give each shard's upload the same `shard` value
Playwright gets. Every shard uploads to one build, and the last one to upload reports the result.

```yaml
jobs:
  visual:
    runs-on: ubuntu-latest
    container: mcr.microsoft.com/playwright:v1.66.0-noble
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - uses: actions/checkout@v5
        with:
          fetch-depth: 201
      - uses: pnpm/action-setup@v6
      - uses: actions/setup-node@v7
        with:
          node-version: 22.23.4
      - run: pnpm install --frozen-lockfile
      # Build your app and prepare any test data here. Use Playwright's webServer to start it.
      - run: pnpm exec playwright test --shard=${{ matrix.shard }}/${{ strategy.job-total }}
      - uses: visualtests-dev/action/upload@<commit-sha>
        if: ${{ !cancelled() }}
        with:
          suite: pages
          shard: ${{ matrix.shard }}/${{ strategy.job-total }}
```

A shard that captured no visual screenshots still finalizes and costs zero screenshots.
An all-empty subset or an empty first build fails. For a full build, an all-empty matrix that
would remove screenshots requires review. Set `allow-removals: true` on every shard of a full build
when those removals are intentional. An already empty baseline has no removals to review.
Every shard must upload, or the build waits for the missing one: keep `if: ${{ !cancelled() }}` so a
shard with a failing test still uploads its screenshots, and `fail-fast: false` so one failing shard
doesn't cancel the others.

The legs of one matrix job find each other on their own. If your shards are separate jobs instead,
give each the same `nonce`, with the run attempt in it so that a re-run starts a new build:

```yaml
nonce: ${{ github.run_id }}-${{ github.run_attempt }}-pages
```

With your own `nonce`, a re-run can't reuse shards from the previous attempt: re-run all jobs, not
only the failed ones. A `nonce` without the attempt would send the re-run's shards to the first
attempt's build, which already has them.

To upload several suites from one matrix (one per browser, say), give each leg its own `suite`
rather than a `shard`:

```yaml
strategy:
  matrix:
    browser: [chromium, webkit]
steps:
  # ...
  - run: pnpm exec playwright test --project=${{ matrix.browser }}
  - uses: visualtests-dev/action/upload@<commit-sha>
    with:
      suite: pages-${{ matrix.browser }}
```

## Re-runs

Re-running a workflow needs nothing extra. A re-run uploads to a new build. When you use "Re-run
failed jobs" on a sharded matrix job, the shards whose jobs didn't run again are taken from the
previous attempt. If you change `allow-removals`, re-run all jobs. (Shards in separate jobs with your own `nonce`
need every job re-run: see [Sharded tests](#sharded-tests).)

## Failing the check on changes

By default the step passes once the build is compared, and the pull request's visualtests check
shows whether there are changes to review. To fail the step itself while changes wait for review:

```yaml
- uses: visualtests-dev/action/upload@<commit-sha>
  with:
    suite: pages
    fail-on-changes: true
```

A failed build fails the step either way.

## Using the result

Check `status` before using the counts. While a build is waiting for shards or still
comparing, a zero is provisional. The step does not run again when the build finishes.
Use the build link for a pending result or enable `fail-on-changes` to require a known result.

```yaml
- id: visual
  uses: visualtests-dev/action/upload@<commit-sha>
  with:
    suite: pages
- name: Report the comparison
  env:
    STATUS: ${{ steps.visual.outputs.status }}
    CHANGED: ${{ steps.visual.outputs.changed }}
    REVIEW_URL: ${{ steps.visual.outputs.build-url }}
  run: |
    case "$STATUS" in
      passed|accepted|changes_requested|rejected)
        if [ "$CHANGED" != "0" ]; then echo "$CHANGED changed. $REVIEW_URL"; fi ;;
      *) echo "No final comparison yet. $REVIEW_URL" ;;
    esac
```

## Capture Ladle separately

If you need the screenshots on disk for another step, add [`@visualtests/capture`](https://github.com/visualtests-dev/sdk/tree/main/packages/capture) to
your Ladle project's dev dependencies. Capture its build, then upload the resulting folder.

```yaml
- run: pnpm exec visualtests-capture install --with-deps
- run: pnpm exec ladle build
- run: pnpm exec visualtests-capture ladle build --out visualtests
- uses: visualtests-dev/action/upload@<commit-sha>
  with:
    suite: components
    path: visualtests
```

## A project in a subfolder

```yaml
- uses: visualtests-dev/action/upload@<commit-sha>
  with:
    suite: pages
    working-directory: web # screenshots in web/test-results
```

## Staging

If you were given access to the visualtests staging environment, point the action at its API:

```yaml
- uses: visualtests-dev/action/upload@<commit-sha>
  with:
    suite: pages
    api-url: https://api.staging.visualtests.dev
```

## Inputs

| Input               | Default                       | What it is                                                                                                       |
| ------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `suite`             | (required)                    | The name of this set of screenshots, such as `pages`. Each suite has its own baseline.                           |
| `path`              | `test-results`                | The folder of screenshots, relative to `working-directory`.                                                      |
| `share-rerun`       | `false`                       | Share the Playwright file, line, config, project and title for rerunning the capture.                            |
| `require-sidecars`  | `false`                       | Only upload images listed by capture metadata. Enable this for copied or renamed Playwright output.              |
| `subset`            | `false`                       | Compare only submitted screenshots. Use the same value on every shard.                                           |
| `allow-removals`    | `false`                       | Allow an intentional bulk removal. Set the same value on every shard.                                            |
| `fail-on-changes`   | `false`                       | Fail the step while the build has changes waiting for review.                                                    |
| `shard`             |                               | This job's shard, as Playwright writes it: `1/4` to `4/4`.                                                       |
| `nonce`             |                               | Joins shards that run as separate jobs (not one matrix job) into one build; include `${{ github.run_attempt }}`. |
| `timeout`           | `10`                          | Minutes to wait for the comparison. After that the step moves on and the build carries on.                       |
| `working-directory` | `.`                           | The folder to run in.                                                                                            |
| `api-url`           | `https://api.visualtests.dev` | The API origin. Defaults to `VISUALTESTS_API` when set, then the hosted API.                                     |

## Outputs

| Output         | What it is                                                                                                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `build-url`    | The page to review the build on: the pull request's page on a pull request.                                                                                                                            |
| `build-id`     | The build's id.                                                                                                                                                                                        |
| `build-number` | The build's number in this repository.                                                                                                                                                                 |
| `status`       | `passed`, `changes_requested`, `accepted`, `rejected`, `failed`, `expired`, `superseded`, `pending` (waiting for other shards), a status that's still comparing, or `error` when nothing was uploaded. |
| `changed`      | How many screenshots changed.                                                                                                                                                                          |
| `added`        | How many are new.                                                                                                                                                                                      |
| `removed`      | How many are gone.                                                                                                                                                                                     |
| `unchanged`    | How many are unchanged.                                                                                                                                                                                |

When a fork preview has no baseline, `status` is `skipped` and the build outputs are empty.

## Fork pull request previews

Use the same Visualtests step on pushes and pull requests. If your workflow has separate
upload and fork preview steps, replace them with `upload` from the pinned example.
The older Action paths still work.

1. In the public repository’s Visualtests **Settings**, enable **Allow fork PR uploads**.
   An owner or admin can do this. The GitHub App installation needs **Actions: Read-only**.
2. Copy the [fork-enabled Playwright workflow](examples/playwright-with-forks.yml), or replace
   the job's `if` and add `actions: read` as shown below. The same edits apply to the Storybook
   and Ladle examples.

```yaml
jobs:
  visual:
    if: github.actor != 'dependabot[bot]'
    permissions:
      contents: read
      id-token: write # pushes and same-repository PRs
      actions: read # check when GitHub can see the fork proof
```

Use GitHub-hosted runners on `pull_request` and keep secrets out of the job. To approve
external runs before they spend credits, select **Require approval for all external contributors**
under GitHub’s **Settings → Actions → General**.

A fork run uses a small proof artifact and uploads screenshots directly to Visualtests.
Open the PR comment to review them. The check stays neutral because the contributor controls
the screenshots. Reviewers can comment, approve or reject changes on that preview alone.
It cannot update the baseline or satisfy a required full-suite check.

Comparison counts are public. Previews use organization credits and accept one unsharded
upload per suite per run attempt. They ignore `fail-on-changes`, `allow-removals` and `nonce`.
If fork uploads are disabled, the service skips the upload after capture. Use the standard
workflow to skip the entire job, including setup and tests.

## Troubleshooting

**"Checking the story capture plan failed".** Build your stories before the Action runs.
The job summary shows the missing file, invalid setting, or unmatched filter. For filters,
[list the story IDs locally](https://github.com/visualtests-dev/sdk/tree/main/packages/capture)
before setting `include` or `exclude`.

**"This job can't get a GitHub OIDC token".** Add `id-token: write` (and `contents: read`) to the
job's or the workflow's `permissions:`, as in [Permissions](#permissions).

**“Fork preview skipped. No eligible baseline yet.”** Run the full visual suite using the same
suite name on the configured baseline branch if one is set. Otherwise, use the upstream PR base
branch. If the build needs review, approve it in Visualtests. Then rerun the PR workflow. The
skipped upload sends no screenshots.

**“Fork preview skipped. Enable Allow fork PR uploads.”** To enable uploads on a public
repository, see [Fork pull request previews](#fork-pull-request-previews).

**"This is a shallow clone".** visualtests compares with the nearest recent commit that has a
build, so it needs some history: check out with `fetch-depth: 201`.

**"No .png files under test-results".** The tests wrote no screenshots there. Check that your tests
import `test` from `@visualtests/playwright`, and that `path` (and `working-directory`) point at the
folder they write to.

**"Shard 0 is already finalized".** Two jobs uploaded the same suite as the same shard, usually the
legs of a matrix. Give each leg its own `suite`, or make them shards of one build with `shard`.

**The build is waiting for a shard.** One shard didn't upload. Make sure every shard's job runs the
action, even when its tests fail (`if: ${{ !cancelled() }}`).

**"Still comparing after 10 minute(s)".** The comparison wait includes polls, retries and
GitHub token renewal after upload. If the job runs out of time, the build
carries on and its pull request check reports the result. Raise `timeout` to wait longer.

## Other CI systems

The same upload runs anywhere with the `visualtests` command from
[`@visualtests/cli`](https://github.com/visualtests-dev/sdk).

## License

MIT
