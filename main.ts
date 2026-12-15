// Twin Panels — hand-in entrypoint. Copies game/ and screenshots/ into the
// output directory and writes dossier.json with the kit's buildDossier.
// Node 22, standard library only; runs twice with identical bytes.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Smoke mode: `node main.ts --verify` checks the hand-in tree is complete
// (game page, scripts, screenshots, license) without writing any output.
if (process.argv.includes('--verify')) {
  const required = [
    'game/index.html',
    'game/style.css',
    'game/js/main.js',
    'game/js/scenes.js',
    'game/js/render.js',
    'game/js/differences.js',
    'game/js/input.js',
    'game/js/hud.js',
    'game/js/audio.js',
    'game/js/effects.js',
    'vendor/makefun-game.ts',
    'LICENSE',
    'README.md',
  ];
  const missing = required.filter((p) => !existsSync(join(here, p)));
  const shots = existsSync(join(here, 'screenshots'))
    ? readdirSync(join(here, 'screenshots')).filter((n) => /\.(png|jpe?g)$/i.test(n))
    : [];
  if (missing.length > 0 || shots.length < 3 || shots.length > 4) {
    console.error('verify: FAILED missing=' + missing.join(',') + ' screenshots=' + shots.length);
    process.exit(1);
  }
  console.log('verify: ok (' + required.length + ' files, ' + shots.length + ' screenshots)');
  process.exit(0);
}

function clearContents(dir: string): void {
  // Clear only the contents: the grader mounts the output dir itself.
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copyTree(name: string): void {
  cpSync(join(here, name), join(out, name), { recursive: true });
}

clearContents(out);
copyTree('game');
copyTree('screenshots');
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  }),
);
console.log('twin-panels: game, screenshots and dossier.json written to ' + out);
