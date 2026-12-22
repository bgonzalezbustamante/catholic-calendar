# Release checklist

Each release has a version and a codename, such as `v0.1.0-beta.2` “Ivory Delta”. Development happens on a branch with an open pull request; production and npm stay untouched until the release is confirmed.

The npm package has its own version line. The repository keeps its target and raises the counter (`0.1.0-beta.2`, `0.1.0-beta.3`), while each beta of the package takes the next minor (`0.2.0-beta.1`, `0.3.0-beta.1`). Publish the package only when the engine or its README has changed, and name its version in the `CHANGELOG.md` entry it ships with; `npm run check:package` fails otherwise.

## During development

- Keep `[skip netlify]` in the pull request title and in commit messages so Netlify builds no Deploy Previews.
- Keep the release entry in `lib/releases.ts` at `status: 'In development'` with no `releasedOn`.
- Record changes under `## [Unreleased]` in `CHANGELOG.md`.
- Read the Next.js release notes as well as `npm audit`: a published advisory can take days to reach the npm database.
- Before merging a Dependabot pull request that changes `next`, `react` or `react-dom`, remove `[skip netlify]` from its title so that the fix reaches production.

## Before merging

1. Run the full validation suite and confirm CI passes on Node 22, 24 and 26:

   ```bash
   npm run check
   npm run check:package
   npm run build
   npm audit --omit=dev
   ```

2. Set the release date (ISO, `YYYY-MM-DD`) in three places:
   - `lib/releases.ts`: `status: 'Released'` and `releasedOn`;
   - `CHANGELOG.md`: rename `## [Unreleased]` to `## [x.y.z] — Codename — YYYY-MM-DD` and update the compare links at the end;
   - `README.md`: the “Current published release” line, removing the “In development” line.

   `tests/releases.test.ts` fails if the release date and the CHANGELOG heading disagree.

3. Update the README sentence on npm channels if the channel changes.
4. **Remove `[skip netlify]` from the pull request title**, or edit the merge commit message. GitHub uses the title in the merge commit, and Netlify would otherwise skip the production deploy.

## After merging

1. Tag the merge commit and create a GitHub pre-release:

   ```bash
   git tag -a v0.1.0-beta.3 -m 'v0.1.0-beta.3 "Spring Monolith"' <merge-commit>
   git push origin v0.1.0-beta.3
   gh release create v0.1.0-beta.3 --prerelease --title 'v0.1.0-beta.3 "Spring Monolith"' --notes-file <notes>
   ```

2. Check the npm login. Sessions expire, and an expired one makes `npm publish` fail with a misleading 404. Run `npm login` if this prints an error:

   ```bash
   npm whoami
   ```

3. Publish the package from the release tag, so that the commit npm records (`gitHead`) matches the release. `prepack` rebuilds `dist/` first. Pass `--tag beta` explicitly, because npm can ignore `publishConfig.tag`:

   ```bash
   git switch --detach v0.1.0-beta.3
   npm ci
   cd packages/catholic-calendar
   npm publish --tag beta
   ```

4. Point `latest` at the new version. Until the first stable release `latest` follows the newest beta, so a plain `npm install` does not resolve to an older one; from 1.0.0 on it points only at stable versions:

   ```bash
   npm dist-tag add @bgonzalezbustamante/catholic-calendar@0.2.0-beta.1 latest
   npm view @bgonzalezbustamante/catholic-calendar dist-tags
   ```

5. Return to `main` with `git switch main`.
6. Check the production site after Netlify deploys, including the Node version in the deploy log, which follows `.nvmrc`.

## Optional

- Publish from GitHub Actions with npm trusted publishing to add provenance attestations.
