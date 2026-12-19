export const ANCHOR_PENDING = "pending_daily_anchor";
export const ANCHOR_ANCHORED = "anchored";

export function canonicalText(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatStampId(seq) {
  return `AB-#${String(seq).padStart(5, "0")}`;
}

export function parseStampId(value) {
  const raw = decodeURIComponent(String(value || "")).trim();
  const match = raw.match(/^AB-#?(\d{1,8})$/i);
  if (!match) return "";
  return formatStampId(Number(match[1]));
}

export function stampPayload(stampId, title, description, timestamp) {
  return [stampId, canonicalText(title), canonicalText(description), timestamp].join("\n");
}

export async function sha256Hex(value) {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function concatBytes(left, right) {
  const out = new Uint8Array(left.length + right.length);
  out.set(left, 0);
  out.set(right, left.length);
  return out;
}

export async function hashStamp(stampId, title, description, timestamp) {
  return sha256Hex(stampPayload(stampId, title, description, timestamp));
}

export function wishTitle(wish) {
  return canonicalText(wish.idea);
}

export function wishDescription(wish) {
  return canonicalText(wish.description || wish.idea_zh || wish.idea);
}

export async function attachStamp(wish, seq) {
  const stampId = wish.stamp_id || formatStampId(seq);
  const timestamp = wish.stamp_timestamp || wish.created_at || new Date().toISOString();
  const title = wishTitle(wish);
  const description = wishDescription(wish);
  const sha256 = wish.sha256 || (await hashStamp(stampId, title, description, timestamp));
  return {
    ...wish,
    description,
    stamp_id: stampId,
    stamp_seq: wish.stamp_seq || seq,
    stamp_timestamp: timestamp,
    sha256,
    anchor_status: wish.anchor_status || ANCHOR_PENDING,
    merkle: wish.merkle || null,
    external_claim_status: wish.external_claim_status || "none",
  };
}

export async function ensureStamps(state) {
  const wishes = [...(state.wishes || [])];
  let seq = Number(state.stamp_seq) || 0;
  const stamped = [];
  for (const wish of wishes) {
    if (wish.stamp_id && wish.sha256) {
      seq = Math.max(seq, Number(wish.stamp_seq) || 0);
      stamped.push({
        ...wish,
        description: wishDescription(wish),
        anchor_status: wish.anchor_status || ANCHOR_PENDING,
        external_claim_status: wish.external_claim_status || "none",
      });
      continue;
    }
    seq += 1;
    stamped.push(await attachStamp(wish, seq));
  }
  return {
    ...state,
    wishes: stamped,
    stamp_seq: Math.max(seq, stamped.length),
    anchors: state.anchors || {},
  };
}

export async function merkleRoot(leaves) {
  if (!leaves.length) return { root: await sha256Hex("alreadybuild:empty-stamp-day"), layers: [[]] };
  let layer = [...leaves];
  const layers = [layer];
  while (layer.length > 1) {
    const next = [];
    for (let i = 0; i < layer.length; i += 2) {
      const left = layer[i];
      const right = layer[i + 1] || left;
      next.push(await sha256Hex(concatBytes(hexToBytes(left), hexToBytes(right))));
    }
    layer = next;
    layers.push(layer);
  }
  return { root: layer[0], layers };
}

export async function merkleProof(leaves, index) {
  const { root, layers } = await merkleRoot(leaves);
  const proof = [];
  let cursor = index;
  for (let level = 0; level < layers.length - 1; level += 1) {
    const layer = layers[level];
    const siblingIndex = cursor % 2 === 0 ? cursor + 1 : cursor - 1;
    const sibling = layer[siblingIndex] || layer[cursor];
    proof.push({
      position: cursor % 2 === 0 ? "right" : "left",
      hash: sibling,
    });
    cursor = Math.floor(cursor / 2);
  }
  return { root, leaf_index: index, leaf: leaves[index], proof };
}

export function utcDay(timestamp) {
  return String(timestamp || "").slice(0, 10);
}

export function stampsForDay(wishes, day) {
  return [...wishes]
    .filter((wish) => wish.sha256 && utcDay(wish.stamp_timestamp || wish.created_at) === day)
    .sort((a, b) => (a.stamp_seq || 0) - (b.stamp_seq || 0) || String(a.stamp_id).localeCompare(String(b.stamp_id)));
}

export function publicStamp(wish, anchor) {
  const merkle = wish.merkle || anchor || null;
  return {
    stamp_id: wish.stamp_id,
    wish_id: wish.id,
    title: wishTitle(wish),
    description: wishDescription(wish),
    timestamp: wish.stamp_timestamp || wish.created_at,
    sha256: wish.sha256,
    anchor_status: wish.anchor_status || ANCHOR_PENDING,
    anchor_label:
      (wish.anchor_status || ANCHOR_PENDING) === ANCHOR_ANCHORED
        ? "Anchored via OpenTimestamps"
        : "Pending Daily Anchor",
    merkle: merkle
      ? {
          day: merkle.day,
          root: merkle.root,
          leaf_index: merkle.leaf_index,
          leaf: merkle.leaf || wish.sha256,
          proof: merkle.proof || [],
          ots_path: merkle.ots_path || null,
        }
      : null,
    external_claim_status: wish.external_claim_status || "none",
  };
}
