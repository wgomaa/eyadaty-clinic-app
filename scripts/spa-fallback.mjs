// GitHub Pages serves 404.html for unknown paths. Copying the built index.html
// there lets a deep link like /doctors/d-mona load the app instead of a 404.
import { copyFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
await copyFile(new URL('index.html', dist), new URL('404.html', dist));
console.log('spa fallback written: dist/404.html');
