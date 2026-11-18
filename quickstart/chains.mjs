const res = await fetch("https://api.layout.link/v1/public/chains");
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const { chains } = await res.json();
for (const chain of chains) console.log(chain.key, chain.name);
