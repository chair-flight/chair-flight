import { createHash } from "node:crypto";
import { existsSync, readdirSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { nitro } from "nitro/vite";
import { type BuildEnvironmentOptions, defineConfig } from "vite";
import { contentAssetsPlugin } from "./src/tools/vite-content-assets.ts";

const IGNORED_WARNINGS = new Set([
	"MODULE_LEVEL_DIRECTIVE",
	"MISSING_CODE_SPLITTING_GROUP_DEBUG_NAME",
]);

const onLog: NonNullable<
	NonNullable<BuildEnvironmentOptions["rolldownOptions"]>["onLog"]
> = (level, log, defaultHandler) => {
	if (level === "warn" && IGNORED_WARNINGS.has(log.code ?? "")) return;
	defaultHandler(level, log);
};

const blogPostPages = readdirSync("content/blog")
	.filter((folder) => existsSync(`content/blog/${folder}/page.md`))
	.map((folder) => ({ path: `/blog/${folder}` }));

const questionBankPages = [
	...["atpl-a", "ppl-a", "b737", "a320"].flatMap((bank) => [
		{ path: `/question-banks/${bank}` },
		{ path: `/question-banks/${bank}/tests/new` },
	]),
	...["a320", "b737"].map((bank) => ({
		path: `/question-banks/${bank}/chapters`,
	})),
	...["atpl-a", "ppl-a"].flatMap((bank) => [
		{ path: `/question-banks/${bank}/subjects` },
		{ path: `/question-banks/${bank}/learning-objectives` },
	]),
];

const BUILD_ID = Date.now().toString(36);

export default defineConfig({
	resolve: { tsconfigPaths: true },
	// Env files are loaded by the package.json scripts (`node --env-file`), so
	// `pnpm dev` never picks up `.env.local` behind our back.
	envDir: false,
	server: { port: 3100, strictPort: true },
	preview: { port: 3100, strictPort: false },
	build: { rolldownOptions: { onLog } },
	environments: { nitro: { build: { rolldownOptions: { onLog } } } },
	plugins: [
		contentAssetsPlugin(),
		tailwindcss(),
		tanstackStart({
			pages: [...blogPostPages, ...questionBankPages],
			serverFns: {
				generateFunctionId: ({ filename, functionName }) =>
					createHash("sha256")
						.update(`${BUILD_ID}--${filename}--${functionName}`)
						.digest("hex"),
			},
			prerender: {
				enabled: true,
				crawlLinks: false,
				failOnError: true,
				concurrency: 1,
				filter: ({ path }) => !path.startsWith("/admin"),
			},
		}),
		nitro({
			vercel: {
				config: {
					version: 3,
					routes: [
						{
							src: "/.*",
							has: [
								{ type: "cookie", key: "chair-flight-signed-in" },
								{ type: "header", key: "accept", value: ".*text/html.*" },
							],
							dest: "/__server",
						} as { src: string; dest: string },
					],
				},
			},
		}),
		viteReact(),
		babel({ presets: [reactCompilerPreset()] }),
	],
});
