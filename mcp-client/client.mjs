import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const token = process.env.LAYOUT_PERSON_TOKEN;
if (!token) {
  console.error("Set LAYOUT_PERSON_TOKEN to a sandbox build grant (lgb_...).");
  process.exit(1);
}

const transport = new StreamableHTTPClientTransport(new URL("https://mcp.layout.link"), {
  requestInit: { headers: { Authorization: `Bearer ${token}` } },
});
const client = new Client({ name: "layout-food-ordering-api", version: "0.1.0" });
await client.connect(transport);

const { tools } = await client.listTools();
for (const tool of tools) console.log(tool.name);

const result = await client.callTool({
  name: "places",
  arguments: { query: "coffee", limit: 3 },
});
console.log(JSON.stringify(result.content, null, 2));

await client.close();
