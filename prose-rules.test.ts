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

test("accepts plain factual prose", () => {
  expect(rules("piku runs as a git post-receive hook. It reads the Procfile and starts each process under uwsgi.")).toEqual([]);
});
