import json

with open('.velite/generated/blogs.json', 'r') as f:
    data = json.load(f)

for b in data:
    title = b['title']
    tags = b.get('tags', [])
    if 'DSA' in title.lower() or 'Data Structure' in title or 'Recursion' in title or 'Algorithm' in title:
        if 'DSA' not in tags:
            print(f'MISSING DSA: {title[:60]} | {tags}')
    if 'React' in title or 'Next.js' in title or 'Frontend' in title or 'CSS' in title or 'Tailwind' in title:
        if 'Frontend' not in tags:
            print(f'MISSING Frontend: {title[:60]} | {tags}')
    if 'MCP' in title or 'AI Agent' in title or 'Claude' in title:
        if 'AI' not in tags:
            print(f'MISSING AI: {title[:60]} | {tags}')
    if 'Career' in title or 'Engineer' in title.lower() or 'Leader' in title:
        if 'Career' not in tags and 'Life' not in tags:
            print(f'MISSING Career/Life: {title[:60]} | {tags}')
