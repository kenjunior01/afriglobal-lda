import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ShieldCheck } from "lucide-react";

type OAuthResult = { data: any; error: { message: string } | null };
type OAuthApi = {
  getAuthorizationDetails: (id: string) => Promise<OAuthResult>;
  approveAuthorization: (id: string) => Promise<OAuthResult>;
  denyAuthorization: (id: string) => Promise<OAuthResult>;
};
const oauth = () => (supabase.auth as unknown as { oauth: OAuthApi }).oauth;

export default function OAuthConsent() {
  const [params] = useSearchParams();
  const authorizationId = params.get("authorization_id") ?? "";
  const [details, setDetails] = useState<any>(null);
  const [email, setEmail] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!authorizationId) return setError("Pedido de autorização inválido ou em falta.");
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        const next = window.location.pathname + window.location.search;
        window.location.href = "/auth?next=" + encodeURIComponent(next);
        return;
      }
      setEmail(sess.session.user.email ?? "");
      try {
        const { data, error } = await oauth().getAuthorizationDetails(authorizationId);
        if (!active) return;
        if (error) return setError(error.message);
        const immediate = data?.redirect_url ?? data?.redirect_to;
        if (immediate && !data?.client) { window.location.href = immediate; return; }
        setDetails(data);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Erro ao carregar o pedido.");
      }
    })();
    return () => { active = false; };
  }, [authorizationId]);

  async function decide(approve: boolean) {
    setBusy(true);
    try {
      const { data, error } = approve
        ? await oauth().approveAuthorization(authorizationId)
        : await oauth().denyAuthorization(authorizationId);
      if (error) { setBusy(false); return setError(error.message); }
      const target = data?.redirect_url ?? data?.redirect_to;
      if (!target) { setBusy(false); return setError("O servidor não devolveu um endereço de retorno."); }
      window.location.href = target;
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error ? e.message : "A operação falhou.");
    }
  }

  const client = details?.client?.name ?? details?.client?.client_name ?? "uma aplicação";
  const scopes: string[] = String(details?.scope ?? details?.scopes ?? "").split(/[\s,]+/).filter(Boolean);
  const scopeLabel = (s: string) =>
    s === "email" ? "Partilhar o seu email" : s === "profile" ? "Partilhar o seu perfil básico" : s === "openid" ? "Confirmar a sua identidade" : `Permissão adicional: ${s}`;

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        {error ? (
          <CardContent className="p-6 text-sm text-destructive">Não foi possível carregar este pedido: {error}</CardContent>
        ) : !details ? (
          <CardContent className="p-6 flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> A carregar…</CardContent>
        ) : (
          <>
            <CardHeader>
              <ShieldCheck className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Ligar {client} à Afri Global Connect</CardTitle>
              <CardDescription>Isto permite que {client} use esta aplicação em seu nome{email ? ` (${email})` : ""}.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {details?.redirect_uri && <p className="text-muted-foreground break-all">Retorno: {details.redirect_uri}</p>}
              <ul className="list-disc pl-5 space-y-1">
                <li>Cotar preços e rastrear envios</li>
                <li>Ver os seus envios e pedidos a personal shoppers</li>
                {scopes.map((s) => <li key={s}>{scopeLabel(s)}</li>)}
              </ul>
              <p className="text-muted-foreground">Isto não contorna as permissões da aplicação.</p>
              <div className="flex gap-2">
                <Button className="flex-1" disabled={busy} onClick={() => decide(true)}>Aprovar</Button>
                <Button className="flex-1" variant="outline" disabled={busy} onClick={() => decide(false)}>Cancelar ligação</Button>
              </div>
            </CardContent>
          </>
        )}
      </Card>
    </main>
  );
}
