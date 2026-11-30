import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

const [html, css, license, bundle] = await Promise.all([
  readFile('index.html', 'utf8'),
  readFile('style.css', 'utf8'),
  readFile('node_modules/three/LICENSE', 'utf8'),
  build({
    entryPoints: ['scene.js'],
    bundle: true,
    minify: true,
    write: false,
    format: 'iife',
    target: ['chrome110', 'firefox115', 'safari16.4'],
    loader: { '.glsl': 'text', '.jpg':'dataurl', '.png':'dataurl', '.glb':'binary' },
  }),
]);

const page = html
  .replace('<!-- STYLE -->', () => '<style>\n' + css + '\n</style>')
  .replace('<!-- SCRIPT -->', () => '<script>\n' + bundle.outputFiles[0].text + '</script>');

await mkdir('dist', { recursive: true });
await writeFile('dist/index.html', '<!--\nThree.js\n' + license.trim() + '\n-->\n' + page);
