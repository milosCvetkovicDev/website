// Tests for .github/workflows/live-check.yml. Run with `pnpm test:scripts` (node:test).
//
// A promotion in Vercel moves the live site to a commit that need not be main's newest, while
// GitHub gives a repository_dispatch run main's newest commit as github.sha. These tests pin what
// keeps such a run about the promoted commit, so that a later edit cannot quietly undo it:
//   - Vercel's promotion event starts the workflow, beside the triggers it already had, and the
//     job's `if` admits it while still skipping previews and failed deployments;
//   - the run's name, the checkout and the issue a failure files all take the commit from the
//     event's payload, and github.sha only when the payload has none;
//   - the payload reaches the shell through `env:`, never as text pasted into a script;
//   - the step that checks the site has no condition of its own, and a failure files an issue on
//     every event but a manual run.
// The action pins are left out: Dependabot moves them.
//
// The repository has no YAML parser at the root, and the workflow is plain enough to split by
// indentation, as docs-drift-workflow.test.mjs does: triggers at two spaces under `on:`, the job's
// keys at four, steps at `      - name:` with their keys at eight and their inputs at ten.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WORKFLOW = readFileSync(join(ROOT, '.github/workflows/live-check.yml'), 'utf8').replace(
  /\r\n/g,
  '\n',
);
const COMMIT = '${{ github.event.client_payload.git.sha || github.sha }}';

/**
 * The value, failing the test that asked for it when it is missing.
 *
 * @template T
 * @param {T | null | undefined} value
 * @param {string} what
 * @returns {NonNullable<T>}
 */
function found(value, what) {
  assert.ok(value !== null && value !== undefined, `${what} not found`);
  return /** @type {NonNullable<T>} */ (value);
}

/**
 * Every value a key has at the given indentation: the rest of its line, then the deeper lines
 * under it.
 *
 * @param {string} text
 * @param {number} indent
 * @param {string} key
 * @returns {string[]}
 */
function values(text, indent, key) {
  const pattern = `^ {${indent}}${key}:(.*(?:\\n(?: {${indent + 1},}.*)?)*)`;
  return [...text.matchAll(new RegExp(pattern, 'gm'))].map((match) => match[1].trim());
}

/**
 * The one value a key has at the given indentation.
 *
 * @param {string} text
 * @param {number} indent
 * @param {string} key
 */
function value(text, indent, key) {
  const all = values(text, indent, key);
  assert.equal(all.length, 1, `"${key}" is set ${all.length} times at ${indent} spaces, not once`);
  return all[0];
}

/**
 * A step of the job by its name, as text.
 *
 * @param {string} name
 */
function step(name) {
  const all = WORKFLOW.split(/\n(?= {6}- )/).slice(1);
  return found(
    all.find((text) => text.startsWith(`      - name: ${name}\n`)),
    `the step "${name}"`,
  );
}

/**
 * The lines under one of a step's keys, such as `with` or `env`, as text.
 *
 * @param {string} text
 * @param {string} key
 */
const under = (text, key) => `          ${value(text, 8, key)}`;

/**
 * The value of an expression made of `github.` lookups, quoted strings, `==`, `!=`, `&&`, `||` and
 * parentheses. Anything else throws. As on GitHub, a missing property is null, null equals
 * the empty string, strings compare without case, and `&&` and `||` return one of their operands.
 *
 * @param {string} expression
 * @param {Record<string, unknown>} github
 * @returns {unknown}
 */
function evaluate(expression, github) {
  const tokens = expression.match(/github(?:\.\w+)+|'[^']*'|[=!]=|&&|\|\||[()]|\S/g) ?? [];
  let next = 0;
  /** @param {string} token */
  const take = (token) => {
    if (tokens[next] !== token) return false;
    next += 1;
    return true;
  };

  /** @returns {unknown} */
  const operand = () => {
    if (take('(')) {
      const inner = either();
      assert.ok(take(')'), `no ")" at token ${next} of: ${expression}`);
      return inner;
    }
    const token = tokens[next] ?? 'the end';
    next += 1;
    if (/^'.*'$/.test(token)) return token.slice(1, -1);
    assert.match(token, /^github\./, `cannot evaluate "${token}" in: ${expression}`);
    /** @type {any} */
    let result = github;
    for (const key of token.split('.').slice(1)) result = result?.[key] ?? null;
    return result;
  };
  const comparison = () => {
    const left = operand();
    const equal = take('==');
    if (!equal && !take('!=')) return left;
    const right = operand();
    /** @param {unknown} side */
    const fold = (side) => (typeof side === 'string' ? side.toLowerCase() : (side ?? ''));
    return (fold(left) === fold(right)) === equal;
  };
  const both = () => {
    let result = comparison();
    while (take('&&')) {
      const right = comparison();
      result = result && right;
    }
    return result;
  };
  /** @returns {unknown} */
  const either = () => {
    let result = both();
    while (take('||')) {
      const right = both();
      result = result || right;
    }
    return result;
  };

  const result = either();
  assert.equal(next, tokens.length, `cannot evaluate "${tokens[next]}" in: ${expression}`);
  return result;
}

/**
 * A workflow value with each `${{ }}` in it evaluated.
 *
 * @param {string} text
 * @param {Record<string, unknown>} github
 */
const render = (text, github) =>
  text.replace(/\$\{\{(.*?)\}\}/g, (_, expression) => String(evaluate(expression, github) ?? ''));

/**
 * @param {string} state
 * @param {string} environment
 */
