#!/usr/bin/env node
/**
 * Daily Idea Stamp anchor.
 * Builds a Merkle root over that UTC day's stamps and submits the root to
 * free OpenTimestamps public calendars. Zero gas, zero cost.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ANCHOR_ANCHORED,
  ensureStamps,
  merkleProof,
  merkleRoot,
  publicStamp,
  stampsForDay,
} from "../functions/_lib/stamp.js";
import { readJson, writeJson } from "./lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CALENDARS = [
  "https://alice.btc.calendar.opentimestamps.org",
  "https://bob.btc.calendar.opentimestamps.org",
  "https://finney.calendar.eternitywall.com",
];
const OTS_MAGIC = Buffer.from([
  0x00, 0x4f, 0x70, 0x65, 0x6e, 0x54, 0x69, 0x6d, 0x65, 0x73, 0x74, 0x61, 0x6d, 0x70, 0x73, 0x00, 0x00, 0x50,
  0x72, 0x6f, 0x6f, 0x66, 0x00, 0xbf, 0x89, 0xe2, 0xe8, 0x84, 0xe8, 0x92, 0x94,
]);

const args = new Set(process.argv.slice(2));
const dayFlag = process.argv.find((item) => item.startsWith("--date="));
const offline = args.has("--offline");
const day = dayFlag ? dayFlag.slice("--date=".length) : new Date().toISOString().slice(0, 10);

function hexToBytes(hex) {
  return Buffer.from(hex, "hex");
}

function detachedOts(digestHex, calendarProof) {
  return Buffer.concat([OTS_MAGIC, Buffer.from([0x01, 0x08]), hexToBytes(digestHex), calendarProof]);
}

async function loadWishes() {
  const seed = await readJson(join(ROOT, "data", "gaps-seed.json"));
  let state = { wishes: seed.wishes || [], stamp_seq: seed.stamp_seq || 0, anchors: seed.anchors || {} };
  try {
    const runtime = await readJson(join(ROOT, "data", "runtime", "gap-state.json"));
    if (runtime?.wishes?.length) state = runtime;
  } catch {
    // Fall through to the stamped seed catalog.
  }
  const stampedSeed = new Map((seed.wishes || []).map((wish) => [wish.id, wish]));
  state.wishes = (state.wishes || []).map((wish) => {
    const seeded = stampedSeed.get(wish.id);
    if (wish.stamp_id && wish.sha256) return wish;
    return seeded?.stamp_id ? { ...wish, ...seeded } : wish;
  });
  return ensureStamps(state);
}

async function submitDigest(digestHex) {
  const receipts = [];
  for (const calendar of CALENDARS) {
    try {
      const response = await fetch(`${calendar}/digest`, {
        method: "POST",
        body: hexToBytes(digestHex),
      });
      if (!response.ok) {
        receipts.push({ calendar, ok: false, status: response.status });
        continue;
      }
      const proof = Buffer.from(await response.arrayBuffer());
      receipts.push({
        calendar,
        ok: true,
        status: response.status,
        proof_bytes: proof.length,
        proof_base64: proof.toString("base64"),
      });
    } catch (error) {
      receipts.push({ calendar, ok: false, error: error instanceof Error ? error.message : "calendar_error" });
    }
  }
  return receipts;
}

async function main() {
  const state = await loadWishes();
  const stamps = stampsForDay(state.wishes || [], day);
  const leaves = stamps.map((wish) => wish.sha256);
  const tree = await merkleRoot(leaves);
  const proofs = [];
  for (let index = 0; index < stamps.length; index += 1) {
    proofs.push(await merkleProof(leaves, index));
  }

  const receipts = offline || stamps.length === 0 ? [] : await submitDigest(tree.root);
  const successes = receipts.filter((item) => item.ok);
  const anchored = successes.length > 0;
  const outDir = join(ROOT, "data", "stamps");
  const publicDir = join(ROOT, "public", "stamps");
  await mkdir(outDir, { recursive: true });
  await mkdir(publicDir, { recursive: true });

  let otsPath = null;
  if (anchored) {
    const proof = Buffer.from(successes[0].proof_base64, "base64");
    const ots = detachedOts(tree.root, proof);
    otsPath = `stamps/${day}.ots`;
    await writeFile(join(ROOT, "data", otsPath), ots);
    await writeFile(join(ROOT, "public", otsPath), ots);
  }

  const manifest = {
    day,
    stamp_count: stamps.length,
    merkle_root: tree.root,
    anchor_status: anchored ? ANCHOR_ANCHORED : "pending_daily_anchor",
    ots_path: otsPath,
    calendars: receipts.map(({ proof_base64, ...rest }) => rest),
    stamps: stamps.map((wish, index) => ({
      ...publicStamp(wish, {
        day,
        root: tree.root,
        leaf_index: index,
        leaf: leaves[index],
        proof: proofs[index].proof,
        ots_path: otsPath,
      }),
      merkle: {
        day,
        root: tree.root,
        leaf_index: index,
        leaf: leaves[index],
        proof: proofs[index].proof,
        ots_path: otsPath,
      },
    })),
    generated_at: new Date().toISOString(),
  };

  await writeJson(join(outDir, `${day}.manifest.json`), manifest);
  await writeJson(join(publicDir, `${day}.manifest.json`), manifest);

  if (state.wishes) {
    const byId = new Map(manifest.stamps.map((item) => [item.stamp_id, item]));
    state.wishes = state.wishes.map((wish) => {
      const stamped = byId.get(wish.stamp_id);
      if (!stamped) return wish;
      return {
        ...wish,
        anchor_status: manifest.anchor_status,
        merkle: stamped.merkle,
      };
    });
    state.anchors = {
      ...(state.anchors || {}),
      [day]: {
        day,
        root: tree.root,
        ots_path: otsPath,
        status: manifest.anchor_status,
      },
    };
    try {
      await writeJson(join(ROOT, "data", "runtime", "gap-state.json"), state);
    } catch {
      // Runtime store is optional; the daily manifest is the durable record.
    }
  }

  console.log(
    `Anchored ${stamps.length} stamps for ${day}: root ${tree.root.slice(0, 16)}… status ${manifest.anchor_status}`,
  );
  if (!offline && stamps.length > 0 && !anchored) process.exitCode = 2;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
