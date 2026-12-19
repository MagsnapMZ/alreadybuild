#!/usr/bin/env node
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureStamps } from "../functions/_lib/stamp.js";
import { readJson, writeJson } from "./lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const path = join(ROOT, "data", "gaps-seed.json");
const seed = await readJson(path);
const stamped = await ensureStamps({ wishes: seed.wishes, logs: [], stamp_seq: 0 });
seed.wishes = stamped.wishes;
seed.stamp_seq = stamped.stamp_seq;
await writeJson(path, seed);
console.log(`Stamped ${seed.wishes.length} seed wishes through ${seed.wishes.at(-1)?.stamp_id}`);
