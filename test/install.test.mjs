import assert from "node:assert/strict";
import {
	existsSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { installTemplates } from "../dist/install.js";

const templatesRoot = resolve("templates");
const allTools = ["claude", "codex", "cursor"];

test("install installs, overwrites and ignores generated files in Git", () => {
	const target = mkdtempSync(join(tmpdir(), "kav-cli-"));
	try {
		const first = installTemplates(templatesRoot, target, allTools);
		assert.equal(first.copied, 38);
		assert.equal(first.updated, 0);

		for (const name of [
			"kav-code-review",
			"kav-code-audit",
			"kav-documentation",
			"kav-security-review",
			"kav-qa",
		]) {
			assert.ok(existsSync(join(target, ".kav", "prompts", `${name}.md`)));
			assert.ok(existsSync(join(target, ".claude", "commands", `${name}.md`)));
			assert.ok(existsSync(join(target, ".cursor", "commands", `${name}.md`)));
			assert.ok(
				existsSync(join(target, ".agents", "skills", name, "SKILL.md")),
			);
		}

		for (const agent of [
			"kav-correctness-reviewer",
			"kav-security-reviewer",
			"kav-qa-reviewer",
		]) {
			assert.ok(existsSync(join(target, ".kav", "agents", `${agent}.md`)));
			assert.ok(existsSync(join(target, ".claude", "agents", `${agent}.md`)));
			assert.ok(existsSync(join(target, ".cursor", "agents", `${agent}.md`)));
			assert.ok(existsSync(join(target, ".codex", "agents", `${agent}.toml`)));
		}

		const gitignore = readFileSync(join(target, ".gitignore"), "utf8");
		for (const entry of [
			"/.kav/prompts/",
			"/.claude/commands/",
			"/.cursor/commands/",
			"/.agents/skills/",
			"/.codex/agents/",
		]) {
			assert.match(gitignore, new RegExp(entry.replaceAll("/", "\\/")));
		}

		const installedPrompt = join(
			target,
			".kav",
			"prompts",
			"kav-code-review.md",
		);
		writeFileSync(installedPrompt, "conteúdo local que deve ser substituído");

		const second = installTemplates(templatesRoot, target, allTools);
		assert.equal(second.copied, 0);
		assert.equal(second.updated, 37);
		assert.notEqual(
			readFileSync(installedPrompt, "utf8"),
			"conteúdo local que deve ser substituído",
		);
	} finally {
		rmSync(target, { recursive: true, force: true });
	}
});

test("install only copies templates for the selected tools", () => {
	const target = mkdtempSync(join(tmpdir(), "kav-cli-"));
	try {
		installTemplates(templatesRoot, target, ["claude"]);

		assert.ok(
			existsSync(join(target, ".claude", "commands", "kav-code-review.md")),
		);
		assert.ok(
			existsSync(join(target, ".kav", "prompts", "kav-code-review.md")),
		);
		assert.ok(!existsSync(join(target, ".cursor")));
		assert.ok(!existsSync(join(target, ".agents", "skills")));
		assert.ok(!existsSync(join(target, ".codex")));

		const gitignore = readFileSync(join(target, ".gitignore"), "utf8");
		assert.match(gitignore, /\/\.claude\/commands\//);
		assert.doesNotMatch(gitignore, /\.cursor/);
		assert.doesNotMatch(gitignore, /\.codex/);
		assert.doesNotMatch(gitignore, /\.agents\/skills/);
	} finally {
		rmSync(target, { recursive: true, force: true });
	}
});

test("install adds the header comment to gitignore entries left by an older run", () => {
	const target = mkdtempSync(join(tmpdir(), "kav-cli-"));
	try {
		writeFileSync(
			join(target, ".gitignore"),
			[
				"node_modules/",
				"/.kav/prompts/",
				"/.kav/agents/",
				"/.claude/commands/",
				"/.claude/agents/",
				"/.cursor/commands/",
				"/.cursor/agents/",
				"/.agents/skills/",
				"/.codex/agents/",
				"",
			].join("\n"),
		);

		installTemplates(templatesRoot, target, allTools);

		const gitignore = readFileSync(join(target, ".gitignore"), "utf8");
		assert.match(gitignore, /# gerenciado pelo kav-cli/);
		assert.equal(gitignore.match(/\/\.kav\/prompts\//g)?.length, 1);
	} finally {
		rmSync(target, { recursive: true, force: true });
	}
});
