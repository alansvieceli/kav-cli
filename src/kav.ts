#!/usr/bin/env node
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { Command } from "commander";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
	description: string;
	version: string;
};

const OPTIONS = ["Pensar em alguma descrição"];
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

type Counts = { copied: number; updated: number };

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
	writeFileSync(path, `${current}${separator}${missing.join("\n")}\n`);
	counts[exists ? "updated" : "copied"]++;
}

function installTemplates(target: string): Counts {
	const templates = join(root, "templates");
	const counts: Counts = { copied: 0, updated: 0 };
	const mappings = [
		["prompts", ".kav/prompts"],
		["agent-prompts", ".kav/agents"],
		["claude/commands", ".claude/commands"],
		["claude/agents", ".claude/agents"],
		["cursor/commands", ".cursor/commands"],
		["cursor/agents", ".cursor/agents"],
		["codex/skills", ".agents/skills"],
		["codex/agents", ".codex/agents"],
	];

	mkdirSync(target, { recursive: true });
	for (const [source, destination] of mappings) {
		copyDirectory(join(templates, source), join(target, destination), counts);
	}
	updateGitignore(target, counts);
	return counts;
}

async function runWizard(): Promise<void> {
	const terminal = createInterface({
		input: process.stdin,
		output: process.stdout,
	});
	try {
		console.log("O que você deseja instalar?\n");
		OPTIONS.forEach((option, index) =>
			console.log(`  ${index + 1}. ${option}`),
		);

		let selected = -1;
		while (selected < 0) {
			const answer = (await terminal.question("\nEscolha [1]: ")).trim();
			const index = answer === "" ? 0 : Number(answer) - 1;
			if (Number.isInteger(index) && index >= 0 && index < OPTIONS.length) {
				selected = index;
			} else {
				console.log("Opção inválida.");
			}
		}

		const current = process.cwd();
		const answer = await terminal.question(
			`\nDiretório de destino (\x1b[2;3m${current}\x1b[0m): `,
		);
		const target = resolve(answer.trim() || current);
		console.log(`\nInstalando “${OPTIONS[selected]}” em ${target}...`);

		const { copied, updated } = installTemplates(target);
		console.log(`\n${copied} arquivos copiados; ${updated} atualizados.`);
	} finally {
		terminal.close();
	}
}

const BANNER = `
██╗  ██╗  █████╗  ██╗   ██╗    ██████╗ ██╗      ██╗
██║ ██╔╝ ██╔══██╗ ██║   ██║   ██╔════╝ ██║      ██║
█████╔╝  ███████║ ██║   ██║   ██║      ██║      ██║
██╔═██╗  ██╔══██║ ╚██╗ ██╔╝   ██║      ██║      ██║
██║  ██╗ ██║  ██║  ╚████╔╝    ╚██████╗ ███████╗ ██║
╚═╝  ╚═╝ ╚═╝  ╚═╝   ╚═══╝      ╚═════╝ ╚══════╝ ╚═╝
`;

console.log(BANNER);

const program = new Command();
program.name("kav").description(pkg.description).version(pkg.version);
program.action(runWizard);
program
	.command("install")
	.description("Abre o instalador interativo")
	.action(runWizard);

try {
	await program.parseAsync();
} catch (error) {
	console.error(error instanceof Error ? error.message : "Falha inesperada.");
	process.exitCode = 1;
}
