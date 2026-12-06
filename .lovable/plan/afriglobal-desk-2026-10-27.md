# AfriGlobal Desk

A conversational shipping desk at /desk (and replacing the current Assistente). The customer writes in plain words; the Desk guides them to a confirmed pickup request with a tracking code.

## Flow for the customer
1. Customer writes: "Preciso enviar 15 caixas de roupa de Maputo para Nampula na próxima semana."
2. Desk detects cargo type, quantity, origin, destination and date.
3. Desk asks only for what is missing: weight, dimensions, pickup address, phone.
4. Desk shows: price estimate (existing price table), ordinary vs dangerous cargo, list of required documents (e.g. FDS/MSDS, UN number for dangerous cargo; invoice/ID for general cargo).
5. Customer taps "Confirmar recolha" (must be signed in): a pickup request is created with a tracking code (AG-XXXXXX) and appears in /conta and in the team panel.
6. A receipt/quote document (PDF-style printable page) is available for each request; final invoice issued by the team once the price is confirmed.
7. Status updates, delays, route changes and missing documents are sent by the existing WhatsApp alerts and the in-app bell.

## For businesses
- "Envios habituais": save a shipment as a template (products, route, usual volume). Next time, one tap repeats it with a new date.
- Desk remembers the business's last routes and products and suggests them, using only that customer's own data.

## Team panel
- New "Pedidos de recolha" list: confirm price, assign driver, mark "documentação em falta" or "atraso" (each triggers a customer alert).

## Limits to be honest about
- The Desk uses AI, and the workspace currently has no AI credits (the blog was paused for this). Credits must be added for the Desk to understand free text; without them it falls back to a simple step-by-step form.
- Replying inside WhatsApp itself (customer writes to the company number and the bot answers) needs WhatsApp Business connected and a newer app setup; this plan covers the website Desk, with a "continue on WhatsApp" button.
- Invoices are receipts/quotes, not certified tax invoices (no NUIT/fiscal series data yet).

## Technical details
- Edge function `desk-agent`: multi-turn, Lovable AI Gateway (default model, Responses API, structured output), returns extracted fields + next question; pricing computed client-side with `calculatePrice`.
- Tables: `pickup_requests` (user-owned, links to `shipments` when confirmed, docs checklist, status), `shipment_templates` (user-owned). RLS by auth.uid(), admin via has_role; GRANTs included.
- Confirming creates a `shipments` row via security-definer RPC that generates the tracking code; existing notification + whatsapp-notify triggers handle alerts. New event types: delay, route_change, docs_missing.
- Printable receipt route `/recibo/:id`.
- Tests for document-requirement rules and code format.
