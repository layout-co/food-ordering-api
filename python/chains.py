import json
import urllib.request

with urllib.request.urlopen("https://api.layout.link/v1/public/chains") as res:
    chains = json.load(res)["chains"]
for chain in chains:
    print(chain["key"], chain["name"])
