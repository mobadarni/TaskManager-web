
---

```markdown
# TaskManager Web (Vue 3 + Vite)

SPA for managing tasks:
- List/search/paginate
- Create/edit/delete
- Drag & drop reorder (current page)

## Requirements
- Node.js 18+ and npm

## Setup
```bash
cd TaskManager-web

# 1) install deps
npm install

# 2) copy env file
cp .env.example .env

# 3) edit .env
open -e .env
# Set:
# VITE_API_BASE=http://127.0.0.1:8000/api

# 4) dev server
npm run dev
# open the URL Vite prints (e.g., http://127.0.0.1:5173)



