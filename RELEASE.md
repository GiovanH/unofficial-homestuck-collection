# Release procedure

Notes for maintaining repository release cadence:

1. Update version number in `package.json`. (Must at least bump patch version.)
2. Merge update into develop (for prerelease) or main (for full release) to trigger build workflow.
3. Write release notes on the draft release the workflow created, but don't publish it yet.
4. Add those notes to `metainfo.xml` and merge to the branch you're releasing: `make metainfo-release TAG=v2.8.1`, or the `Add release to metainfo` workflow. Trim the GitHub boilerplate.
5. Publish the draft release. The tag is cut from the branch tip now, so it carries its own notes.
6. Flathub's bot opens a pull request updating both the tarball and the tagged metadata. Nothing else to do.
