import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_my_shipments",
  title: "List my shipments",
  description: "List the shipments linked to the signed-in user's account.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_input, ctx) => {
    const { data, error } = await supabaseForUser(ctx)
      .from("shipments")
      .select("tracking_code,status,origin,destination,cargo_type,weight,estimated_delivery,updated_at")
      .eq("customer_user_id", ctx.getUserId() ?? "")
      .order("updated_at", { ascending: false })
      .limit(50);
    if (error) throw new ToolError(error.message);
    const rows = data ?? [];
    return {
      content: [{ type: "text", text: rows.length ? JSON.stringify(rows) : "No shipments linked to this account." }],
      structuredContent: { shipments: rows },
    };
  },
});
