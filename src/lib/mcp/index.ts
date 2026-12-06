import { auth, defineMcp } from "@lovable.dev/mcp-js";
import quotePrice from "./tools/quote-price";
import trackShipment from "./tools/track-shipment";
import listMyShipments from "./tools/list-my-shipments";
import listMyShopperOrders from "./tools/list-my-shopper-orders";

const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "afri-global-connect",
  title: "Afri Global Connect",
  version: "0.1.0",
  instructions:
    "Tools for Afri Global Connect, a Mozambique logistics platform: quote shipping prices from Maputo, track shipments, and view the signed-in user's shipments and personal shopper orders.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [quotePrice, trackShipment, listMyShipments, listMyShopperOrders],
});
