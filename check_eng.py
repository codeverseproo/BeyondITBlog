import json

with open('.velite/generated/blogs.json', 'r') as f:
    data = json.load(f)

for b in data:
    if 'Engineering' in b.get('tags', []):
        print(f"{b['title'][:60]} | {b['tags']}")
