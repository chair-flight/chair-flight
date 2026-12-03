import { createContentIndex } from "../core/search/create-content-index";
import { blogPostSchema } from "../schemas/content/blog-post";
import { questionBankNameSchema } from "../schemas/content/question-bank-name";
import { getQuestionBankDb } from "./question-bank-db";
import type { ContentSearchIndex } from "../schemas/app/content-search-index";
import type { BlogPost } from "../schemas/content/blog-post";

const POSTS = import.meta.glob<BlogPost>("/generated/blog/posts/*.json", {
  import: "default",
});

class ContentSearchIndexProvider {
  private index?: Promise<ContentSearchIndex>;

  public getIndex() {
    if (this.index) return this.index;
    const banks = Promise.all(
      questionBankNameSchema.options.map((bank) =>
        getQuestionBankDb().getQuestionBank(bank),
      ),
    );
    const posts = Promise.all(
      Object.values(POSTS).map(async (load) => {
        const post = await load();
        return blogPostSchema.parse(post);
      }),
    );
    this.index = Promise.all([banks, posts])
      .then(([questionBanks, blog]) => createContentIndex(questionBanks, blog))
      .catch((error: unknown) => {
        this.index = undefined;
        throw error;
      });
    return this.index;
  }
}

const instance = new ContentSearchIndexProvider();

export const getContentSearchIndex = () => instance;
