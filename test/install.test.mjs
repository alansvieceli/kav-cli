import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";

test("install copies manual entrypoints without overwriting them", () => {
	const target = mkdtempSync(join(tmpdir(), "kav-cli-"));
	try {
		const result = spawnSync(
			process.execPath,
			[resolve("dist/kav.js"), "install"],
			{ cwd: target, encoding: "utf8" },
		);

		assert.equal(result.status, 0, result.stderr);
		for (const name of [
			"code-review",
			"code-audit",
			"documentation",
			"security-review",
			"qa",
		]) {
			assert.ok(existsSync(join(target, ".kav", "prompts", `${name}.md`)));
			assert.ok(existsSync(join(target, ".claude", "commands", `${name}.md`)));
			assert.ok(existsSync(join(target, ".cursor", "commands", `${name}.md`)));
			assert.ok(
				existsSync(join(target, ".agents", "skills", name, "SKILL.md")),
			);
		}

		for (const agent of [
			"correctness-reviewer",
			"security-reviewer",
			"qa-reviewer",
		]) {
			assert.ok(existsSync(join(target, ".kav", "agents", `${agent}.md`)));
			assert.ok(existsSync(join(target, ".claude", "agents", `${agent}.md`)));
			assert.ok(existsSync(join(target, ".cursor", "agents", `${agent}.md`)));
			assert.ok(existsSync(join(target, ".codex", "agents", `${agent}.toml`)));
		}

		const secondRun = spawnSync(
			process.execPath,
			[resolve("dist/kav.js"), "install"],
			{ cwd: target, encoding: "utf8" },
		);
		assert.match(
			secondRun.stdout,
			/0 arquivos instalados; 32 existentes ignorados/,
		);
	} finally {
		rmSync(target, { recursive: true, force: true });
	}
});
