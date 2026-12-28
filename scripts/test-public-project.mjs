import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { readFile } from "node:fs/promises";
import { includeBoards, publicProject } from "./public-project.mjs";
import { commercialOk } from "./lib.mjs";

const read = async path => JSON.parse(await readFile(new URL("../" + path, import.meta.url), "utf8"));
const data = await read("data/projects.json");
for (const file of ["public/projects.json", "public/index.json"]) {
  const copy = await read(file);
  assert(isDeepStrictEqual(copy.projects, data.projects), "Project projection differs in " + file);
}
for (const p of data.projects) {
  assert(isDeepStrictEqual(publicProject(p), p), "Unexpected fields or stale review on " + p.id);
}
const board = data.projects.find(p => p.id === "ready-nucleo-g071rb");
const other = data.projects.find(p => p.id === "ready-nucleo-f446re");
assert.equal(board.url, "https://www.st.com/en/evaluation-tools/nucleo-g071rb.html");
assert.equal(other.url, "https://www.st.com/en/evaluation-tools/nucleo-f446re.html");
const flip = data.projects.find(p => p.id === "github-griffotron-fliptrack");
assert.match(flip.tagline, /partial parts list/);
assert.deepEqual(publicProject({ ...flip, hook: "flight info", tagline: "live flights", tags: ["flight"] }), flip);
const contaminated = { ...board, ready_made: { extra: "test-only" }, extra: "test-only",
  commercial_ok: true, deliverables: ["docs", "buyable_kit"], reproducibility_status: "verified_build" };
assert.deepEqual(publicProject(contaminated), board);
assert.throws(() => publicProject({ ...board, tags: [{ extra: "test-only" }] }), /Invalid list/);
assert.throws(() => publicProject({ ...board, author: { extra: "test-only" } }), /Unexpected object/);
assert.deepEqual(includeBoards([other], [board, other, { id: "gone" }]), [other, board]);
assert.equal(commercialOk("MIT"), true);
assert.equal(commercialOk("MITNC-1.0"), false);
assert.equal(commercialOk("MIT / CC BY-NC 4.0"), false);
const paw = publicProject({id:"github-mindpaw", url:"https://github.com/ace-trump-tech/MindPaw",
  license:"MIT", commercial_ok:true});
assert.match(paw.license, /CC BY-NC 4.0/);
assert.equal(paw.commercial_ok, false);
assert.equal(publicProject({...paw, url:"https://example.org/moved"}).license, "See original source");
console.log("Public project tests passed. Board references, catalog fields and license scopes match.");
