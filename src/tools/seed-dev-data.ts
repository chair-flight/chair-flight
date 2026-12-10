import { randomUUID } from "node:crypto";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { createClient } from "@supabase/supabase-js";
import postgres from "postgres";
import { commentReactionKeys } from "../libs/schemas/comment-reaction.ts";

type SeedUser = {
  email: string;
  username: string;
  role: "user" | "admin";
};

type SeedComment = {
  id: string;
  question_bank: string;
  question_id: string;
  parent_id: string | null;
  author_id: string;
  body: string;
  status: "pending" | "approved" | "rejected" | "completed";
  created_at: Date;
  reviewed_at: Date | null;
};

const REACTIONS = [...commentReactionKeys];
const DEV_PASSWORD = "chair-flight-dev";
const LOCAL_HOSTS = ["localhost", "127.0.0.1"];
const DAY_MS = 24 * 60 * 60 * 1000;
const BUSY_QUESTION = { bank: "atpl-a", id: "QTGEA" };
const QUESTIONS_PER_BANK = 12;
const BANKS = ["atpl-a", "ppl-a", "b737", "a320"];

const USERS: SeedUser[] = [
  { email: "admin@chair-flight.test", username: "dev_admin", role: "admin" },
  { email: "student@chair-flight.test", username: "dev_student", role: "user" },
  { email: "ana@chair-flight.test", username: "captain_ana", role: "user" },
  { email: "marco@chair-flight.test", username: "fo_marco", role: "user" },
  { email: "jess@chair-flight.test", username: "atpl_jess", role: "user" },
  { email: "tom@chair-flight.test", username: "cpl_tom", role: "user" },
  { email: "nav@chair-flight.test", username: "nav_nerd", role: "user" },
  { email: "mike@chair-flight.test", username: "met_mike", role: "user" },
];

const TOP_LEVEL_BODIES = [
  "Why is the third option wrong here? The wording in my manual seems to support it.",
  "Does the exam follow ICAO or EASA wording for this one?",
  "I keep getting this wrong. Does anyone have a simple way to remember it?",
  "Is this still valid after the latest regulation update?",
  "The explanation could mention the exception that applies here.",
  "Got this exact question in my exam last month and this answer was marked correct.",
  "I think there's a typo in one of the options.",
  "Can someone explain the difference between the two closest options?",
  "Great question, the trap is in the word 'all'.",
  "This seems to contradict a similar question in the previous chapter. Which one is right?",
  "Is there a source for this? I'd like to read the original text.",
  "My instructor said the opposite in ground school. Now I'm confused.",
  "Mnemonic that helped me: read the stem twice, then rule out the absolutes.",
  "The figure in the annex is hard to read on mobile, can it be enlarged?",
  "Two of the answers look correct to me depending on the interpretation.",
  "I went through the regulation again and I think the explanation is right, but it needs a reference.\n\nThe paragraph is short, but it covers exactly this case. It would help to quote it in the explanation so people don't have to look it up.",
  "First time I got this one right, the explanation really helped.",
  "Would be nice to have a related question with a worked example.",
];

const REPLY_BODIES = [
  "Good point, I had the same doubt.",
  "The exam uses EASA wording, so go with that definition.",
  "It's in the definitions chapter of the regulation.",
  "Thanks, that makes sense now.",
  "I disagree, the key word in the stem changes everything.",
  "Same here, I got it in my exam too.",
  "Not sure that's right, check the latest amendment.",
  "This helped a lot, thanks!",
  "Read the stem again: it asks about Contracting States, not all states.",
  "Agreed, the explanation should be clearer on this.",
  "I asked my instructor and they confirmed the marked answer.",
  "Exactly, the other options are classic distractors.",
];

const ADMIN_REPLY_BODIES = [
  "Thanks for flagging, the explanation will be updated.",
  "Good catch, we'll fix the wording in the next update.",
  "The marked answer is correct, see the explanation tab for the reference.",
];

const createRandom = (seed: number): (() => number) => {
  const state = { value: seed };
  return () => {
    state.value = (state.value * 1664525 + 1013904223) % 4294967296;
    return state.value / 4294967296;
  };
};

const random = createRandom(42);

const pick = <T>(items: T[]): T => items[Math.floor(random() * items.length)];

const pickStatus = (approved: number, pending: number) => {
  const roll = random();
  if (roll < approved) return "approved" as const;
  if (roll < approved + pending) return "pending" as const;
  return "rejected" as const;
};

const readQuestionIds = async (bank: string): Promise<string[]> => {
  const file = path.join("generated", "question-banks", bank, "index.json");
  const text = await fs.readFile(file, "utf-8");
  const index = JSON.parse(text) as { questions: { id: string }[] };
  return index.questions.slice(0, QUESTIONS_PER_BANK).map((q) => q.id);
};

