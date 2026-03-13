import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new McpServer({
    name: "product-mcp-server-stdio",
    version: "1.0.0"
});

server.tool(
    "get_all_products",
    "Fetch all products from ecommerce backend",
    {},
    async () => {
        try {
            const response = await fetch("http://localhost:3000/products");
            const data = await response.json();

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(data, null, 2)
                    }
                ]
            };
        } catch (error) {
            return {
                content: [
                    {
                        type: "text",
                        text: `Failed to fetch products: ${error.message}`
                    }
                ],
                isError: true
            };
        }
    }
);

async function run() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("MCP Server successfully started via Stdio");
}

run().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
