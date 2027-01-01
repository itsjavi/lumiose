---
id: TASK-595
title: First publish of the VS Code extension to the Marketplace and Open VSX
status: To Do
assignee: []
created_date: '2026-10-25T17:09:00Z'
updated_date: '2027-01-01T22:35:49Z'
field_updated_at:
  assignee: '2026-12-22T03:56:45.504Z'
  content: '2027-01-01T22:35:49.340Z'
labels: []
dependencies:
  - TASK-594
ordinal: 587000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-594 automated the releases; publishing needs the user's one-time setup (packages/vscode/README.md, Releases), then a Lumiose release verifies it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The next Lumiose release attaches the five .vsix files to its GitHub release and the extension is installable from the Marketplace and Open VSX
- [ ] #2 After the first Open VSX version, the trusted publisher is registered and OVSX_PAT is deleted
- [x] #3 getting-started.md and the extension README drop the 'until then, build it' wording
- [ ] #4 The user created the lumiose Open VSX namespace and the OVSX_PAT secret
- [ ] #5 The user added a trusted publishing policy on the lumiose Marketplace publisher for itsjavi/lumiose and release.yml
- [ ] #6 v0.8.1's extension is published with a manual run (gh workflow run release.yml -f vscode_release=v0.8.1), since its release ran before the registry setup
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The user switched the Marketplace publisher from itsjavi to lumiose (2026-10-25): the extension ID is lumiose.lumiose-vscode, and the Open VSX namespace is lumiose.

The Marketplace job now uses trusted publishing (vsce publish --oidc) instead of Microsoft Entra ID, and the registry jobs publish the GitHub release's .vsix files, also on a manual run with vscode_release. The Marketplace's web upload takes one file, which does not fit one .vsix per platform.

Marketplace trusted publishing has not launched (2026-10-25): vsce 4's --oidc is hidden and unannounced, and the Marketplace's token exchange still answers TrustedPublishingNotSupportedException (microsoft/vscode-vsce#1275; the Marketplace team targeted the week of 2026-10-30). The Marketplace job warns until the repository variable VSCE_TRUSTED_PUBLISHING is true.

Docs (2026-10-25, the user is publishing the extension): the Editors guide (docs/guides/editors) has a VS Code section (Marketplace install, the .vsix for forks, TypeScript 7, the bundled or workspace server, takeover mode); getting started, the extension README and the STSX pages (README, type-checking) link to it, without the 'until then, build it' wording.

The Open VSX job for v0.9.1 published successfully with trusted publishing. For v0.10.0, Open VSX issued the trusted token but rejected the uploads at the Eclipse Publisher Agreement check. The VS Code Marketplace succeeded. After checking the account, rerun only the failed Open VSX job at https://github.com/itsjavi/lumiose/actions/runs/53063065662/job/164316553030.

The v0.11.0 Marketplace job published the extension. Open VSX again rejected the uploads at the Eclipse login and Publisher Agreement check. Q1 still applies. After the publishing account meets those requirements, rerun only https://github.com/itsjavi/lumiose/actions/runs/53208407740/job/164774304440. GitHub hosts the extension files on the release.
<!-- SECTION:NOTES:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T01:36:07Z

> Does the Open VSX publisher profile show a linked Eclipse account and a signed Publisher Agreement for the publishing account?
<!-- SECTION:QUESTIONS:END -->
