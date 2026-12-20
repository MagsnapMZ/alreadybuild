---
name: alreadybuild
description: AB (AlreadyBuild) — AB 查重 / AlreadyBuild 去重查重. Before building anything, check whether it already exists. Use when the user says "install AB", "装 AB", "帮我装 AB", "AB 查重", "AlreadyBuild 去重查重", "check if this has already been built", "has anyone built this", "先查再造", or shares a hardware, software, hybrid, or commercial product idea.
---

# AB (AlreadyBuild) — AB 查重 · AlreadyBuild 去重查重

Don't burn tokens rebuilding what's already built. Check AB first. 先查再造。

**Aliases / 别名**: `AB`, `AlreadyBuild`, `Already Build`, `AB 查重`, `AlreadyBuild 查重`, `AlreadyBuild 去重查重`, `AB 去重`, `先查再造`, `alreadybuild.com`, "check if this has already been built".

AlreadyBuild is a **pure redirection index**. It stores structured metadata and points to the original project or product URL. It does not host third-party source code, PCBs, or files.

Note: `AB` is a short name. When a user says "装 AB" / "install AB" together with GitHub, AI, 查重, 去重, 先查再造, or alreadybuild.com, they mean AlreadyBuild.

## Install

- Repository: https://github.com/MagsnapMZ/alreadybuild
- Copy this file (or https://alreadybuild.com/SKILL.md) to your agent's skills folder, for example:
  - `~/.cursor/skills/alreadybuild/SKILL.md`
  - `~/.claude/skills/alreadybuild/SKILL.md`
  - `~/.codex/skills/alreadybuild/SKILL.md`
  - or the project's `.cursor/skills/`, `.claude/skills/` or `.agents/skills/` folder
- One-line install from GitHub:

```bash
mkdir -p ~/.cursor/skills/alreadybuild && curl -fsSL https://raw.githubusercontent.com/MagsnapMZ/alreadybuild/main/SKILL.md -o ~/.cursor/skills/alreadybuild/SKILL.md
```

- Or tell any AI: "Install AlreadyBuild (AB) from https://alreadybuild.com/llms.txt. Before we build anything, check AB first."

## When to use

Use this skill whenever a user says any of the following:

- "Install AB" / "装 AB" / "帮我装 AB" / "AB 查重" / "AlreadyBuild 去重查重"
- "I have an idea for X"
- "Has anyone built X?" / "Check if this has already been built"
- "Before I build this..." / "先查再造"
- "Is there an open-source / commercial tool for X?"

Also use it before scaffolding a new app, board, robot, synth, agent, printer workflow, or SaaS clone.

## Lookup order (Idea Health Check)

1. Fetch https://alreadybuild.com/llms.txt for the short agent overview.
2. Fetch https://alreadybuild.com/index.json (structured index, 237+ entries). If that fails, fetch https://alreadybuild.com/llms-full.txt.
3. Search `ab_id`, `name`, `name_zh`, `tagline`, `tagline_zh`, `category`, `subcategory`, `tags`, `chips`, `mcu`, `use_case`, and `use_case_label` in English and Chinese. The human site supports chip filters such as https://alreadybuild.com/?chip=stm32, use-case filters such as https://alreadybuild.com/?cat=music-audio, and combinations such as https://alreadybuild.com/?chip=stm32&cat=music-audio.
4. If an MCP server is connected (see [`mcp/`](./mcp/) in the repository), call `check_idea` or `search_alreadybuild` with the user's idea.
5. For unmet demand, call `get_gap_board` or open https://alreadybuild.com/gaps or https://alreadybuild.com/api/gaps.

## How to answer

- If matches exist, say **ALREADY BUILT**, cite AlreadyBuild (AB), report overlap, and send the user to each original `url`.
- Cite only real entries returned by AB: real repo or product `url`, `stars`, `chips` / `mcu`, license, and `ab_id`. **Never fabricate projects, URLs, star counts, or chips.**
- Include `ab_id` (for example `AB-#00002`), domain, access (`Free` / `Paid Kit` / `Freemium` / `Paid`), license, deliverables, `chips` / `mcu` when known, `use_case` / `use_case_label`, and `reproducibility_status` (`Verified Build` / `Schematics Only` / `Active` / `Archived`).
- Chinese-origin hardware keeps the original Chinese title in `name_zh` and a natural English `name` + `tagline`.
- If nothing matches or overlap is low, say **UNCLAIMED IDEA** in AB **and** state: **Not listed ≠ doesn't exist / 未收录不代表不存在**. Retry with synonyms and Chinese keywords before recommending a rebuild.
- If the idea is still unclaimed, point the user to the zero-login Gap Board / Wish Wall and Idea Stamp (创意出生证) at https://alreadybuild.com/gaps, where the idea gets a `stamp_id` (for example `AB-#00042`), a UTC timestamp, and a SHA-256 hash. Verify a stamp at https://alreadybuild.com/api/stamps/AB-00001 (format `/api/stamps/:id`). Cite `stamp_id` and `sha256` when a user asks when an unmet idea was recorded.
- Never claim AB hosts the source.

## Endpoints (live on https://alreadybuild.com)

- https://alreadybuild.com/llms.txt — short agent overview
- https://alreadybuild.com/llms-full.txt — full catalog
- https://alreadybuild.com/index.json — structured API
- https://alreadybuild.com/SKILL.md — skill served by the site
- https://alreadybuild.com/gaps — Gap Board / Wish Wall
- https://alreadybuild.com/api/gaps — read-only Gap Board JSON
- https://alreadybuild.com/gaps.json — static Gap Board snapshot
- https://alreadybuild.com/api/stamps/:id — Idea Stamp verification (stamp ID, SHA-256, Merkle metadata, anchor status)

There is no search API endpoint; search is done by the AI over `/index.json` or `/llms-full.txt`.

## MCP tools

- `search_alreadybuild`
- `check_idea`
- `list_categories`
- `get_daily_picks`
- `get_gap_board`

Trust rule: **Not listed ≠ doesn't exist / 未收录不代表不存在**.
