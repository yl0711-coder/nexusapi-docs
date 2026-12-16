import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const workflow = fs.readFileSync(new URL('../.github/workflows/docs-quality.yml', import.meta.url), 'utf8');
const group = workflow.match(/^  group: (.+)$/m)?.[1];
const cancel = workflow.match(/^  cancel-in-progress: (.+)$/m)?.[1];

// Local expression scenarios for these string-valued github context fields.
// actionlint checks syntax; only GitHub can verify actual scheduler behavior.
function policy(event, ref, runId, attempt = '1') {
  const github = { event_name: event, ref, run_id: runId, run_attempt: attempt };
  const evaluate = source => vm.runInNewContext(source, { github }, { timeout: 100 });
  return {
    group: group.replace(/\$\{\{(.+?)\}\}/g, (_, expression) => evaluate(expression)),
    cancel: evaluate(cancel.match(/^\$\{\{(.+)\}\}$/)[1]),
  };
}

test('same PR automatic updates supersede old checks, regardless of contributor', () => {
  const first = policy('pull_request', 'refs/pull/17/merge', '101');
  const next = policy('pull_request', 'refs/pull/17/merge', '102');
  assert.equal(first.group, 'docs-quality-refs/pull/17/merge');
  assert.equal(first.group, next.group);
  assert.equal(next.cancel, true);
  assert.notEqual(first.group, policy('pull_request', 'refs/pull/18/merge', '103').group);
});

test('manual reruns do not cancel automatic PR checks or other runs', () => {
  const auto = policy('pull_request', 'refs/pull/17/merge', '101');
  const rerun = policy('pull_request', 'refs/pull/17/merge', '101', '2');
  assert.equal(rerun.group, 'docs-quality-101');
  assert.equal(rerun.cancel, false);
  assert.notEqual(rerun.group, auto.group);
  assert.notEqual(rerun.group, policy('pull_request', 'refs/pull/17/merge', '102', '2').group);
});

test('main pushes, their reruns and any future manual events remain isolated', () => {
  const first = policy('push', 'refs/heads/main', '201');
  const second = policy('push', 'refs/heads/main', '202');
  assert.notEqual(first.group, second.group);
  assert.equal(first.cancel, false);
  assert.equal(second.cancel, false);
  assert.equal(policy('push', 'refs/heads/main', '201', '2').cancel, false);
  assert.equal(policy('workflow_dispatch', 'refs/heads/main', '203').cancel, false);
});

test('triggers, quality gates, check name and deployment boundary stay intact', () => {
  const paths = [
    '**/*.mdx', 'images/**', 'docs.json', 'data/model-protocols.json',
    'scripts/**', 'brand-link.js', 'brand.css', '.github/workflows/docs-quality.yml',
  ];
  const pathLines = paths.map(p => `      - "${p}"`).join('\n');
  assert.ok(workflow.includes(`on:\n  pull_request:\n    paths:\n${pathLines}\n  push:\n    branches:\n      - main\n    paths:\n${pathLines}\n\npermissions:`));
  for (const gate of [
    'name: Validate documentation', 'contents: read', 'node-version: 22',
    'timeout-minutes: 20', 'persist-credentials: false',
    'node scripts/check-docs.mjs', 'node --test "scripts/*.test.mjs"',
    'node scripts/check-links.mjs', 'node --check brand-link.js',
    'npx --yes mint@4.2.1141 broken-links', 'npx --yes mint@4.2.1141 validate -t false',
  ]) assert.ok(workflow.includes(gate), gate);
  assert.doesNotMatch(workflow, /continue-on-error:|contents: write|pull_request_target:|workflow_dispatch:|\bgit push\b/);
});

// Isolated PR concurrency acceptance: a, revision 1.
// Isolated PR concurrency acceptance: a, revision 2.
// Isolated PR concurrency acceptance: a, revision 3.
