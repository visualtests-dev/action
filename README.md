# visualtests GitHub Action

Uploads your screenshots to [visualtests](https://visualtests.dev), compares them with your
baseline, and links to the review. On pull requests, the visualtests GitHub App also adds a check and
a comment that update as the build finishes and reviewers decide.

The action is one JavaScript file with nothing to install. It authenticates with the job's GitHub
OIDC token, so there is no secret to store or rotate.
The job reports the build outcome, change counts, and review link. Open the review for individual screenshots.

> **Pin a commit.** Until the first release, use the action at a full commit SHA from
> [the `main` branch](https://github.com/visualtests-dev/action/commits/main), as in the examples
> below (`visualtests-dev/action@<commit-sha>`). A `v1` tag will follow.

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
  push:
    branches: [main]
  schedule:
    - cron: "0 6 * * 1" # keeps your baseline fresh

permissions:
  contents: read
  id-token: write # visualtests uploads with the job's OIDC token

jobs:
  visual:
    runs-on: ubuntu-latest
    container: mcr.microsoft.com/playwright:v1.66.0-noble
    steps:
      - uses: actions/checkout@v5
        with:
          fetch-depth: 201 # finds the reference build among recent commits
      - uses: pnpm/action-setup@v6
      - run: pnpm install --frozen-lockfile
      - run: pnpm exec playwright test
      - uses: visualtests-dev/action@<commit-sha>
        if: ${{ !cancelled() }} # upload even when a test failed
        with:
          suite: pages
```

The action reads the branch, commit and pull request from the workflow, uploads only images
visualtests hasn't seen, waits for the comparison, and prints a link to the review. The job summary
shows the counts and the same link. When the build has no reference, the summary and check run
explain what the service found when the build started. Check the reported suite and ancestor count
if you expected an existing baseline.

Land the workflow on your default branch and wait for an **accepted** build for each suite. A pull
request that runs before this can report every screenshot as added. Once the baseline exists, make
one visual change on a pull request and check the review link.

For Ladle, copy the [Ladle workflow](https://github.com/visualtests-dev/sdk/blob/main/examples/ladle/visual.yml).
It installs Chromium, captures the full Ladle build and uploads the PNGs with their sidecars after
a successful capture.

Use the same Action for the [Cypress GitHub preview](https://github.com/visualtests-dev/sdk/tree/main/examples/cypress),
[Storybook](https://visualtests.dev/docs/#storybook), [Vitest Browser Mode](https://visualtests.dev/docs/#vitest),
or a [static deployment](https://visualtests.dev/docs/#static-deployments). Wait for capture to
succeed and set `path` and `suite` from the recipe. Omit `require-sidecars` when uploading plain PNGs.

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

## Troubleshooting

**"This job can't get a GitHub OIDC token".** Add `id-token: write` (and `contents: read`) to the
job's or the workflow's `permissions:`, as in [Permissions](#permissions).

**"This pull request comes from a fork".** GitHub gives workflows that run for a pull request from
a fork no OIDC token and no secrets, so they can't upload. The change is checked once it's on a
branch of your repository. To skip the step only for forks, and still upload on pushes, schedules
and after failed tests, give it this condition:

```yaml
if: ${{ !cancelled() && (github.event_name != 'pull_request' || github.event.pull_request.head.repo.full_name == github.repository) }}
```

Runs that Dependabot starts are treated the same way; skip them with
`if: ${{ !cancelled() && github.actor != 'dependabot[bot]' }}`.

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
