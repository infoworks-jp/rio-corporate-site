import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const workflow = fs.readFileSync(new URL('../.github/workflows/pages.yml', import.meta.url), 'utf8');
const lines = workflow.split('\n');
const start = lines.findIndex(line => line === '          script: |');
assert.ok(start >= 0, 'Pages deployment script must exist');
const body = [];
for (const line of lines.slice(start + 1)) {
  if (line.trim() && !line.startsWith('            ')) break;
  body.push(line.slice(12));
}
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const deploy = new AsyncFunction('context', 'github', 'core', 'process', 'setTimeout', body.join('\n'));

function scenario(statuses, artifactId = '16704084134') {
  const calls = { posts: 0, reads: 0, waits: 0 };
  const github = {
    async request(method, options) {
      if (method.startsWith('POST ')) {
        calls.posts++;
        assert.equal(options.artifact_id, 16704084134);
        assert.equal(options.pages_build_version, 'verified-commit');
        return { data: { id: 'deployment-1', page_url: 'https://rio-works.com/' } };
      }
      assert.equal(options.deployment_id, 'deployment-1');
      const status = statuses[Math.min(calls.reads++, statuses.length - 1)];
      return { data: { status } };
    }
  };
  const promise = deploy(
    { repo: { owner: 'test', repo: 'test' }, sha: 'verified-commit' },
    github,
    { getIDToken: async () => 'mock-token', setOutput() {}, info() {} },
    { env: { PAGES_ARTIFACT_ID: artifactId } },
    resolve => { calls.waits++; resolve(); }
  );
  return { promise, calls };
}

test('Pages intermediate states, including syncing_files, reach actual success', async () => {
  const states = ['deployment_queued', 'deployment_in_progress', 'syncing_files', 'purging_cdn', 'updating_pages', 'succeed'];
  const { promise, calls } = scenario(states);
  await promise;
  assert.deepEqual(calls, { posts: 1, reads: states.length, waits: states.length - 1 });
});

test('temporary or newly introduced progress states remain bounded while waiting for success', async () => {
  const { promise, calls } = scenario(['deployment_attempt_error', 'unknown_status', 'new_progress_state', 'succeed']);
  await promise;
  assert.equal(calls.reads, 4);
});

test('documented final deployment failures stop immediately', async () => {
  for (const status of ['deployment_failed', 'deployment_perms_error', 'deployment_content_failed', 'deployment_cancelled', 'deployment_lost']) {
    const { promise, calls } = scenario([status]);
    await assert.rejects(promise, error => error.message === 'Pages deployment status: ' + status);
    assert.equal(calls.reads, 1);
    assert.equal(calls.waits, 0);
  }
});

test('a deployment that never finishes still times out', async () => {
  const { promise, calls } = scenario(['syncing_files']);
  await assert.rejects(promise, /Pages deployment timed out/);
  assert.equal(calls.reads, 60);
});

test('missing or invalid upload IDs never create a deployment', async () => {
  for (const id of ['', 'not-an-artifact']) {
    const { promise, calls } = scenario(['succeed'], id);
    await assert.rejects(promise, /Missing Pages artifact ID/);
    assert.equal(calls.posts, 0);
  }
});