const createThread = (
  question: { bank: string; id: string },
  userIds: Map<string, string>,
  replyCount: number,
): SeedComment[] => {
  const students = USERS.filter((user) => user.role === "user");
  const author = pick(students);
  const createdAt = new Date(Date.now() - random() * 60 * DAY_MS);
  const status = pickStatus(0.7, 0.2);
  const topLevel: SeedComment = {
    id: randomUUID(),
    question_bank: question.bank,
    question_id: question.id,
    parent_id: null,
    author_id: userIds.get(author.username) ?? "",
    body: pick(TOP_LEVEL_BODIES),
    status,
    created_at: createdAt,
    reviewed_at:
      status === "pending" ? null : new Date(createdAt.getTime() + DAY_MS / 4),
  };
  if (status !== "approved") return [topLevel];

  const replies = Array.from({ length: replyCount }, (_, index) => {
    const isAdminReply = random() < 0.12;
    const replier = isAdminReply ? USERS[0] : pick(students);
    const mentioned = index > 0 && random() < 0.4 ? pick(students) : null;
    const replyStatus = isAdminReply ? "completed" : pickStatus(0.75, 0.2);
    const replyCreatedAt = new Date(
      createdAt.getTime() + (index + 1) * (DAY_MS / 3) * (0.5 + random()),
    );
    const body = isAdminReply ? pick(ADMIN_REPLY_BODIES) : pick(REPLY_BODIES);
    return {
      id: randomUUID(),
      question_bank: question.bank,
      question_id: question.id,
      parent_id: topLevel.id,
      author_id: userIds.get(replier.username) ?? "",
      body: mentioned ? `@${mentioned.username} ${body}` : body,
      status: replyStatus,
      created_at: replyCreatedAt,
      reviewed_at:
        replyStatus === "pending"
          ? null
          : new Date(replyCreatedAt.getTime() + DAY_MS / 6),
    } satisfies SeedComment;
  });
  const isAnswered = replies.some((reply) => reply.status === "completed");
  const answered = isAnswered ? ("completed" as const) : topLevel.status;
  return [{ ...topLevel, status: answered }, ...replies];
};

export const seedDevData = async (): Promise<void> => {
  const supabaseUrl = process.env.SUPABASE_URL ?? "";
  const postgresUrl = process.env.POSTGRES_URL ?? "";
  const isLocalSupabase = LOCAL_HOSTS.includes(new URL(supabaseUrl).hostname);
  const isLocalPostgres = LOCAL_HOSTS.includes(new URL(postgresUrl).hostname);
  if (!isLocalSupabase || !isLocalPostgres) {
    throw new Error("Dev data can only be seeded on a local Supabase.");
  }

  const sql = postgres(postgresUrl, { prepare: false, max: 1 });
  const userIds = new Map<string, string>();
  for (const user of USERS) {
    const auth = createClient(
      supabaseUrl,
      process.env.SUPABASE_ANON_KEY ?? "",
      { auth: { persistSession: false } },
    ).auth;
    const signUp = await auth.signUp({
      email: user.email,
      password: DEV_PASSWORD,
      options: { data: { full_name: user.username } },
    });
    const signIn = signUp.data.user
      ? signUp
      : await auth.signInWithPassword({
          email: user.email,
          password: DEV_PASSWORD,
        });
    const userId = signIn.data.user?.id;
    if (!userId) throw signIn.error ?? new Error(`No user for ${user.email}`);
    userIds.set(user.username, userId);

    await sql`
      insert into chair_flight.profiles (id, username, role)
      values (${userId}, ${user.username}, ${user.role})
      on conflict (id) do update
        set username = excluded.username, role = excluded.role
    `;
  }

  const bankQuestions = await Promise.all(
    BANKS.map(async (bank) => {
      const ids = await readQuestionIds(bank);
      return ids.map((id) => ({ bank, id }));
    }),
  );
  const busyThreads = Array.from({ length: 30 }, () =>
    createThread(BUSY_QUESTION, userIds, Math.floor(random() * 9)),
  );
  const otherThreads = bankQuestions
    .flat()
    .filter((question) => question.id !== BUSY_QUESTION.id)
    .flatMap((question) =>
      Array.from({ length: Math.floor(random() * 4) }, () =>
        createThread(question, userIds, Math.floor(random() * 4)),
      ),
    );
  const comments = [...busyThreads, ...otherThreads].flat();
  const reactions = comments
    .filter((comment) => {
      return comment.status === "approved" || comment.status === "completed";
    })
    .flatMap((comment) => {
      const popularity = random() ** 2;
      const popular = [pick(REACTIONS), pick(REACTIONS), "thumbs-up"] as const;
      return [...userIds.values()]
        .filter(() => random() < popularity)
        .map((userId) => ({
          comment_id: comment.id,
          user_id: userId,
          reaction: pick([...popular]),
        }));
    });

  await sql.begin(async (transaction) => {
    await transaction`
      delete from chair_flight.question_comments
      where author_id in ${transaction([...userIds.values()])}
    `;
    await transaction`
      insert into chair_flight.question_comments ${transaction(comments)}
    `;
    await transaction`
      insert into chair_flight.question_comment_reactions
      ${transaction(reactions)}
    `;
  });
  await sql.end();

  const countFor = (status: string): number =>
    comments.filter((comment) => comment.status === status).length;
  console.log(
    `${USERS.length} users, ${comments.length} comments, ${reactions.length} reactions`,
  );
  console.log(
    `${countFor("approved")} approved, ${countFor("completed")} completed, ${countFor("pending")} pending, ${countFor("rejected")} rejected`,
  );
  console.log(
    `Busiest question: /question-banks/${BUSY_QUESTION.bank}/questions/${BUSY_QUESTION.id}`,
  );
};

await seedDevData();
