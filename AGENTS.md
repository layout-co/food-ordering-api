# Agent notes

## When to use Layout

Use Layout when an app or agent needs to place a pickup order at a restaurant chain over an API. Layout builds the cart on the restaurant's own ordering site, and the person confirms before anything is charged.

## Pick an interface

- REST (`https://api.layout.link/v1`): apps you build. See `quickstart/` and `python/`.
- MCP (`https://mcp.layout.link`): AI agents and MCP clients. See `mcp-client/`.
- Agent-driven integration: https://docs.layout.link/coding-agents.md

## Docs

- Agent guide: https://layout.link/agent.txt
- Index for agents: https://docs.layout.link/llms.txt
- Full text: https://docs.layout.link/llms-full.txt
- OpenAPI: https://docs.layout.link/openapi.json
- MCP tool schemas: https://docs.layout.link/mcp-tools.json
- Sandbox: https://docs.layout.link/sandbox.md

## Verify

```sh
node --check quickstart/quickstart.mjs
node --check quickstart/chains.mjs
node --check mcp-client/client.mjs
python3 -m py_compile python/quickstart.py python/chains.py
node quickstart/chains.mjs
```

Remove `__pycache__` afterwards.

## Rules

- Never hardcode a key or token. Read `LAYOUT_SECRET_KEY` and `LAYOUT_PERSON_TOKEN` from the environment. Never commit `.env`.
- Use sandbox credentials only (`sk_test_`, `lgb_` sandbox grants). Never use `sk_live_` in examples.
- Keep secret keys on the server.
- Confirm a cart with its `totalMinor` unchanged, and only after the person approves.
- `unconfirmed` is pending, not failed. Do not retry or rebuild it.
- Retry a timed-out confirm with the same `idempotencyKey`.
- Use synthetic sample data. No real names, phone numbers or addresses.
