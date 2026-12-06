import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { calculatePrice } from "../../../data/pricingData";

export default defineTool({
  name: "quote_price",
  title: "Quote shipping price",
  description: "Estimate the Afri Global shipping price (MZN, VAT included) from Maputo for a route, cargo type and weight.",
  inputSchema: {
    route: z.enum(["tete_quelimane", "nampula_nacala_lichinga_pemba", "beira_chimoio"]).describe("Destination route group."),
    cargo_type: z
      .enum(["carga_geral", "animais_vivo", "carga_perigosa", "carga_especial", "emplasticacao", "expresso"])
      .describe("Cargo type."),
    weight_kg: z.number().positive().max(150).describe("Weight in kg (1-150)."),
    document_envelope: z.boolean().optional().describe("True for a documents envelope."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ route, cargo_type, weight_kg, document_envelope }) => {
    const r = calculatePrice(route, cargo_type, weight_kg, document_envelope ?? false);
    return {
      content: [{ type: "text", text: `${r.breakdown}. Total: ${r.total} MZN (subtotal ${r.subtotal}, IVA ${r.tax}).` }],
      structuredContent: { subtotal: r.subtotal, tax: r.tax, total: r.total, breakdown: r.breakdown },
    };
  },
});
