import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

await mkdir('dist/vendor', { recursive: true });
await Promise.all(['index.html', 'styles.css', 'icon.svg', 'src'].map(path => cp(path, `dist/${path}`, { recursive: true })));
const runtime = 'node_modules/sql.js/dist/sql-wasm-browser';
await writeFile('dist/vendor/sql-wasm.js', `let module;\n${await readFile(`${runtime}.js`, 'utf8')}\nexport default initSqlJs;\n`);
await cp(`${runtime}.wasm`, 'dist/vendor/sql-wasm-browser.wasm');
await cp('node_modules/sql.js/LICENSE', 'dist/vendor/LICENSE');
await writeFile('dist/.nojekyll', '');
console.log('Built static site in dist/');
