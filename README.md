# Ignite Vibe Coder 🚀🔥

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Model Context Protocol](https://img.shields.io/badge/MCP-Ready-blueviolet?style=for-the-badge)](https://modelcontextprotocol.io/)
[![Groq Fast](https://img.shields.io/badge/Powered%20by-Groq-f36e00?style=for-the-badge)](https://groq.com/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)

**The ultimate, highly powerful background assistant designed exclusively for "vibe coders".** 

Vibe coders move fast, generating code rapidly with AI, but often miss deep architectural logic flaws or edge cases. Ignite runs silently in the background of your IDE, using blazing-fast AI (Groq) to catch what standard linters miss. 

## 🧠 Architecture (Hybrid LSP + MCP)

Ignite is a world-first hybrid tool. It acts as both a **Language Server Protocol (LSP)** for your IDE, and a **Model Context Protocol (MCP)** server for cloud AI agents (like Claude Desktop or Cursor).

## ✨ "Ignite Level" Features

1. **Intent vs Reality Engine:** Checks if your code compiles AND matches your comment intent.
2. **The "Butterfly Effect" Predictor:** Uses `ts-morph` to instantly warn what files will break when you modify a function.
3. **"Phantom Execution" (Fuzzing):** Sandboxes and fuzz-tests your function in the background before you save.
4. **Vibe Coder Analytics:** Connects to Supabase to log your most frequent logic flaws over time.

## 🛠️ Step-by-Step Setup

```bash
git clone https://github.com/thecnical/Ignite-Vibe-Coder.git
cd Ignite-Vibe-Coder
npm install
npm run build
Configure .env with GROQ_API_KEY and SUPABASE_URL/SUPABASE_ANON_KEY.

MCP Server (For Claude/Cursor): Add to Claude Desktop config: "args": ["/absolute/path/to/Ignite-Vibe-Coder/dist/mcp-server.js"]

Cloud Deployment: Use Render via the provided render.yaml (Deploy as Web Service, exposed via SSE).

LSP Server (IDE Integration): node /path/to/Ignite-Vibe-Coder/dist/server.js --stdio
```

## 📦 Install, Build, and Push to GitHub

```bash
npm install
npm run build
git add .
git commit -m "feat: Initial commit of Ignite Vibe Coder hybrid architecture"
git push -u origin main
```
