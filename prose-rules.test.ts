import { expect, test } from "bun:test";
import { lintProse } from "./prose-rules";

const rules = (text: string, heading = "About") => lintProse(heading, text).map(f => `${f.severity}:${f.rule}`);

test("flags hype and AI vocabulary as fixes", () => {
  const r = rules("A seamless, blazing-fast tool that unlocks your workflow and delves into logs.");
  expect(r).toContain("fix:inflated");
  expect(r).toContain("fix:ai-word");
});

test("flags structural slop", () => {
  expect(rules("Not a framework. Not a library. Just a script.")).toContain("fix:not-x-not-y");
  expect(rules("The result? Faster builds.")).toContain("fix:rhetorical-question");
  expect(rules("It parses logs, highlighting its importance for operators.")).toContain("fix:empty-analysis");
  expect(rules("Why does it matter? Because it is fast.")).toContain("warning:self-answered-question");
  expect(rules("No daemon, no database.")).toContain("warning:no-x-no-y");
});

test("flags bold-led bullet runs and repeated openings", () => {
  expect(rules("- **A** one\n- **B** two\n- **C** three")).toContain("warning:bold-bullets");
  expect(rules("- Runs here\n- Runs there\n- Runs everywhere")).toContain("warning:repeated-openings");
  expect(rules("It reads. It writes. It syncs.")).toContain("warning:repeated-openings");
  expect(rules("The cache fills. The worker drains. The queue empties.")).not.toContain("warning:repeated-openings");
});

test("flags short dramatic paragraphs but not link lines or taglines", () => {
  expect(rules("First paragraph with enough words to count as prose.\n\nAnd then silence.")).toContain("warning:dramatic-fragment");
  expect(rules("Related background: [Go](https://example.com).")).not.toContain("warning:dramatic-fragment");
  expect(rules("Small and fast.", "Tagline")).not.toContain("warning:dramatic-fragment");
});

test("flags harness as a verb but not as a noun", () => {
  expect(rules("It harnesses the GPU for inference.")).toContain("fix:ai-phrase");
  expect(rules("The test harness runs each case twice.")).toEqual([]);
});

test("masks inline code, fenced code, and link destinations while linting link text", () => {
  expect(rules("It calls `unlock()` and opens [index](https://example.test/catalog).\n\n```txt\nunlock catalog\n```\n")).toEqual([]);
  expect(rules("See [it unlocks](https://example.test/unlock) for details.")).toContain("fix:ai-word");
  expect(rules("See [index](https://example.com/(x)/catalog) for details.")).toEqual([]);
});

test("does not let escaped or unmatched backticks swallow later prose", () => {
  expect(rules("Display a \\` character. This revolutionary engine compiles every request.")).toContain("fix:inflated");
  expect(rules("Display an unmatched ` character. This revolutionary engine compiles every request.")).toContain("fix:inflated");
  expect(rules("Display a paired `unlock()` call. This engine compiles every request.")).not.toContain("fix:ai-word");
  expect(rules("Display an unmatched `` sequence. Call `unlock()` to release the lock.")).not.toContain("fix:ai-word");
  expect(rules("Show ``a ` b``. Call `unlock()` to release the lock.")).not.toContain("fix:ai-word");
});

test("masks unmatched backtick runs in linear time", () => {
  lintProse("Warmup", "`".repeat(4096));
  const time = (size: number) => {
    const start = performance.now(); lintProse("Timing", "`".repeat(size)); return performance.now() - start;
  };
  const small = Math.max(time(16_384), 0.01), large = time(65_536);
  expect(large).toBeLessThan(small * 6 + 20);
  expect(large).toBeLessThan(250);
});

test("treats represents as an advisory warning", () => {
  expect(rules("The service represents the runtime.")).toContain("warning:represents");
  expect(rules("The service represents the runtime.")).not.toContain("fix:copula-dodge");
});

test("accepts plain factual prose", () => {
  expect(rules("piku runs as a git post-receive hook. It reads the Procfile and starts each process under uwsgi.")).toEqual([]);
});
