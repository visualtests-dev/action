# visualtests GitHub Action

Uploads your screenshots to [visualtests](https://visualtests.dev), compares them with your
baseline, and links to the review. On pull requests, the visualtests GitHub App also adds a check and
a comment that update as the build finishes and reviewers decide.

The upload action reads screenshots from your test output. The Ladle and Storybook actions capture
a static build first. All three use the job's GitHub OIDC token and report change counts and a
review link.

> **Pin a commit.** Use a full commit SHA from
> [the `main` branch](https://github.com/visualtests-dev/action/commits/main), as in the examples
> below (`visualtests-dev/action@<commit-sha>`).

## Quick start

Add the repository to your GitHub App installation, link the installation to your organization in
Visualtests if needed, and confirm the repository appears there.

Capture screenshots in your Playwright tests with
[`@visualtests/playwright`](https://github.com/visualtests-dev/sdk), then add the action after the
tests:

```yaml
name: visual
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
  schedule:
    - cron: "0 6 * * 1" # keeps your baseline fresh

permissions:
  contents: read
  id-token: write # visualtests uploads with the job's OIDC token

jobs:
  visual:
    if: >-
      github.actor != 'dependabot[bot]' &&
      (github.event_name != 'pull_request' || github.event.pull_request.head.repo.full_name == github.repository)
    runs-on: ubuntu-latest
    container: mcr.microsoft.com/playwright:v1.66.0-noble
    steps:
      - uses: actions/checkout@v5
        with:
          fetch-depth: 201 # finds the reference build among recent commits
          persist-credentials: false
      - uses: pnpm/action-setup@v6
      - run: pnpm install --frozen-lockfile
      # Build your app and prepare any test data here. Use Playwright's webServer to start it.
      - run: pnpm exec playwright test
      - uses: visualtests-dev/action@<commit-sha>
        with:
          suite: pages
          require-sidecars: true
```

The action reads the branch, commit and pull request from the workflow, uploads only images
visualtests hasn't seen, waits for the comparison, and prints a link to the review. The job summary
shows the counts and the same link. When the build has no reference, the summary and check run
explain what the service found when the build started. Check the reported suite and ancestor count
if you expected an existing baseline.

Land the workflow on your default branch and wait for an **accepted** build for each suite. A pull
request that runs before this can report every screenshot as added. Once the baseline exists, make
one visual change on a pull request and check the review link.

The example runs on pushes to `main` and pull requests targeting `main`. If your default branch
has a different name, update both branch lists. Add any other pull request base branches you use,
such as `release`, to `pull_request.branches`.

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
open the review link from the Action's job summary.

For a project in a subdirectory such as `web/`, set `working-directory: web` on the build step
and under `with:` on the capture step. If you customized the build output, set `build-dir` relative
to that project directory.

```yaml
- run: pnpm exec storybook build
- uses: visualtests-dev/action/storybook@<commit-sha>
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
- uses: visualtests-dev/action/ladle@<commit-sha>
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

The job needs:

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
- uses: visualtests-dev/action@<commit-sha>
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
      - run: pnpm install --frozen-lockfile
      # Build your app and prepare any test data here. Use Playwright's webServer to start it.
      - run: pnpm exec playwright test --shard=${{ matrix.shard }}/${{ strategy.job-total }}
      - uses: visualtests-dev/action@<commit-sha>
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
  - uses: visualtests-dev/action@<commit-sha>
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
- uses: visualtests-dev/action@<commit-sha>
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
  uses: visualtests-dev/action@<commit-sha>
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

## Ladle stories

Add [`@visualtests/capture`](https://github.com/visualtests-dev/sdk/tree/main/packages/capture) to
your Ladle project's dev dependencies. Capture its build, then upload the resulting folder.

```yaml
- run: pnpm exec visualtests-capture install --with-deps
- run: pnpm exec ladle build
- run: pnpm exec visualtests-capture ladle build --out visualtests
- uses: visualtests-dev/action@<commit-sha>
  with:
    suite: components
    path: visualtests
```

## A project in a subfolder

```yaml
- uses: visualtests-dev/action@<commit-sha>
  with:
    suite: pages
    working-directory: web # screenshots in web/test-results
```

## Staging

If you were given access to the visualtests staging environment, point the action at its API:

```yaml
- uses: visualtests-dev/action@<commit-sha>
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

## Fork pull request previews

A Visualtests owner or admin can enable **Allow fork PR uploads** in the public
repository’s **Settings**. The Visualtests GitHub App needs **Actions: Read-only** on the
installation. In the GitHub repository’s **Settings → Actions →
General**, choose **Require approval for all external contributors** if a maintainer must
approve each external contributor workflow. Use GitHub-hosted runners.

In the starter workflow above, keep `if: github.actor != 'dependabot[bot]'` on the job
and move the repository check to the regular upload step. After capture, use these two steps.
The fork action skips pushes and same-repository pull requests.

```yaml
- uses: visualtests-dev/action@<commit-sha>
  if: github.event_name != 'pull_request' || github.event.pull_request.head.repo.full_name == github.repository
  with:
    suite: pages
    require-sidecars: true
- uses: visualtests-dev/action/fork-preview@<commit-sha>
  with:
    suite: pages
    require-sidecars: true
```

The action creates a small GitHub artifact for authentication and sends screenshots directly to
Visualtests. It needs no workflow secrets or OIDC permission. Keep the regular upload action for
pushes and same-repository pull requests.

Fork previews accept one unsharded upload per suite per run attempt, with the same screenshot and
pack limits as regular builds. Screenshots count toward the organization’s screenshot allowance
or credits. The upstream pull request gets an advisory **fork preview** check and a preview in
the sticky comment. Comparison counts are public. Fork code controls which screenshots it submits.
Signed-in reviewers can comment, approve or reject changes on that preview alone.
If a branch rule requires the regular
`Visual tests (<suite>)` check, the advisory check cannot satisfy it.

## Troubleshooting

**"Checking the story capture plan failed".** Build your stories before the Action runs.
The job summary shows the missing file, invalid setting, or unmatched filter. For filters,
[list the story IDs locally](https://github.com/visualtests-dev/sdk/tree/main/packages/capture)
before setting `include` or `exclude`.

**"This job can't get a GitHub OIDC token".** Add `id-token: write` (and `contents: read`) to the
job's or the workflow's `permissions:`, as in [Permissions](#permissions).

**"Fork PR previews are off for this repository".** The action skips fork uploads by default.
To enable them on a public repository, see [Fork pull request previews](#fork-pull-request-previews).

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
