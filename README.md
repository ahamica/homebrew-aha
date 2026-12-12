# Aha for Mac

Install [Aha](https://github.com/ahamica/aha-releases) on an Apple Silicon Mac with Homebrew 7.
For a fresh installation, review the [cask](Casks/aha.rb) and run

```bash
brew tap ahamica/aha
brew trust --cask ahamica/aha/aha
brew install --cask ahamica/aha/aha
```

This grants Homebrew trust only for the Aha cask. Homebrew checks the installer’s SHA-256 and places Aha in Applications.

**First launch** — The current app is ad-hoc signed and has yet to be notarized by Apple. Gatekeeper may block it. See [Apple’s guidance](https://support.apple.com/en-us/102445).

**Already installed?** Use **Settings → General → Aha updates** in Aha. The built-in updater handles subsequent versions. You can also [download the DMG directly](https://github.com/ahamica/aha-releases/releases/latest).

## Maintaining the tap

The [update workflow](https://github.com/ahamica/homebrew-aha/actions/workflows/update.yml) checks the latest stable release hourly and can be run manually. It verifies the release publisher, installer URL and downloaded checksum before updating the cask. If GitHub pauses scheduled runs after inactivity, re-enable the workflow in Actions.

Run `node --test` to test the update logic locally.
