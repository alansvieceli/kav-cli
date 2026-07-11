import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { join } from "node:path";

export type Tool = "claude" | "codex" | "cursor";

export const TOOL_CHOICES: { name: string; value: Tool }[] = [
	{ name: "Claude Code", value: "claude" },
	{ name: "Codex", value: "codex" },
	{ name: "Cursor", value: "cursor" },
];

const TEMPLATE_MAPPINGS: {
	source: string;
	destination: string;
	tool?: Tool;
}[] = [
	{ source: "prompts", destination: ".kav/prompts" },
	{ source: "agent-prompts", destination: ".kav/agents" },
	{
		source: "claude/commands",
		destination: ".claude/commands",
		tool: "claude",
	},
	{ source: "claude/agents", destination: ".claude/agents", tool: "claude" },
	{
		source: "cursor/commands",
		destination: ".cursor/commands",
		tool: "cursor",
	},
	{ source: "cursor/agents", destination: ".cursor/agents", tool: "cursor" },
	{ source: "codex/skills", destination: ".agents/skills", tool: "codex" },
	{ source: "codex/agents", destination: ".codex/agents", tool: "codex" },
];

const IGNORE_ENTRIES = [
	"/.kav/prompts/",
	"/.kav/agents/",
	"/.claude/commands/",
	"/.claude/agents/",
	"/.cursor/commands/",
	"/.cursor/agents/",
	"/.agents/skills/",
	"/.codex/agents/",
];

export type Counts = { copied: number; updated: number };

function copyDirectory(
	source: string,
	destination: string,
	counts: Counts,
): void {
	mkdirSync(destination, { recursive: true });
	for (const entry of readdirSync(source, { withFileTypes: true })) {
		const sourcePath = join(source, entry.name);
		const destinationPath = join(destination, entry.name);
		if (entry.isDirectory()) {
			copyDirectory(sourcePath, destinationPath, counts);
			continue;
		}
		counts[existsSync(destinationPath) ? "updated" : "copied"]++;
		copyFileSync(sourcePath, destinationPath);
	}
}

function updateGitignore(target: string, counts: Counts): void {
	const path = join(target, ".gitignore");
	const exists = existsSync(path);
	const current = exists ? readFileSync(path, "utf8") : "";
	const lines = new Set(current.split(/\r?\n/));
	const missing = IGNORE_ENTRIES.filter((entry) => !lines.has(entry));
	if (missing.length === 0) return;

	const separator = current.length > 0 && !current.endsWith("\n") ? "\n" : "";
	const blank = current.length > 0 ? "\n" : "";
	writeFileSync(
		path,
		`${current}${separator}${blank}# gerenciado pelo kav-cli\n${missing.join("\n")}\n`,
	);
	counts[exists ? "updated" : "copied"]++;
}

export function installTemplates(
	templatesRoot: string,
	target: string,
	tools: Tool[],
): Counts {
	const counts: Counts = { copied: 0, updated: 0 };
	mkdirSync(target, { recursive: true });
	for (const mapping of TEMPLATE_MAPPINGS) {
		if (mapping.tool && !tools.includes(mapping.tool)) continue;
		copyDirectory(
			join(templatesRoot, mapping.source),
			join(target, mapping.destination),
			counts,
		);
	}
	updateGitignore(target, counts);
	return counts;
}
