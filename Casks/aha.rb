cask "aha" do
  version "0.1.26"
  sha256 "e688830dbaefc806557e6cc1642549b0b9fd368d87bcd6062f366b2b33c4b307"

  url "https://github.com/ahamica/aha-releases/releases/download/v#{version}/Aha_#{version}_aarch64.dmg"
  name "Aha"
  desc "Research workspace for people and AI agents"
  homepage "https://github.com/ahamica/aha-releases/"

  auto_updates true
  depends_on arch: :arm64

  app "Aha.app"
end
