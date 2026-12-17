import { createReadStream } from "node:fs";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { questionBankNameSchema } from "../libs/schemas/question-bank-raw/question-bank-name.ts";
import { compileBlog } from "./compile-blog.ts";
import { compileQuestionBank } from "./compile-question-bank.ts";
import { publishQuestionVariants } from "./publish-question-variants.ts";
import type { Plugin } from "vite";

const IMAGE_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

const BANK_SOURCE_MATCH = /^content[/\\]question-bank-([^/\\]+)[/\\]/;
const BLOG_SOURCE_MATCH = /^content[/\\]blog[/\\]/;

export const contentAssetsPlugin = (): Plugin => {
  let started = false;
  let building = false;

  return {
    name: "chair-flight-content-assets",

    configResolved: (config) => {
      building = config.command === "build";
    },

    configureServer: (server) => {
      const timers = new Map<string, NodeJS.Timeout>();

      server.watcher.add("content");

      server.watcher.on("all", (_, changedFile) => {
        const relative = path.relative(process.cwd(), changedFile);
        const bankMatch = BANK_SOURCE_MATCH.exec(relative);
        const questionBank = questionBankNameSchema.safeParse(bankMatch?.[1]);
        const isBlogSource = BLOG_SOURCE_MATCH.test(relative);
        if (!questionBank.success && !isBlogSource) return;
        const target = questionBank.success ? questionBank.data : "blog";
        clearTimeout(timers.get(target));
        timers.set(
          target,
          setTimeout(() => {
            const compiling = questionBank.success
              ? compileQuestionBank(questionBank.data)
              : compileBlog();
            compiling.catch((error) => server.config.logger.error(error));
          }, 200),
        );
      });

      server.middlewares.use((request, response, next) => {
        const requestedPath = decodeURIComponent(
          (request.url ?? "").split("?")[0],
        );
        if (!requestedPath.startsWith("/content/")) return next();
        const [kind, folder, fileName] = requestedPath
          .replace(/^\/content\//, "")
          .split("/");
        if (kind !== "blog" || !folder || !fileName) return next();
        if (!(path.extname(fileName) in IMAGE_TYPES)) return next();

        const file = path.join(
          "content",
          "blog",
          path.basename(folder),
          path.basename(fileName),
        );

        const stream = createReadStream(file);
        stream.on("error", () => next());
        stream.on("open", () => {
          response.writeHead(200, {
            "content-type": IMAGE_TYPES[path.extname(file)],
            "cache-control": "no-cache",
          });
          stream.pipe(response);
        });
      });
    },

    buildStart: async () => {
      if (started) return;
      started = true;

      if (building) {
        const publicFolder = path.join("public", "content");
        await fs.rm(publicFolder, { recursive: true, force: true });

        const unsortedPostFolders = await fs
          .readdir(path.join("content", "blog"))
          .catch(() => []);
        const imageFolders = unsortedPostFolders.map((folder) => ({
          source: path.join("content", "blog", folder),
          target: path.join(publicFolder, "blog", folder),
        }));

        await Promise.all(
          imageFolders.map(async ({ source, target }) => {
            const files = await fs.readdir(source).catch(() => []);
            const images = files.filter(
              (file) => path.extname(file) in IMAGE_TYPES,
            );
            if (images.length === 0) return;
            await fs.mkdir(target, { recursive: true });
            await Promise.all(
              images.map((image) =>
                fs.copyFile(path.join(source, image), path.join(target, image)),
              ),
            );
          }),
        );
      }

      const [banks] = await Promise.all([
        Promise.all(questionBankNameSchema.options.map(compileQuestionBank)),
        compileBlog(),
      ]);
      const publish =
        building &&
        (process.env.VERCEL_ENV === "production" ||
          process.env.SYNC_QUESTION_VARIANTS === "true");
      if (publish) await publishQuestionVariants(banks.flat());
    },
  };
};
