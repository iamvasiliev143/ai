# 0018. npm releases are published from GitHub Actions with trusted publishing

Status: accepted
Date: 2026-12-05
Deciders: repository owner (decided on 2026-12-05); council: not convened — the owner decided without one
Refines: [0017](0017-distribution-through-npm.md)

## Context

[ADR 0017](0017-distribution-through-npm.md) distributes Vectora Kit as `@vectora-os/kit` and has the owner run `npm publish` by hand. That needs a logged-in npm account on the owner's machine, a manual step that can be run from the wrong commit, and a package without a provenance statement. npm supports trusted publishing: the registry trusts a named workflow of a named repository through OpenID Connect, so no npm token is stored anywhere, and every version gets a provenance statement linking it to the commit and the workflow run.

A release on GitHub can be published by an agent on the owner's instruction ([ADR 0012](0012-release-on-explicit-instruction.md)), while agents never publish to a package registry ([autonomy levels](../../../policies/autonomy-levels.md#release-on-instruction)). A workflow that publishes to npm on every GitHub Release would let an agent publish to npm.

## Options

1. **Keep `npm publish` by hand.** No CI changes; no provenance, a token or login on a personal machine, and room for publishing the wrong commit.
2. **Trusted publishing on every GitHub Release, without a gate.** Fully automatic, but an agent publishing a release would publish to npm.
3. **Trusted publishing on every GitHub Release, behind the owner's approval.** The publish job runs in a protected GitHub environment, `npm`, whose required reviewer is the owner.

## Decision

Option 3.

- `.github/workflows/publish.yml` (in the framework repository) runs when a GitHub Release is published. Its job uses the `npm` environment, which only the owner can approve, and has `id-token: write` for OIDC and nothing else beyond reading the repository.
- The job checks out the release tag, fails if the tag is not `v` plus the version in `package.json`, generates the runtime files, and runs `npm publish`; `prepublishOnly` runs `npm run check` first. Node.js 26 brings npm 12, which supports trusted publishing.
- On npm, the package `@vectora-os/kit` trusts the GitHub Actions publisher `vectora-os/kit`, workflow `publish.yml`, environment `npm`. Once a version has been published this way, the package settings require two-factor authentication and disallow tokens, so nothing else can publish.
- The workflow is part of this repository only and is not installed into projects.

## Consequences

- Releasing: merge the release, publish the GitHub Release (the owner, or an agent on the owner's instruction), then the owner approves the `npm` deployment; the version appears on npm with provenance.
- No npm token exists in GitHub or on a machine; losing the owner's GitHub or npm account is the remaining risk.
- If the approval is never given, the release exists on GitHub but not on npm; the run can be approved later or re-run.
- Changing the workflow file name or the environment name breaks the trust until it is updated on npm as well.
