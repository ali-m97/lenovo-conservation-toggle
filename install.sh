#!/usr/bin/env bash
set -euo pipefail

UUID="lenovo-conservation-toggle@mirabbasi"
SRC_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "[1/4] Installing helper to /usr/libexec (root)..."
sudo install -m 0755 "$SRC_DIR/helper/lenovo-conservation-toggle" /usr/libexec/lenovo-conservation-toggle

echo "[2/4] Installing polkit policy (root)..."
sudo install -m 0644 "$SRC_DIR/polkit/mirabbasi.conservation.policy" /usr/share/polkit-1/actions/mirabbasi.conservation.policy

echo "    (Optional) To allow passwordless toggling for wheel users:"
echo "    sudo install -m 0644 $SRC_DIR/polkit/90-lenovo-conservation.rules.example /etc/polkit-1/rules.d/90-lenovo-conservation.rules"

echo "[3/4] Installing GNOME extension to ~/.local/share/gnome-shell/extensions/$UUID ..."
mkdir -p "$HOME/.local/share/gnome-shell/extensions/$UUID"
install -m 0644 "$SRC_DIR/extension/metadata.json" "$HOME/.local/share/gnome-shell/extensions/$UUID/metadata.json"
install -m 0644 "$SRC_DIR/extension/stylesheet.css" "$HOME/.local/share/gnome-shell/extensions/$UUID/stylesheet.css"
install -m 0644 "$SRC_DIR/extension/extension.js" "$HOME/.local/share/gnome-shell/extensions/$UUID/extension.js"

echo "[4/4] Reloading GNOME Shell..."
if command -v gnome-extensions >/dev/null 2>&1; then
  gnome-extensions enable "$UUID" || true
fi
echo "Done. If it doesn't appear immediately, log out/in or run: Alt+F2, type r, Enter (on Xorg)."

echo "You can test the helper with:"
echo "  pkexec /usr/libexec/lenovo-conservation-toggle set 1  # enable (~60%)"
echo "  pkexec /usr/libexec/lenovo-conservation-toggle set 0  # disable (100%)"
