import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "track_shipment",
  title: "Track shipment",
  description: "Look up a shipment's status and timeline by tracking code (e.g. AG-2026-001).",
  inputSchema: { tracking_code: z.string().trim().min(3).max(40).describe("Tracking code.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ tracking_code }, ctx) => {
    const { data, error } = await supabaseForUser(ctx).rpc("track_shipment", { _code: tracking_code });
    if (error) throw new ToolError(error.message);
    if (!data || !(data as { shipment?: unknown }).shipment) {
      return { content: [{ type: "text", text: "No shipment found for that code." }] };
    }
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  },
});
