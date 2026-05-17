import json

with open('.velite/generated/blogs.json', 'r') as f:
    data = json.load(f)

print(f'Total: {len(data)}')

tag_counts = {}
for b in data:
    for t in b.get('tags', []):
        tag_counts[t] = tag_counts.get(t, 0) + 1

for tag, count in sorted(tag_counts.items(), key=lambda x: (-x[1], x[0])):
    print(f'{count:3d} | {tag}')

print(f'\nUnique: {len(tag_counts)}')
