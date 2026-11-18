import json
import os
import random
import sys
import time
import urllib.error
import urllib.request
import uuid

BASE = "https://api.layout.link/v1"
SECRET = os.environ.get("LAYOUT_SECRET_KEY", "")

if not SECRET.startswith("sk_test_"):
    sys.exit("Set LAYOUT_SECRET_KEY to a sandbox key (sk_test_...).")


def call(path, method="GET", token=SECRET, body=None):
    data = None if body is None else json.dumps(body).encode()
    req = urllib.request.Request(
        BASE + path,
        data=data,
        method=method,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req) as res:
            raw = res.read()
    except urllib.error.HTTPError as err:
        sys.exit(f"{method} {path} -> {err.code} {err.read().decode()}")
    return json.loads(raw) if raw else {}


def wait_for_cart(cart_id, token):
    while True:
        cart = call(f"/carts/{cart_id}", token=token)["cart"]
        if cart["status"] == "closed" and cart.get("replacedBy"):
            cart_id = cart["replacedBy"]
            continue
        if cart["status"] != "building":
            return cart
        time.sleep(2.5)


phone = "+1500555" + f"{random.randrange(10000):04d}"
user = call("/users", "POST", body={"firstName": "Test", "lastName": "User", "phone": phone})

try:
    call(f"/users/{user['id']}/verify", "POST", body={"code": "000000"})
    grant = call(f"/users/{user['id']}/grant", "POST")

    building = call(
        "/carts",
        "POST",
        token=grant["token"],
        body={
            "request": "a latte",
            "placeId": "test_place_carted",
            "idempotencyKey": str(uuid.uuid4()),
        },
    )["cart"]

    cart = wait_for_cart(building["id"], grant["token"])
    if cart["status"] != "ready":
        sys.exit(f"Cart ended {cart['status']}")
    print("Cart ready, totalMinor:", cart["totalMinor"])

    order = call(
        f"/carts/{cart['id']}/confirm",
        "POST",
        token=grant["token"],
        body={"expectedTotalMinor": cart["totalMinor"], "idempotencyKey": str(uuid.uuid4())},
    )["order"]

    final = call(f"/orders/{order['id']}")
    while final["state"] not in ("placed", "failed", "unconfirmed"):
        time.sleep(2.5)
        final = call(f"/orders/{order['id']}")
    print("Order", final["id"], final["state"], "simulated:", final.get("simulated"))
finally:
    call(f"/users/{user['id']}", "DELETE")
