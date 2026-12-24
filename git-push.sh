#!/usr/bin/env bash
# Pushes this project to GitHub.   Run:  bash git-push.sh
#   Enter        -> goes to a NEW branch (v21, v22, v23 ...). main is not touched. You merge it on GitHub.
#   type main    -> goes straight to main.
# It never uses --force, so nothing on GitHub can be wiped by this script.
cd "$(dirname "$0")" || exit 1
FIRST=21          # number of the first branch, when there is none yet
stop(){ echo; echo "STOPPED: $1"; exit 1; }

command -v git >/dev/null || stop "Git is missing. Run: pkg install git"
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || stop "this folder is not a git project."
git remote get-url origin >/dev/null 2>&1 || stop "no GitHub address is set (git remote add origin ...)."
[ -d "$(git rev-parse --git-path rebase-merge)" ] || [ -f "$(git rev-parse --git-path MERGE_HEAD)" ] && stop "an earlier merge is not finished. Run: git status"
git config http.postBuffer 52428800

# files that must not go to GitHub
touch .gitignore
[ -n "$(tail -c1 .gitignore)" ] && echo >> .gitignore
for x in ".github/workflows/" "SKA_Backup_*.json" "*.jks" "*.keystore" "*.zip" "*.apk" "src-locked/" "capacitor.config.json.open"; do
  grep -qxF "$x" .gitignore || echo "$x" >> .gitignore
done

echo "Checking GitHub..."
git fetch --quiet origin || stop "GitHub could not be reached. Check the internet and your GitHub login."
NOW=$(git symbolic-ref --short -q HEAD) || stop "you are not on a branch. Run: git switch main"
ONLINE=$(git ls-remote --heads origin | sed 's#.*refs/heads/##')
LAST=$( { echo "$ONLINE"; git for-each-ref --format='%(refname:short)' refs/heads; } | sed -n 's/^v\([0-9][0-9]*\)$/\1/p' | sort -n | tail -1)
NEW="v$(( ${LAST:-$((FIRST-1))} + 1 ))"
# a branch from an earlier try that never reached GitHub is used again
if echo "$NOW" | grep -qE '^v[0-9]+$' && ! echo "$ONLINE" | grep -qxF "$NOW"; then NEW=$NOW; fi

git add -A
echo
echo "Changed files:"
git diff --cached --stat | tail -15
CHANGED=1; git diff --cached --quiet && CHANGED=0
ONWEB=0; [ -n "$(git branch -r --contains HEAD 2>/dev/null)" ] && ONWEB=1
if [ $CHANGED = 0 ] && [ $ONWEB = 1 ] && git merge-base --is-ancestor HEAD origin/main 2>/dev/null; then
  echo "  none"; echo; echo "Everything is already on GitHub. Nothing to push."; exit 0
fi
[ $CHANGED = 0 ] && echo "  none (but there are saved changes that are not in main yet)"

echo
echo "Press Enter  -> push to the new branch  $NEW"
echo "Type main    -> push straight to main"
printf "Your choice: "; read -r WHERE || stop "no answer."
case "$WHERE" in
  "") [ $CHANGED = 0 ] && [ $ONWEB = 1 ] && { echo; echo "These changes are already on GitHub in the branch $NOW. A new branch is not needed."; exit 0; }
      GO=$NEW ;;
  main|MAIN|Main) GO=main ;;
  *) stop "type main, or only press Enter. Nothing was pushed." ;;
esac

if [ $CHANGED = 1 ]; then
  printf "What did you change? (Enter = \"%s update\"): " "$NEW"; read -r MSG
  git commit --quiet -m "${MSG:-$NEW update}" || stop "the changes could not be saved (git commit)."
fi

if [ "$GO" = main ]; then
  # take in what was merged on GitHub, so that nothing there is lost
  if git rev-parse -q --verify origin/main >/dev/null && ! git merge-base --is-ancestor origin/main HEAD; then
    git merge --quiet --no-edit origin/main || { git merge --abort; stop "main on GitHub has other changes in the same lines. Push to a new branch instead (press Enter) and merge it on GitHub."; }
  fi
  git push origin HEAD:main || stop "GitHub did not accept it. Nothing was changed there. Send me the lines above."
  echo; echo "DONE: pushed to main."
  exit 0
fi

if [ "$NOW" != "$GO" ]; then git switch --quiet -c "$GO" || stop "the branch $GO could not be made."; fi
git push -u origin "$GO" || stop "GitHub did not accept it. Nothing was changed there. Send me the lines above."
WEB=$(git remote get-url origin | sed -E 's#^git@([^:]+):#https://\1/#; s#^https://[^/@]*@#https://#; s#\.git$##')
echo
echo "DONE: pushed to the branch $GO. main is not changed."
echo "To merge it, open this page and press \"Create pull request\", then \"Merge\":"
echo "  $WEB/compare/main...$GO?expand=1"
