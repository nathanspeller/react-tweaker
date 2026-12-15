#!/bin/sh
# Context for the /tweak command: makes sure react-tweaker is installed in the
# current project, then lists source files so the agent can skip searching.
if [ ! -f package.json ]; then
  echo "react-tweaker: no package.json in $(pwd); install it in the app's folder."
elif grep -q '"react-tweaker"' package.json; then
  echo "react-tweaker: installed"
else
  if [ -f pnpm-lock.yaml ]; then cmd="pnpm add -D"
  elif [ -f yarn.lock ]; then cmd="yarn add -D"
  elif [ -f bun.lockb ] || [ -f bun.lock ]; then cmd="bun add -d"
  else cmd="npm i -D"; fi
  if $cmd github:nathanspeller/react-tweaker >/dev/null 2>&1; then
    echo "react-tweaker: just installed with $cmd"
  else
    echo "react-tweaker: install FAILED; run: $cmd github:nathanspeller/react-tweaker"
  fi
fi
echo "Source files:"
{ git ls-files 2>/dev/null || find . -path ./node_modules -prune -o -type f -print; } \
  | grep -E '\.(jsx?|tsx?|css|scss|sass|less)$' \
  | grep -vE '(^|/)(node_modules|dist|build|\.next|out|coverage)/|\.(test|spec|stories)\.|\.d\.ts$|config\.' \
  | sed 's|^\./||' | head -150
