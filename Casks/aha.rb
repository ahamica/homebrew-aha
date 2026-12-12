cask "aha" do
  version "0.1.27"
  sha256 "ea7babf0850889230dfb13be9232d86597b264a60725c1093a245c7e4992621a"

  url "https://github.com/ahamica/aha-releases/releases/download/v#{version}/Aha_#{version}_aarch64.dmg"
  name "Aha"
  desc "Research workspace for people and AI agents"
  homepage "https://github.com/ahamica/aha-releases/"

  auto_updates true
  depends_on arch: :arm64

  app "Aha.app"
end
