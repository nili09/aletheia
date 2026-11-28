/**
 * Builds the source archive the app offers to the people it is served to.
 *
 * Aletheia links the Swiss Ephemeris, which is under the AGPL. Section 13 says that anyone
 * who uses the app over a network may have its Corresponding Source. The repository is
 * private, so the app carries the source itself: this writes an archive of the commit that
 * is being deployed into the built site, and the app links to it.
 *
 * The archive is `git archive` of HEAD, so it is exactly the tree that produced the build.
 * The Swiss Ephemeris C sources are not in this repository — the WebAssembly build clones
 * them at a pinned commit — so SOURCE.md beside the archive names that commit and where to
 * get it, which is what section 6 allows.
 *
 * Not legal advice; it is the standard shape, and it closes the gap that a private
 * repository serving a public app would otherwise leave open.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const outDir = join(root, 'apps/web/public/source');

function git(...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
}

function main() {
  let commit = 'unknown';
  let archived = false;
  mkdirSync(outDir, { recursive: true });

  try {
    commit = git('rev-parse', 'HEAD');
    execFileSync('git', ['archive', '--format=tar.gz', `--prefix=aletheia-${commit.slice(0, 12)}/`, '-o', join(outDir, 'aletheia-source.tar.gz'), 'HEAD'], {
      cwd: root,
    });
    archived = true;
  } catch (err) {
    // A build from a tree that is not a git checkout still has to produce something honest.
    console.warn(`source archive: could not run git archive (${err.message}); writing the notice only`);
  }

  let swisseph = 'see packages/engine/wasm/swisseph.lock.json in the archive';
  try {
    const lock = JSON.parse(execFileSync('git', ['show', 'HEAD:packages/engine/wasm/swisseph.lock.json'], { cwd: root, encoding: 'utf8' }));
    const pinned = lock.swisseph ?? lock.upstream ?? lock;
    swisseph = JSON.stringify(pinned, null, 2);
  } catch {
    /* fall back to the pointer above */
  }

  writeFileSync(
    join(outDir, 'SOURCE.md'),
    `# Source

Aletheia is built on the Swiss Ephemeris, which is licensed under the GNU Affero General
Public License, version 3. Under section 13, anyone this app is served to over a network
may have its Corresponding Source. This is it.

- Commit built: \`${commit}\`
${archived ? '- Archive: [aletheia-source.tar.gz](./aletheia-source.tar.gz)\n' : '- Archive: not produced by this build.\n'}
The Swiss Ephemeris C sources are not inside the archive. The WebAssembly build fetches
them at a pinned upstream commit, recorded here and in \`packages/engine/wasm/swisseph.lock.json\`:

\`\`\`json
${swisseph}
\`\`\`

Upstream: <https://github.com/aloistr/swisseph>. The licence text is in \`LICENSE\` in the
archive. A \`NOTICES.md\` listing every third-party component and its licence is still
outstanding; until it exists, the dependency list is \`package.json\` and the lockfile, both
in the archive.
`,
    'utf8',
  );

  console.log(`source archive: ${archived ? 'written' : 'notice only'} for ${commit.slice(0, 12)} → ${dirname(join(outDir, 'SOURCE.md'))}`);
}

main();
