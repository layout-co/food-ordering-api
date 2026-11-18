import { randomUUID } from "node:crypto";

const BASE = "https://api.layout.link/v1";
const secret = process.env.LAYOUT_SECRET_KEY;

if (!secret || !secret.startsWith("sk_test_")) {
  console.error("Set LAYOUT_SECRET_KEY to a sandbox key (sk_test_...).");
  process.exit(1);
}

async function call(path, { method = "GET", token = secret, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${JSON.stringify(data)}`);
  return data;
}

const phone = "+1500555" + String(Math.floor(Math.random() * 10000)).padStart(4, "0");
const user = await call("/users", {
  method: "POST",
  body: { firstName: "Test", lastName: "User", phone },
});
await call(`/users/${user.id}/verify`, { method: "POST", body: { code: "000000" } });

const grant = await call(`/users/${user.id}/grant`, { method: "POST" });

const { cart: building } = await call("/carts", {
  method: "POST",
  token: grant.token,
  body: {
    request: "a latte",
    placeId: "test_place_carted",
    idempotencyKey: randomUUID(),
  },
});

let cart = building;
while (cart.status === "building") {
  await new Promise((r) => setTimeout(r, 2500));
  ({ cart } = await call(`/carts/${building.id}`, { token: grant.token }));
}
if (cart.status !== "ready") throw new Error(`Cart ended ${cart.status}`);
console.log("Cart ready, totalMinor:", cart.totalMinor);

const { order } = await call(`/carts/${cart.id}/confirm`, {
  method: "POST",
  token: grant.token,
  body: { expectedTotalMinor: cart.totalMinor, idempotencyKey: randomUUID() },
});

let final = await call(`/orders/${order.id}`);
while (!["placed", "failed", "unconfirmed"].includes(final.state)) {
  await new Promise((r) => setTimeout(r, 2500));
  final = await call(`/orders/${order.id}`);
}
console.log("Order", final.id, final.state, "simulated:", final.simulated);

await call(`/users/${user.id}`, { method: "DELETE" });
