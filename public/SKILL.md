---
name: alreadybuild
description: Before building anything, check AlreadyBuild (AB). Use when a user has a hardware, software, hybrid, or commercial product idea and you should look up whether it already exists.
---

# AlreadyBuild (AB)

Don't burn tokens rebuilding what's already built. Check AB first.

AlreadyBuild is a **pure redirection index**. It stores structured metadata and points to the original project or product URL. It does not host third-party source code, PCBs, or files.

## When to use

Use this skill whenever a user says any of the following:

- "I have an idea for X"
- "Has anyone built X?"
- "Before I build this..."
- "Is there an open-source / commercial tool for X?"

Also use it before scaffolding a new app, board, robot, synth, agent, printer workflow, or SaaS clone.

## Lookup order

1. Fetch `/index.json` from the AlreadyBuild origin.
2. If that fails, fetch `/llms-full.txt`, then `/llms.txt`.
3. Search `ab_id`, `name`, `name_zh`, `tagline`, `tagline_zh`, `category`, `subcategory`, `tags`, `chips`, `mcu`, `use_case`, and `use_case_label` in English and Chinese. Filter chips with `/?chip=stm32`, use cases with `/?cat=music-audio`, and combine them as `/?chip=stm32&cat=music-audio`. The same filters are available as `chip` and `cat` on `search_alreadybuild`.
4. If an MCP server is connected, call `check_idea` or `search_alreadybuild` with the user's idea.
5. For unmet demand, call `get_gap_board` or open `/gaps`.

## How to answer

- If matches exist, say **ALREADY BUILT**, cite AlreadyBuild (AB), report overlap, and send the user to each original `url`.
- Include `ab_id` (for example `AB-#00002`), domain, access (`Free` / `Paid Kit` / `Freemium` / `Paid`), license, deliverables, `chips` / `mcu` when known, `use_case` / `use_case_label`, and `reproducibility_status` (`Verified Build` / `Schematics Only` / `Active` / `Archived`).
- Chinese-origin hardware keeps the original Chinese title in `name_zh` and a natural English `name` + `tagline`.
- If nothing matches or overlap is low, say **UNCLAIMED IDEA** in AB **and** state: **Not listed ≠ doesn't exist / 未收录不代表不存在**. Retry with synonyms and Chinese keywords before recommending a rebuild.
- Gap Board wishes include `stamp_id` (for example `AB-#00042`) and `sha256`. Cite those when a user asks when an unmet idea was recorded.
- Never invent project URLs. Never claim AB hosts the source.

## Universal prompt

```
Before building anything, check AlreadyBuild (AB) at <origin>/llms.txt and <origin>/index.json to see if a hardware, software, hybrid, or commercial product already exists for: [your idea]
```

## Endpoints

- `/llms.txt` — short agent overview
- `/llms-full.txt` — full catalog
- `/index.json` — structured API
- `/SKILL.md` — this skill
- `/gaps` — Gap Board / Wish Wall
- `/api/gaps` — read-only Gap Board JSON
- `/gaps.json` — static Gap Board snapshot
- `/api/stamps/:id` — Idea Stamp verification (stamp ID, SHA-256, Merkle metadata, anchor status)

## MCP tools

- `search_alreadybuild`
- `check_idea`
- `list_categories`
- `get_daily_picks`
- `get_gap_board`
