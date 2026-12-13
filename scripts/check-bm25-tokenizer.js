import assert from "node:assert/strict";

const root = new URL("..", import.meta.url);
const { tokenize, scoreBm25 } = await import(new URL("dist/libs/knowledge-graph/graph-context/bm25.js", root));
const { graphContextConfig } = await import(new URL("dist/libs/knowledge-graph/graph-context/config.js", root));

assert.ok(tokenize("handleUserAuth").includes("user"), "camelCase should emit sub-token user");
assert.ok(tokenize("handleUserAuth").includes("auth"), "camelCase should emit sub-token auth");
assert.ok(tokenize("handleUserAuth").includes("handle"), "camelCase should emit sub-token handle");
assert.ok(tokenize("handleUserAuth").includes("handleuserauth"), "camelCase should keep full lowercased token");

assert.ok(tokenize("HandleUserAuth").includes("user"), "PascalCase should emit sub-token user");
assert.ok(tokenize("handle_user_auth").includes("user"), "snake_case should emit sub-token user");
assert.ok(tokenize("handle_user_auth").includes("handle_user_auth"), "snake_case should keep original token");

assert.ok(tokenize("graph-context").includes("graph"), "kebab-case should emit sub-token graph");
assert.ok(tokenize("graph-context").includes("context"), "kebab-case should emit sub-token context");

assert.ok(tokenize("user2FA").includes("user"), "letter-number boundary should emit user");
assert.ok(tokenize("user2FA").includes("fa"), "letter-number boundary should emit fa");

assert.ok(tokenize("tokens").includes("token"), "English stemming variants should still apply");

const documents = [{ key: "doc:auth", text: "The handleUserAuth function validates sessions." }];
const ranked = scoreBm25("user auth validation", documents, graphContextConfig);
assert.equal(ranked[0]?.id, "doc:auth", "BM25 should match camelCase doc tokens to spaced query terms");

assert.ok(tokenize("libs/auth/handler.ts").includes("libs/auth/handler.ts"), "file path should keep the full token");
assert.ok(tokenize("libs/auth/handler.ts").includes("auth"), "file path should emit directory segment auth");
assert.ok(tokenize("libs/auth/handler.ts").includes("handler"), "file path should emit file stem handler");

const pathDocuments = [
  { key: "doc:path", text: "Relevant files: - libs/auth/handler.ts" },
  { key: "doc:other", text: "Unrelated billing notes" },
];
const pathRanked = scoreBm25("auth handler", pathDocuments, graphContextConfig);
assert.equal(pathRanked[0]?.id, "doc:path", "BM25 should match spaced query terms to file path segments");

console.log("BM25 tokenizer checks passed.");
