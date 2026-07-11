#!/usr/bin/env node
import {
	cpSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Command } from "commander";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
	description: string;
	version: string;
};

function installTemplates(target: string): {
	installed: number;
	skipped: number;
} {
	const templates = join(root, "templates");
	const names = readdirSync(join(templates, "prompts"))
		.filter((file) => file.endsWith(".md"))
		.map((file) => file.slice(0, -3));
	let installed = 0;
	let skipped = 0;

	for (const name of names) {
		const copies = [
			[
				join(templates, "prompts", `${name}.md`),
				join(target, ".kav", "prompts", `${name}.md`),
			],
			[
				join(templates, "claude", "commands", `${name}.md`),
				join(target, ".claude", "commands", `${name}.md`),
			],
			[
				join(templates, "cursor", "commands", `${name}.md`),
				join(target, ".cursor", "commands", `${name}.md`),
			],
			[
				join(templates, "codex", "skills", name),
				join(target, ".agents", "skills", name),
			],
		];

		for (const [source, destination] of copies) {
			if (existsSync(destination)) {
				skipped++;
				continue;
			}
			mkdirSync(dirname(destination), { recursive: true });
			cpSync(source, destination, { recursive: true });
			installed++;
		}
	}

	const agentNames = readdirSync(join(templates, "agent-prompts"))
		.filter((file) => file.endsWith(".md"))
		.map((file) => file.slice(0, -3));

	for (const name of agentNames) {
		const copies = [
			[
				join(templates, "agent-prompts", `${name}.md`),
				join(target, ".kav", "agents", `${name}.md`),
			],
			[
				join(templates, "claude", "agents", `${name}.md`),
				join(target, ".claude", "agents", `${name}.md`),
			],
			[
				join(templates, "cursor", "agents", `${name}.md`),
				join(target, ".cursor", "agents", `${name}.md`),
			],
			[
				join(templates, "codex", "agents", `${name}.toml`),
				join(target, ".codex", "agents", `${name}.toml`),
			],
		];

		for (const [source, destination] of copies) {
			if (existsSync(destination)) {
				skipped++;
				continue;
			}
			mkdirSync(dirname(destination), { recursive: true });
			cpSync(source, destination, { recursive: true });
			installed++;
		}
	}

	return { installed, skipped };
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

program
	.command("install")
	.description("Instala comandos manuais de desenvolvimento assistido por IA")
	.action(() => {
		const { installed, skipped } = installTemplates(process.cwd());
		console.log(
			`${installed} arquivos instalados; ${skipped} existentes ignorados.`,
		);
	});

program.parse();