const status = (state, environment) => ({
  event_name: 'deployment_status',
  sha: 'deployed',
  event: { deployment_status: { state }, deployment: { environment } },
});
const PROMOTION = {
  event_name: 'repository_dispatch',
  sha: 'newest-on-main',
  event: { action: 'vercel.deployment.promoted', client_payload: { git: { sha: 'promoted' } } },
};
const SCHEDULE = { event_name: 'schedule', sha: 'newest-on-main', event: {} };
const DISPATCH = { event_name: 'workflow_dispatch', sha: 'chosen', event: { inputs: null } };

describe('when the live check runs', () => {
  const triggers = () => `  ${value(WORKFLOW, 0, 'on')}`;

  it('starts on a promotion, and on nothing else sent to repository_dispatch', () => {
    assert.equal(
      value(triggers(), 2, 'repository_dispatch'),
      'types: [vercel.deployment.promoted]',
    );
  });

  it('keeps the triggers it had', () => {
    for (const trigger of ['deployment_status', 'schedule', 'workflow_dispatch']) {
      value(triggers(), 2, trigger);
    }
  });

  it('runs once a day', () => {
    assert.equal(value(triggers(), 2, 'schedule'), "- cron: '23 6 * * *'");
  });

  it('runs the job for a promotion, a production deployment, the schedule and a dispatch', () => {
    const condition = value(WORKFLOW, 4, 'if').replace(/^>-\n/, '');
    /** @type {[string, Record<string, unknown>, boolean][]} */
    const cases = [
      ['a promotion', PROMOTION, true],
      ['the schedule', SCHEDULE, true],
      ['a dispatch', DISPATCH, true],
      ['a successful Production status', status('success', 'Production'), true],
      ['a successful Preview status', status('success', 'Preview'), false],
      ['a failed Production status', status('failure', 'Production'), false],
      ['a pending Production status', status('pending', 'Production'), false],
      ['a Production status in error', status('error', 'Production'), false],
      ['a Production status in progress', status('in_progress', 'Production'), false],
      ['a successful status of another environment', status('success', 'Staging'), false],
    ];
    for (const [name, github, runs] of cases) {
      assert.equal(Boolean(evaluate(condition, github)), runs, name);
    }
  });

  it('checks the site on every one of those runs, and fails when the check does', () => {
    const check = step('Check the live site');
    assert.match(value(check, 8, 'run'), /playwright test --config playwright\.live\.config\.ts$/);
    assert.deepEqual(values(check, 8, 'if'), []);
    assert.deepEqual(values(WORKFLOW, 8, 'continue-on-error'), []);
    assert.deepEqual(values(WORKFLOW, 4, 'continue-on-error'), []);
  });
});

describe('the commit a run is about', () => {
  it('is the promoted one on a promotion, and the one GitHub gives the run otherwise', () => {
    assert.equal(render(COMMIT, PROMOTION), 'promoted');
    assert.equal(render(COMMIT, status('success', 'Production')), 'deployed');
    assert.equal(render(COMMIT, SCHEDULE), 'newest-on-main');
    assert.equal(render(COMMIT, DISPATCH), 'chosen');
  });

  it("is main's newest when a promotion's payload names none", () => {
    for (const client_payload of [null, {}, { git: null }, { git: { sha: '' } }]) {
      const github = { ...PROMOTION, event: { ...PROMOTION.event, client_payload } };
      assert.equal(render(COMMIT, github), 'newest-on-main');
    }
  });

  it('is in the name of the run', () => {
    assert.equal(value(WORKFLOW, 0, 'run-name'), `Live check ${COMMIT}`);
  });

  it('is the one checked out', () => {
    assert.equal(WORKFLOW.split('uses: actions/checkout@').length - 1, 1);
    assert.equal(value(under(step('Checkout'), 'with'), 10, 'ref'), COMMIT);
  });

  it('is named in the issue a failure files, through the environment', () => {
    const issue = step('Open or update an issue');
    assert.equal(value(under(issue, 'env'), 10, 'CHECKED_SHA'), COMMIT);
    assert.match(
      value(issue, 8, 'run'),
      /^ *body="The live check failed on \$CHECKED_SHA \(the specs are that commit's own\): /m,
    );
  });

  it('files that issue on every event but a manual run', () => {
    assert.equal(
      value(step('Open or update an issue'), 8, 'if'),
      "${{ failure() && github.event_name != 'workflow_dispatch' }}",
    );
  });

  it('is never read from $GITHUB_SHA', () => {
    const lines = WORKFLOW.split('\n').filter((line) => /\$\{?GITHUB_SHA/.test(line));
    assert.deepEqual(lines, []);
  });

  it('never reaches a script as pasted text', () => {
    const scripts = values(WORKFLOW, 8, 'run');
    assert.ok(scripts.length > 0, 'no run: found');
    assert.equal(scripts.length, WORKFLOW.match(/^[ -]*run:/gm)?.length, 'a run: not at 8 spaces');
    for (const script of scripts) assert.doesNotMatch(script, /\$\{\{/);
  });
});

describe('the evaluator these tests use', () => {
  it('takes a missing property for the empty string, as GitHub does', () => {
    assert.equal(evaluate("github.event.client_payload.git.ref == ''", SCHEDULE), true);
    assert.equal(evaluate("github.event.client_payload.git.ref != ''", SCHEDULE), false);
    assert.equal(evaluate("github.event.client_payload.git.sha == ''", PROMOTION), false);
  });

  it('fails on anything it does not understand', () => {
    for (const expression of [
      '',
      'failure()',
      "github.ref == 'a' github.sha",
      "!github.ref || github.sha == 'a'",
      "(github.ref == 'a'",
      "github.ref == 'a",
      'github.event_name > 1',
      "contains(github.ref, 'a')",
    ]) {
      assert.throws(() => evaluate(expression, SCHEDULE), assert.AssertionError, expression);
    }
  });
});
