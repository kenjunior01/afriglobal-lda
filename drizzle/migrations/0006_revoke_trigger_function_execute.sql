REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.guard_shopper_status() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.guard_order_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_shopper_order() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_shipment_event() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.claim_shipment(text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.list_verified_shoppers() FROM PUBLIC, anon, authenticated;