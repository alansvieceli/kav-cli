import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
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

test("wizard installs, overwrites and ignores generated files in Git", () => {
	const target = mkdtempSync(join(tmpdir(), "kav-cli-"));
	try {
		const result = spawnSync(process.execPath, [resolve("dist/kav.js")], {
			cwd: target,
			encoding: "utf8",
			input: "\n\n",
		});

		assert.equal(result.status, 0, result.stderr);
		assert.match(result.stdout, /38 arquivos copiados; 0 atualizados/);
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

		const installedPrompt = join(target, ".kav", "prompts", "kav-code-review.md");
		writeFileSync(installedPrompt, "conteúdo local que deve ser substituído");

		const secondRun = spawnSync(process.execPath, [resolve("dist/kav.js")], {
			cwd: target,
			encoding: "utf8",
			input: "\n\n",
		});
		assert.match(secondRun.stdout, /0 arquivos copiados; 37 atualizados/);
		assert.notEqual(
			readFileSync(installedPrompt, "utf8"),
			"conteúdo local que deve ser substituído",
		);
	} finally {
		rmSync(target, { recursive: true, force: true });
	}
});
