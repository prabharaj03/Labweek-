import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { exec } from "child_process";


const BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";

const server = new McpServer({
  name: "ecommerce-mcp-server",
  version: "1.0.0"
});
let authToken = null;
let currentUser = null;

function getAuthHeaders() {
  const headers = { "Content-Type": "application/json" };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  return headers;
  
}

// Helper: open URL in default browser
function openBrowser(url) {
  const cmd =
    process.platform === "win32"
      ? `start "" "${url}"`
      : process.platform === "darwin"
      ? `open "${url}"`
      : `xdg-open "${url}"`;
  exec(cmd);
}



// stores the pending state for check_auth to use
let pendingAuthState = null;

server.tool(
  "start_login",
  "Opens the browser login page. After calling this, wait for the user to say they have logged in, then call check_auth_status.",
  {},
  async () => {
    try {
      const initiateRes = await fetch(`${BASE_URL}/api/auth/initiate`);
      if (!initiateRes.ok) throw new Error("Failed to initiate auth flow");
      const { state, loginUrl } = await initiateRes.json();

      pendingAuthState = state;
      openBrowser(loginUrl);

      return {
        content: [
          {
            type: "text",
            text: `🔐 Browser login page opened.\nPlease log in at: ${loginUrl}\n\nAfter logging in, call the 'check_auth_status' tool to complete authentication.`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          { type: "text", text: `❌ Failed to start login: ${error.message}` },
        ],
        isError: true,
      };
    }
  }
);

server.tool(
  "check_auth_status",
  "Check if the user has completed browser login. Call this after the user says they have logged in.",
  {},
  async () => {
    if (!pendingAuthState) {
      return {
        content: [
          {
            type: "text",
            text: "❌ No login in progress. Use 'start_login' first.",
          },
        ],
        isError: true,
      };
    }

    try {
      const res = await fetch(
        `${BASE_URL}/api/auth/poll/${pendingAuthState}`
      );
      const data = await res.json();

      if (data.completed) {
        authToken = data.token;
        currentUser = data.user;
        pendingAuthState = null;

        return {
          content: [
            {
              type: "text",
              text: `✅ Successfully authenticated as ${currentUser?.email || "user"}\nRole: ${currentUser?.role || currentUser?.role_name || "user"}\n\nYou can now use all e-commerce tools.`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: "text",
            text: "⏳ Login not completed yet. Please finish logging in on the browser, then ask me to check again.",
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `❌ Failed to check auth: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }
);

server.resource(
  "auth://status",
  "Current authentication status",
  "text/plain",
  async () => {
    if (authToken && currentUser) {
      return {
        contents: [
          {
            uri: "auth://status",
            mimeType: "text/plain",
            text: `Authenticated as: ${currentUser.name}\nEmail: ${currentUser.email}\nRole: ${currentUser.role}`
          }
        ]
      };
    } else {
      return {
        contents: [
          {
            uri: "auth://status",
            mimeType: "text/plain",
            text: "Not authenticated. Please use the 'login' prompt to authenticate."
          }
        ]
      };
    }
  }
);



server.tool(
  "logout",
  "Logout from the e-commerce API",
  {},
  async () => {
    authToken = null;
    currentUser = null;
    return {
      content: [
        {
          type: "text",
          text: "✅ Successfully logged out"
        }
      ]
    };
  }
);

server.tool(
  "get_all_products",
  "Fetch all products from ecommerce backend (requires authentication)",
  {},
  async () => {
    if (!authToken) {
      return {
        content: [
          {
            type: "text",
            text: "❌ Not authenticated. Please use the 'login' tool first with your email and password."
          }
        ],
        isError: true
      };
    }

    try {
      const response = await fetch(`${BASE_URL}/products/all`, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        if (response.status === 401) {
          authToken = null;
          currentUser = null;
          throw new Error("Token expired or invalid. Please login again.");
        }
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

server.tool(
  "get_single_product",
  "Fetch a single product using product ID (requires authentication)",
  {
    id: z.string().describe("Product ID to fetch")
  },
  async ({ id }) => {
    if (!authToken) {
      return {
        content: [
          {
            type: "text",
            text: "❌ Not authenticated. Please use the 'login' tool first."
          }
        ],
        isError: true
      };
    }

    try {
      const response = await fetch(`${BASE_URL}/products/get/${id}`, {
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        if (response.status === 401) {
          authToken = null;
          currentUser = null;
          throw new Error("Token expired. Please login again.");
        }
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

server.tool(
  "add_product",
  "Add a new product (requires admin authentication)",
  {
    name: z.string().describe("Product name"),
    price: z.number().describe("Product price")
  },
  async ({ name, price }) => {
    if (!authToken) {
      return {
        content: [
          {
            type: "text",
            text: "❌ Not authenticated. Please use the 'login' tool first."
          }
        ],
        isError: true
      };
    }

    try {
      const response = await fetch(`${BASE_URL}/product/add`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ name, price })
      });

      if (!response.ok) {
        const errorBody = await response.text();
        if (response.status === 401) {
          authToken = null;
          currentUser = null;
          throw new Error("Token expired. Please login again.");
        }
        if (response.status === 403) {
          throw new Error("Access denied. Admin role required.");
        }
        throw new Error(`Server error: ${response.status} - ${errorBody}`);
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
            text: `Failed to add product: ${error.message}`
          }
        ],
        isError: true
      };
    }
  }
);

server.tool(
  "update_product",
  "Update product name or price using product ID (requires admin authentication)",
  {
    id: z.string().describe("Product ID"),
    name: z.string().optional().describe("New product name"),
    price: z.number().optional().describe("New product price")
  },
  async ({ id, name, price }) => {
    if (!authToken) {
      return {
        content: [
          {
            type: "text",
            text: "❌ Not authenticated. Please use the 'login' tool first."
          }
        ],
        isError: true
      };
    }

    if (!name && price === undefined) {
      return {
        content: [
          {
            type: "text",
            text: "Provide at least name or price to update"
          }
        ],
        isError: true
      };
    }

    try {
      const updateData = {};
      if (name) updateData.name = name;
      if (price !== undefined) updateData.price = price;

      const response = await fetch(`${BASE_URL}/products/upadate/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        const errorBody = await response.text();
        if (response.status === 401) {
          authToken = null;
          currentUser = null;
          throw new Error("Token expired. Please login again.");
        }
        if (response.status === 403) {
          throw new Error("Access denied. Admin role required.");
        }
        throw new Error(`Server error: ${response.status} - ${errorBody}`);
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
            text: `Failed to update product: ${error.message}`
          }
        ],
        isError: true
      };
    }
  }
);

server.tool(
  "delete_product",
  "Delete product using product ID (requires admin authentication)",
  {
    id: z.string().describe("Product ID to delete")
  },
  async ({ id }) => {
    if (!authToken) {
      return {
        content: [
          {
            type: "text",
            text: "❌ Not authenticated. Please use the 'login' tool first."
          }
        ],
        isError: true
      };
    }

    try {
      const response = await fetch(`${BASE_URL}/products/delete/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });

      if (!response.ok) {
        const errorBody = await response.text();
        if (response.status === 401) {
          authToken = null;
          currentUser = null;
          throw new Error("Token expired. Please login again.");
        }
        if (response.status === 403) {
          throw new Error("Access denied. Admin role required.");
        }
        throw new Error(`Server error: ${response.status} - ${errorBody}`);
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
            text: `Failed to delete product: ${error.message}`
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
  console.error("🚀 MCP Ecommerce Server running - Use 'login' tool to authenticate");
}

run().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});




































