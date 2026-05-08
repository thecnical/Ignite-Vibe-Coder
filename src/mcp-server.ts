import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { ButterflyEffectEngine } from "./butterfly";
import { PhantomExecutionEngine } from "./phantom";
import { AIBrain } from "./brain";
import express from "express";
import cors from "cors";

export class IgniteMCPServer {
    private server: Server;
    private butterfly: ButterflyEffectEngine;
    private phantom: PhantomExecutionEngine;
    private brain: AIBrain;

    constructor() {
        this.server = new Server(
            { name: "ignite-vibe-coder-mcp", version: "1.0.0" },
            { capabilities: { tools: {} } }
        );

        this.butterfly = new ButterflyEffectEngine();
        this.phantom = new PhantomExecutionEngine();
        this.brain = new AIBrain();

        this.setupHandlers();
    }

    private setupHandlers() {
        this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
            tools: [
                {
                    name: "analyze_butterfly_effect",
                    description: "Analyzes what other files will break if a specific function is modified.",
                    inputSchema: {
                        type: "object",
                        properties: {
                            filePath: { type: "string" },
                            functionName: { type: "string" }
                        },
                        required: ["filePath", "functionName"]
                    }
                },
                {
                    name: "phantom_fuzz_function",
                    description: "Silently executes a function in a sandbox with fuzzy inputs.",
                    inputSchema: {
                        type: "object",
                        properties: {
                            functionCode: { type: "string" },
                            functionName: { type: "string" },
                            fuzzyArgs: { type: "array", items: { type: "any" } }
                        },
                        required: ["functionCode", "functionName", "fuzzyArgs"]
                    }
                },
                {
                    name: "explain_intent_vs_reality",
                    description: "Deep dive analysis of code vs intent.",
                    inputSchema: {
                        type: "object",
                        properties: {
                            codeBlock: { type: "string" },
                            context: { type: "string" }
                        },
                        required: ["codeBlock"]
                    }
                }
            ]
        }));

        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            if (request.params.name === "analyze_butterfly_effect") {
                const args = request.params.arguments as any;
                const impacts = this.butterfly.analyzeImpact(args.filePath, args.functionName);
                return { content: [{ type: "text", text: JSON.stringify({ impactedFiles: impacts }, null, 2) }] };
            }

            if (request.params.name === "phantom_fuzz_function") {
                const args = request.params.arguments as any;
                const result = await this.phantom.fuzzTestFunction(args.functionCode, args.functionName, args.fuzzyArgs);
                return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
            }

            if (request.params.name === "explain_intent_vs_reality") {
                const args = request.params.arguments as any;
                const bugs = await this.brain.analyzeIntentVsReality(args.codeBlock, args.context || "");
                return { content: [{ type: "text", text: JSON.stringify({ insights: bugs }, null, 2) }] };
            }

            throw new Error(`Tool not found`);
        });
    }

    async start() {
        const port = process.env.PORT ? parseInt(process.env.PORT) : null;

        if (port) {
            const app = express();
            app.use(cors());
            
            let sseTransport: SSEServerTransport;

            app.get("/sse", async (req, res) => {
                sseTransport = new SSEServerTransport("/message", res);
                await this.server.connect(sseTransport);
            });

            app.post("/message", express.json(), async (req, res) => {
                if (sseTransport) {
                    await sseTransport.handlePostMessage(req, res);
                } else {
                    res.status(500).send("SSE transport not connected");
                }
            });

            app.listen(port, () => {
                console.log(`Ignite MCP Server running on SSE at http://localhost:${port}`);
            });
            
        } else {
            const transport = new StdioServerTransport();
            await this.server.connect(transport);
        }
    }
}

if (require.main === module) {
    const server = new IgniteMCPServer();
    server.start().catch(console.error);
}
