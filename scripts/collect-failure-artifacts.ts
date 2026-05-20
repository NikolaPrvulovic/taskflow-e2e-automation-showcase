/**
 * Collects artifacts from failed Playwright tests and generates a structured
 * Markdown file ready to paste into an AI assistant for analysis.
 * Usage: yarn ai:failure-summary
 */
import * as fs from 'fs';
import * as path from 'path';

const REPORT_PATH = path.resolve(__dirname, '../test-results/results.json');
const ARTIFACTS_DIR = path.resolve(__dirname, '../test-results/artifacts');
const OUTPUT_PATH = path.resolve(__dirname, '../test-results/ai-failure-summary.md');

interface TestResult {
  status: string;
  error?: { message: string; stack: string };
  attachments?: { name: string; path?: string; contentType: string }[];
  duration: number;
}

interface Spec {
  title: string;
  file: string;
  tests: { status: string; results: TestResult[] }[];
}

interface Suite {
  title: string;
  file?: string;
  suites?: Suite[];
  specs?: Spec[];
}

function collectFailures(suite: Suite, failures: { spec: Spec; result: TestResult }[]): void {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests) {
      if (test.status === 'unexpected') {
        const worst = test.results.find(r => r.status !== 'passed') ?? test.results[0];
        failures.push({ spec, result: worst });
      }
    }
  }
  for (const child of suite.suites ?? []) collectFailures(child, failures);
}

if (!fs.existsSync(REPORT_PATH)) {
  console.error('❌  No report found. Run tests first: yarn test');
  process.exit(1);
}

const report = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf-8'));
const failures: { spec: Spec; result: TestResult }[] = [];
for (const suite of report.suites ?? []) collectFailures(suite, failures);

if (failures.length === 0) {
  console.log('✅  No failures found. Nothing to collect.');
  process.exit(0);
}

const lines: string[] = [
  '# Playwright Test Failure Report',
  '',
  `> Generated: ${new Date().toISOString()}`,
  `> Framework: Playwright + TypeScript`,
  `> App: TaskFlow Portal (localhost)`,
  `> Failed tests: ${failures.length}`,
  '',
  '---',
  '',
];

failures.forEach(({ spec, result }, idx) => {
  lines.push(`## Failure ${idx + 1}: ${spec.title}`);
  lines.push('');
  lines.push(`**File:** \`${spec.file ?? 'unknown'}\``);
  lines.push(`**Duration:** ${(result.duration / 1000).toFixed(1)}s`);
  lines.push('');

  if (result.error) {
    lines.push('### Error message');
    lines.push('```');
    lines.push(result.error.message?.slice(0, 1000) ?? 'No message');
    lines.push('```');
    lines.push('');
    lines.push('### Stack trace');
    lines.push('```');
    lines.push(result.error.stack?.slice(0, 2000) ?? 'No stack');
    lines.push('```');
    lines.push('');
  }

  if (result.attachments?.length) {
    lines.push('### Artifacts');
    result.attachments.forEach(att => {
      lines.push(`- **${att.name}**: \`${att.path ?? 'embedded'}\``);
    });
    lines.push('');
  }

  lines.push('### Suggested AI prompt');
  lines.push('```');
  lines.push(`You are a senior SDET reviewing a Playwright test failure.`);
  lines.push(`Test name: "${spec.title}"`);
  lines.push(`Error: ${result.error?.message?.slice(0, 300) ?? 'unknown'}`);
  lines.push('');
  lines.push('Please:');
  lines.push('1. Identify the most likely root cause.');
  lines.push('2. Suggest a specific fix or diagnostic step.');
  lines.push('3. Determine if this looks like a test issue or an app issue.');
  lines.push('4. Rate flakiness risk (low/medium/high) with rationale.');
  lines.push('```');
  lines.push('');
  lines.push('---');
  lines.push('');
});

fs.writeFileSync(OUTPUT_PATH, lines.join('\n'), 'utf-8');
console.log(`\n✅  AI failure summary written to:\n   ${OUTPUT_PATH}`);
console.log(`   Total failures captured: ${failures.length}\n`);
