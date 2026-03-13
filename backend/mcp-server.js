import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "ecommerce-mcp-server",
  version: "1.0.0"
});


// -----------------------------
// GET ALL PRODUCTS
// -----------------------------
server.tool(
  "get_all_products",
  "Fetch all products from ecommerce backend",
  {},
  async () => {

    try {

      const response = await fetch("http://localhost:3000/products");

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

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


// -----------------------------
// GET SINGLE PRODUCT
// -----------------------------
server.tool(
  "get_single_product",
  "Fetch a single product using product ID",
  {
    id: z.string().describe("Product ID to fetch")
  },
  async ({ id }) => {

    if (!id) {
      return {
        content: [
          {
            type: "text",
            text: "Product ID is required"
          }
        ],
        isError: true
      };
    }

    try {

      const response = await fetch(
        `http://localhost:3000/products/${id}`
      );

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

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
            text: `Failed to fetch product: ${error.message}`
          }
        ],
        isError: true
      };

    }

  }
);


// -----------------------------
// DELETE PRODUCT
// -----------------------------
server.tool(
  "delete_product",
  "Delete product using product ID",
  {
    id: z.string().describe("Product ID to delete")
  },
  async ({ id }) => {

    if (!id) {
      return {
        content: [
          {
            type: "text",
            text: "Product ID is required for deletion"
          }
        ],
        isError: true
      };
    }

    try {

      const response = await fetch(
        `http://localhost:3000/products/${id}`,
        {
          method: "DELETE"
        }
      );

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
            text: `Failed to delete product: ${error.message}`
          }
        ],
        isError: true
      };

    }

  }
);


// -----------------------------
// UPDATE PRODUCT
// -----------------------------
server.tool(
  "update_product",
  "Update product name or price using product ID",
  {
    id: z.string().describe("Product ID"),
    name: z.string().optional().describe("New product name"),
    price: z.number().optional().describe("New product price")
  },
  async ({ id, name, price }) => {

    if (!id) {
      return {
        content: [{ type: "text", text: "Product ID is required for update" }],
        isError: true
      };
    }

    if (!name && price === undefined) {
      return {
        content: [{ type: "text", text: "Provide at least name or price to update" }],
        isError: true
      };
    }

    try {
      const updateData = {};
      if (name) updateData.name = name;
      if (price !== undefined) updateData.price = price;

      const BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";

      const response = await fetch(`${BASE_URL}/products/${id}`, {
        method: "PATCH", // ✅ Changed back to PUT (standard REST for full/partial updates)
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorBody}`);
      }

      const data = await response.json();

      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }]
      };

    } catch (error) {
      return {
        content: [{ type: "text", text: `Failed to update product: ${error.message}` }],
        isError: true
      };
    }
  }
);
async function run() {

  const transport = new StdioServerTransport();

  await server.connect(transport);

  console.error("🚀 MCP Ecommerce Server running successfully");

}

run().catch((error) => {

  console.error("Fatal error:", error);

  process.exit(1);

});
