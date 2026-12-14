#!/bin/bash
# Usage: ./publish.sh <github-username> [repo-name]
# Example: ./publish.sh Rohith399 REDHATBOB
# Pushes this project to https://github.com/<user>/<repo> (default repo: rhel-quest).
# Create the repo first at https://github.com/new (Public, no README).
set -euo pipefail

USER_NAME="${1:?Usage: ./publish.sh <github-username> [repo-name]}"
REPO="${2:-rhel-quest}"
if [[ ! "$USER_NAME" =~ ^[A-Za-z0-9-]+$ ]] || [[ ! "$REPO" =~ ^[A-Za-z0-9._-]+$ ]]; then
  echo "Invalid GitHub username or repository name" >&2
  exit 1
fi

cd "$(dirname "$0")"
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/${USER_NAME}/${REPO}.git"
git push -u origin main

echo ""
echo "Pushed. Now enable Pages: https://github.com/${USER_NAME}/${REPO}/settings/pages"
echo "Set Source = GitHub Actions. After ~1 minute your game is live at:"
echo "https://${USER_NAME}.github.io/${REPO}/"
