import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

// The solvability test: every puzzle has its stored solution, every clue is needed and fair, every route and tour checks out.
for (const script of ['verify.mjs', 'topo-check.mjs']) {
  test(`docs/design-data/${script} passes`, () => {
    const r = spawnSync(process.execPath, [`docs/design-data/${script}`], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stdout + r.stderr);
  });
}
