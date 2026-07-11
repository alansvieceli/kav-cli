#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkbox, input, select } from "@inquirer/prompts";
import { Command } from "commander";
import { installTemplates, TOOL_CHOICES } from "./install.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
	description: string;
	version: string;
};

const OPTIONS = ["Kit de comandos e agents de IA"];

async function runWizard(): Promise<void> {
	const choice = await select({
		message: "O que você deseja instalar?",
		choices: OPTIONS.map((label, index) => ({ name: label, value: index })),
	});

	const tools = await checkbox({
		message: "Onde você quer instalar?",
		choices: TOOL_CHOICES,
		validate: (selected) =>
			(selected?.length ?? 0) > 0 || "Escolha pelo menos uma opção.",
	});

	const current = process.cwd();
	const answer = await input({
		message: "Diretório de destino",
		default: current,
	});
	const target = resolve(answer.trim() || current);

	console.log(`\nInstalando “${OPTIONS[choice]}” em ${target}...`);
	const { copied, updated } = installTemplates(
		join(root, "templates"),
		target,
		tools,
	);
	console.log(`\n${copied} arquivos copiados; ${updated} atualizados.`);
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
	if (error instanceof Error && error.name === "ExitPromptError") {
		console.log("\nCancelado.");
		process.exitCode = 130;
	} else {
		console.error(error instanceof Error ? error.message : "Falha inesperada.");
		process.exitCode = 1;
	}
}
