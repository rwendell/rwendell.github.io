#!/usr/bin/env node
/**
 * Lists public GitHub repositories in the dossier cache that the portfolio
 * does not show yet. Run `dossier sync` first, or pass --sync.
 *
 * Usage: node scripts/project-candidates.mjs [--sync]
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const siteFile = fileURLToPath(
	new URL("../src/lib/data/projects.ts", import.meta.url),
);

function findCacheDir() {
	const roots = [
		process.env.DOSSIER_CACHE_HOME,
		join(homedir(), "Projects", "dossier", ".cache"),
		join(process.env.XDG_CACHE_HOME || join(homedir(), ".cache"), "dossier"),
	].filter(Boolean);

	const found = roots.find((dir) => existsSync(join(dir, "github.json")));
	if (found) return found;

	try {
		const paths = JSON.parse(
			execFileSync("dossier", ["paths", "--json"], { encoding: "utf8" }),
		);
		if (existsSync(join(paths.cache, "github.json"))) return paths.cache;
	} catch {
		// Dossier is not installed or not on PATH.
	}

	console.error(
		"No dossier cache found. Run `dossier sync` first, or set DOSSIER_CACHE_HOME.",
	);
	process.exit(2);
}

if (process.argv.includes("--sync")) {
	execFileSync("dossier", ["sync"], { stdio: "inherit" });
}

const cacheDir = findCacheDir();
const github = JSON.parse(readFileSync(join(cacheDir, "github.json"), "utf8"));

const listedRepos = [
	...readFileSync(siteFile, "utf8").matchAll(
		/repo:\s*"https:\/\/github\.com\/([^"]+)"/g,
	),
].map((match) => match[1]);
const listed = new Set(listedRepos.map((fullName) => fullName.toLowerCase()));

const owner = String(github.owner || "").toLowerCase();
const cached = new Set(
	github.repos.map((repo) => String(repo.fullName).toLowerCase()),
);

const candidates = github.repos
	.filter((repo) => repo.visibility === "public")
	.filter((repo) => repo.included !== false)
	.filter((repo) => String(repo.owner || "").toLowerCase() === owner)
	.filter((repo) => String(repo.description || "").trim())
	.filter((repo) => !listed.has(String(repo.fullName).toLowerCase()))
	.sort((a, b) => String(b.pushedAt).localeCompare(String(a.pushedAt)));

console.log(
	`Portfolio shows ${listed.size} repositories. Cache: ${cacheDir}\n`,
);

if (candidates.length === 0) {
	console.log("No unlisted public repositories with a description.");
} else {
	console.log("Not on the portfolio (newest first):");
	for (const repo of candidates) {
		const stars = repo.stars ? ` ★${repo.stars}` : "";
		const languages = repo.languages?.length
			? `  [${repo.languages.join(", ")}]`
			: "";
		console.log(
			`\n  ${repo.fullName}${stars}${languages}  created ${String(repo.createdAt).slice(0, 10)}`,
		);
		console.log(`    ${String(repo.description).trim()}`);
	}
	console.log(
		"\nAdd notable entries to src/lib/data/projects.ts by hand: descriptions and highlights are claims.",
	);
}

const missing = listedRepos.filter(
	(fullName) => !cached.has(fullName.toLowerCase()),
);
if (missing.length > 0) {
	console.log("\nListed on the site but not in the cache (check sync):");
	for (const fullName of missing) console.log(`  ${fullName}`);
}
