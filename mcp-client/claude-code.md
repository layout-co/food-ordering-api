# Add Layout to an MCP client

Layout's MCP server is `https://mcp.layout.link` (streamable HTTP). It takes a bearer token in the `Authorization` header.

The docs do not publish a client config snippet. The Claude Code command below uses Claude Code's own `claude mcp add` syntax with the documented URL and header, and the JSON uses the common `mcpServers` shape. Check your client's docs if it differs.

Claude Code:

```sh
claude mcp add --transport http layout https://mcp.layout.link --header "Authorization: Bearer $LAYOUT_PERSON_TOKEN"
```

Cursor (`.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "layout": {
      "url": "https://mcp.layout.link",
      "headers": { "Authorization": "Bearer ${env:LAYOUT_PERSON_TOKEN}" }
    }
  }
}
```

Use a sandbox build grant (`lgb_`) so no real order is placed. Never use an application secret key as the token.
