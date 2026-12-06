import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_my_shopper_orders",
  title: "List my personal shopper orders",
  description: "List personal shopper orders placed by the signed-in user and their status.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    const { data, error } = await supabaseForUser(ctx)
      .from("shopper_orders")
      .select("id,item_description,quantity,budget_mzn,destination_city,status,created_at")
      .eq("customer_user_id", ctx.getUserId() ?? "")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new ToolError(error.message);
    const rows = data ?? [];
    return {
      content: [{ type: "text", text: rows.length ? JSON.stringify(rows) : "No personal shopper orders." }],
      structuredContent: { orders: rows },
    };
  },
});
