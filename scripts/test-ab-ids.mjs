import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assignAbIds, checkAbIds, checkCoverage, reserveAbIds } from "./assign-ab-ids.mjs";

const read = async relative => JSON.parse(await readFile(new URL("../" + relative, import.meta.url), "utf8"));
const ledger = await read("data/ab-ids.json");
for (const catalog of ["data/projects.json", "public/index.json"]) {
  const { projects } = await read(catalog);
  checkAbIds(projects);
  assert.deepEqual(assignAbIds(projects), projects);
}
assert.equal(ledger["github-griffotron-fliptrack"], "AB-#00243");
assert.equal(ledger["ready-stm32f103c8t6-blue-pill"], "AB-#00384");
assert.equal(ledger["ready-nucleo-g071rb"], "AB-#00392");
assert.equal(ledger["ready-air780epm-4g-module"], "AB-#00417");

assert.equal(ledger["ready-waveshare-rp2040-lcd-0-96"], "AB-#00407");
assert.throws(() => assignAbIds([{ id: "ready-rp2040-lcd-0-96" }]), /canonical/);
assert.equal(ledger["github-foostan-crkbd"], "AB-#00418");
assert.equal(ledger["github-jlcjak-neurband"], "AB-#00487");
assert.equal(ledger["ab-esp32-sound-mic-array"], "AB-#00488");
assert.equal(ledger["ab-miniware-ts101"], "AB-#00496");
const last = Math.max(...Object.values(ledger).map(n => Number(n.slice(4))));
assert.equal(assignAbIds([{id:"next-test-project"}])[0].ab_id, "AB-#" + String(last + 1).padStart(5, "0"));
const snapshot = { previous: "AB-#00383", archived: "AB-#00384", other: "AB-#00417" };
assert.deepEqual(assignAbIds([{id:"z"}, {id:"archived"}, {id:"a"}], snapshot), [
  {id:"z", ab_id:"AB-#00419"}, {id:"archived", ab_id:"AB-#00384"}, {id:"a", ab_id:"AB-#00418"}
]);
assert.throws(() => assignAbIds([{id:"new",ab_id:"AB-#00384"}], snapshot), /already belongs/);
assert.throws(() => assignAbIds([{id:"archived",ab_id:"AB-#00002"}], snapshot), /Renumbering/);
assert.throws(() => assignAbIds([{id:"x"},{id:"x"}], snapshot), /duplicate/);
assert.throws(() => assignAbIds([], {a:"AB-#00001", b:"AB-#00001"}), /already belongs/);
assert.throws(() => assignAbIds([{id:"new"}], {last:"AB-#99999"}), /range/);
assert.throws(() => checkAbIds([{id:"new",ab_id:"AB-#00418"}], snapshot), /Unregistered/);
assert.throws(() => checkAbIds([], snapshot), /Empty/);
assert.throws(() => assignAbIds([{id:"new",ab_id:"broken"}], snapshot), /Invalid/);
assert.equal(assignAbIds([{id:"added"}, {id:"later",ab_id:"AB-#00430"}], snapshot)[0].ab_id, "AB-#00431");

const small = {count:1, projects:[{id:"previous", ab_id:"AB-#00383"}]};
const large = {count:2, projects:[...small.projects, {id:"other", ab_id:"AB-#00417"}]};
checkCoverage(large, small, snapshot);
assert.throws(() => checkCoverage(small, large, snapshot), /missing 1 published/);
assert.throws(() => checkCoverage({...large, count:1}, small, snapshot), /count/);

const dir = await mkdtemp(join(tmpdir(), "ab-test-"));
try {
  const file = join(dir, "numbers.json");
  await assert.rejects(reserveAbIds([], file), /ENOENT/);
  await writeFile(file, JSON.stringify(snapshot));
  await assert.rejects(reserveAbIds([{id:"unassigned"}], file), /Assign AB/);
  await reserveAbIds(assignAbIds([{id:"returning"}], snapshot), file);
  const next = JSON.parse(await readFile(file, "utf8"));
  assert.deepEqual(next, {...snapshot, returning:"AB-#00418"});
  await reserveAbIds([], file);
  const afterRemoval = JSON.parse(await readFile(file, "utf8"));
  assert.deepEqual(afterRemoval, next);
  assert.equal(assignAbIds([{id:"returning"}], afterRemoval)[0].ab_id, "AB-#00418");
  assert.equal(assignAbIds([{id:"later"}], afterRemoval)[0].ab_id, "AB-#00419");
} finally {
  await rm(dir, {recursive:true, force:true});
}
console.log("AB ID tests passed. Catalogs match, absent IDs stay reserved and collisions fail.");
