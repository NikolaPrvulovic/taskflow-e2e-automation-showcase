/**
 * Parses the Playwright JSON report and prints a summary to stdout.
 * Usage: yarn summary
 */
import * as fs from 'fs';
import * as path from 'path';

const REPORT_PATH = path.resolve(__dirname, '../test-results/results.json');

interface Suite {
  title: string;
  suites?: Suite[];
  specs?: Spec[];
}

interface Spec {
  title: string;
  tests: Test[];
}

interface Test {
  status: 'expected' | 'unexpected' | 'flaky' | 'skipped';
  results: { status: 'passed' | 'failed' | 'timedOut' | 'skipped'; duration: number }[];
}

function countTests(suite: Suite): { passed: number; failed: number; flaky: number; skipped: number; durationMs: number } {
  let passed = 0, failed = 0, flaky = 0, skipped = 0, durationMs = 0;

  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests) {
      durationMs += test.results.reduce((sum, r) => sum + r.duration, 0);
      switch (test.status) {
        case 'expected': passed++; break;
        case 'unexpected': failed++; break;
        case 'flaky': flaky++; break;
        case 'skipped': skipped++; break;
      }
    }
  }

  for (const child of suite.suites ?? []) {
    const sub = countTests(child);
    passed += sub.passed;
    failed += sub.failed;
    flaky += sub.flaky;
    skipped += sub.skipped;
    durationMs += sub.durationMs;
  }

  return { passed, failed, flaky, skipped, durationMs };
}

if (!fs.existsSync(REPORT_PATH)) {
  console.error(`❌  Report not found: ${REPORT_PATH}`);
  console.error('   Run tests first: yarn test');
  process.exit(1);
}

const report = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf-8'));

let passed = 0, failed = 0, flaky = 0, skipped = 0, durationMs = 0;
for (const suite of report.suites ?? []) {
  const c = countTests(suite);
  passed += c.passed;
  failed += c.failed;
  flaky += c.flaky;
  skipped += c.skipped;
  durationMs += c.durationMs;
}

const total = passed + failed + flaky + skipped;
const durationS = (durationMs / 1000).toFixed(1);
const status = failed === 0 ? '✅ PASSED' : '❌ FAILED';

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('  TaskFlow Portal — Test Summary');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(`  Status   : ${status}`);
console.log(`  Total    : ${total}`);
console.log(`  ✅ Passed : ${passed}`);
console.log(`  ❌ Failed : ${failed}`);
console.log(`  ⚠  Flaky  : ${flaky}`);
console.log(`  ⏭ Skipped: ${skipped}`);
console.log(`  ⏱ Duration: ${durationS}s`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

process.exit(failed > 0 ? 1 : 0);
