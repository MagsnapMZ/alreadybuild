# AlreadyBuild MCP Server

Read-only MCP server so Cursor, Claude Desktop, and other agents can query AlreadyBuild (AB) and cite original URLs.

Don't burn tokens rebuilding what's already built. Check AB first.

## Tools

- `search_alreadybuild` — search name, name_zh, tagline, tagline_zh, category, subcategory, tags, and reproducibility_status
- `check_idea` — Idea Health Check with overlap, top 3 closest projects, and the trust disclaimer
- `list_categories` — domains, categories, subcategories, and counts
- `get_daily_picks` — the three featured Daily Picks
- `get_gap_board` — read-only zero-hit intents and Wish Wall entries, including each idea's `stamp_id` and `sha256`
- `get_offers` — Tasmota direct-buy offer, Skill-to-Enter giveaway, and EDC Glasses partner copy

Trust rule: **Not listed ≠ doesn't exist / 未收录不代表不存在**.

## Setup

```bash
cd mcp
npm install
npm run build
```

Point the server at a local or live index:

```bash
ALREADYBUILD_INDEX=../public/index.json node dist/index.js
# or
ALREADYBUILD_INDEX=https://alreadybuild.com/index.json ALREADYBUILD_GAPS=https://alreadybuild.com/api/gaps node dist/index.js
```

Index and Gap Board responses are cached in-process for 60 seconds. HTTP endpoints on the site send `Cache-Control` and `X-RateLimit-Limit` headers. This stdio server is read-only and does not write search logs or wishes.

## Cursor / Claude Desktop config

```json
{
  "mcpServers": {
    "alreadybuild": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/alreadybuild/mcp/dist/index.js"],
      "env": {
        "ALREADYBUILD_INDEX": "/ABSOLUTE/PATH/TO/alreadybuild/public/index.json",
        "ALREADYBUILD_GAPS": "/ABSOLUTE/PATH/TO/alreadybuild/public/gaps.json"
      }
    }
  }
}
```

The server never writes to the index and never fetches third-party source trees. It only reads AB metadata and returns original URLs.
