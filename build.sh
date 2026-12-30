set -e
mkdir -p dist
cp style.css index.html dist/
./node_modules/.bin/esbuild main.tsx --bundle --minify --legal-comments=external --outfile=dist/main.js
