cask "aha" do
  version "0.1.28"
  sha256 "66d2b2d90caaa9fe7238f3df51ff89224e0a691bd9dbaddc7fd69cc2a6da9cee"

  url "https://github.com/ahamica/aha-releases/releases/download/v#{version}/Aha_#{version}_aarch64.dmg"
  name "Aha"
  desc "Research workspace for people and AI agents"
  homepage "https://github.com/ahamica/aha-releases/"

  auto_updates true
  depends_on arch: :arm64

  app "Aha.app"
end
