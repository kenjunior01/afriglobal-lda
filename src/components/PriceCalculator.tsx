import { useEnglishCopy } from '@/lib/english-copy';
import { useState, useMemo } from 'react';
import { Calculator, Package, MapPin, Scale, Send, MessageCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import CargoGuide from '@/components/CargoGuide';
import { routes, cargoTypes, calculatePrice, Route, CargoType } from '@/data/pricingData';
import { company } from '@/config/company';
import { useLang } from '@/contexts/LanguageContext';
import { cargoGuide } from '@/data/cargoGuide';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { requestAccountPath } from '@/lib/chat-actions';
import { openConversation } from '@/lib/conversations';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface CustomerData {
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
}

const PriceCalculator = () => {
  const tr = useEnglishCopy();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sending, setSending] = useState(false);
  const { lang } = useLang();
  const en = lang === 'en';
  const [route, setRoute] = useState<Route>('tete_quelimane');
  const [cargoType, setCargoType] = useState<CargoType>('carga_geral');
  const [weight, setWeight] = useState<number>(10);
  const [isDocumentEnvelope, setIsDocumentEnvelope] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [customerData, setCustomerData] = useState<CustomerData>({
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  });

  const priceResult = useMemo(() => {
    return calculatePrice(route, cargoType, weight, isDocumentEnvelope);
  }, [route, cargoType, weight, isDocumentEnvelope]);

  const selectedRoute = routes.find(r => r.id === route);
  const selectedCargo = cargoTypes.find(c => c.id === cargoType);
  const cargoName = cargoGuide.find(c => c.id === cargoType)?.[lang].name ?? selectedCargo?.name;
  const breakdown = en ? (isDocumentEnvelope ? `Document envelope: ${priceResult.subtotal} MZN` : priceResult.breakdown.replace(selectedCargo?.name ?? '', cargoName ?? '')) : priceResult.breakdown;

  const generateWhatsAppMessage = () => {
    const message = en ? `*SHIPMENT REQUEST - AFRI GLOBAL*\nRoute: ${selectedRoute?.name}\nCargo: ${cargoName}\nWeight: ${isDocumentEnvelope ? 'Document envelope' : `${weight} kg`}\nSubtotal: ${priceResult.subtotal} MZN\nVAT (16%): ${priceResult.tax} MZN\nTotal: ${priceResult.total} MZN\nName: ${customerData.name}\nPhone: ${customerData.phone}\nEmail: ${customerData.email || 'Not provided'}\nPickup address: ${customerData.address}\nNotes: ${customerData.notes}\nAwaiting confirmation.` : `🚚 *SOLICITAÇÃO DE ENVIO - AFRI GLOBAL*

📦 *Detalhes do Envio:*
• Rota: ${selectedRoute?.name}
• Tipo de Carga: ${selectedCargo?.name}
• Peso: ${isDocumentEnvelope ? 'Envelope de Documentos' : `${weight} kg`}

💰 *Orçamento:*
• Subtotal: ${priceResult.subtotal.toLocaleString()} MZN
• IVA (16%): ${priceResult.tax.toLocaleString()} MZN
• *Total: ${priceResult.total.toLocaleString()} MZN*

👤 *Dados do Cliente:*
• Nome: ${customerData.name}
• Telefone: ${customerData.phone}
• Email: ${customerData.email || 'Não informado'}
• Morada: ${customerData.address}
${customerData.notes ? `• Observações: ${customerData.notes}` : ''}

_Aguardo confirmação para prosseguir com o envio._`;

    return encodeURIComponent(message);
  };

  const handleWhatsAppSubmit = () => {
    const accountPath = requestAccountPath(user?.id, '/cotar');
    if (accountPath) { navigate(accountPath); return; }
    if (!customerData.name || !customerData.phone || !customerData.address) {
      alert(tr("Por favor, preencha os campos obrigatórios: Nome, Telefone e Morada."));
      return;
    }

    const message = generateWhatsAppMessage();
    window.open(`https://wa.me/${company.whatsapp}?text=${message}`, '_blank');
  };

  const sendInPlatform = async () => {
    const accountPath = requestAccountPath(user?.id, '/cotar');
    if (accountPath) { navigate(accountPath); return; }
    if (!customerData.name.trim() || !customerData.phone.trim() || !customerData.address.trim()) return toast.error(tr('Por favor, preencha os campos obrigatórios: Nome, Telefone e Morada.'));
    setSending(true);
    try {
      const id = await openConversation('support', null, en ? 'Transport quote' : 'Cotação de transporte');
      const result = await supabase.rpc('send_conversation_message', { _conversation_id: id, _message_id: crypto.randomUUID(), _body: decodeURIComponent(generateWhatsAppMessage()), _attachment: null });
      if (result.error) throw new Error();
      navigate(`/mensagens/${id}`);
    } catch { toast.error(tr('Não foi possível enviar o pedido')); } finally { setSending(false); }
  };

  return (
    <section id="calculadora" className="py-8 pb-24 md:pb-8 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Calculator className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-foreground">{tr("Calcular Preço")}</h2>
            <p className="text-sm text-muted-foreground">{tr("Estimativa instantânea")}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Calculator Form */}
          <div className="space-y-4 p-6 rounded-2xl bg-card border border-border shadow-sm">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              {tr("Detalhes do Envio")}
            </h3>

            {/* Route Selection */}
            <div className="space-y-2">
              <Label className="text-sm">{tr("Rota de Destino")}</Label>
              <Select value={route} onValueChange={(value: Route) => setRoute(value)}>
                <SelectTrigger>
                  <SelectValue placeholder={tr("Selecione a rota")} />
                </SelectTrigger>
                <SelectContent>
                  {routes.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Cargo Type */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">{tr("Tipo de Carga")}</Label>
                <CargoGuide initial={cargoType} onSelect={setCargoType} trigger={<Button type="button" variant="ghost" size="sm" className="h-auto whitespace-normal text-xs font-medium text-primary">{tr("Não sabe? Ver guia")}</Button>} />
              </div>
              <Select value={cargoType} onValueChange={(value: CargoType) => setCargoType(value)}>
                <SelectTrigger>
                  <SelectValue placeholder={tr("Selecione o tipo")} />
                </SelectTrigger>
                <SelectContent>
                  {cargoTypes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {cargoGuide.find(g => g.id === c.id)?.[lang].name ?? c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Document Envelope */}
            <div className="flex items-center space-x-3 p-3 rounded-xl bg-muted/50">
              <Checkbox 
                id="envelope" 
                checked={isDocumentEnvelope}
                onCheckedChange={(checked) => setIsDocumentEnvelope(checked as boolean)}
              />
              <Label htmlFor="envelope" className="text-sm cursor-pointer">
                {tr("Envelope de Documentos (até 500g)")}
              </Label>
            </div>

            {/* Weight */}
            {!isDocumentEnvelope && (
              <div className="space-y-2">
                <Label className="text-sm">{tr("Peso (kg)")}</Label>
                <Input 
                  type="number" 
                  min="1" 
                  max="150"
                  value={weight}
                  onChange={(e) => setWeight(Math.max(1, Math.min(150, parseInt(e.target.value) || 1)))}
                />
                <p className="text-xs text-muted-foreground">{tr("Máximo: 150kg por volume")}</p>
              </div>
            )}
          </div>

          {/* Price Result */}
          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-secondary text-secondary-foreground">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Calculator className="w-5 h-5" />
                  {tr("Orçamento")}
                </h3>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="opacity-80">Subtotal</span>
                  <span className="font-medium">{priceResult.subtotal.toLocaleString()} MZN</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="opacity-80">{tr("IVA (16%)")}</span>
                  <span className="font-medium">{priceResult.tax.toLocaleString()} MZN</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-secondary-foreground/20">
                  <span className="font-medium">Total</span>
                  <span className="text-2xl font-bold">{priceResult.total.toLocaleString()} MZN</span>
                </div>
              </div>

              <p className="text-xs opacity-70 mb-4">{breakdown}</p>

              <Button 
                variant="hero" 
                className="w-full"
                onClick={() => { const accountPath = requestAccountPath(user?.id, '/cotar'); if (accountPath) navigate(accountPath); else setShowForm(true); }}
              >
                {tr("Solicitar Envio")}
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>

            {/* Customer Form */}
            {showForm && (
              <div className="p-6 rounded-2xl bg-card border border-border shadow-sm animate-fade-in">
                <h3 className="font-semibold text-foreground mb-4">{tr("Seus Dados")}</h3>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label className="text-sm">{tr("Nome Completo *")}</Label>
                    <Input 
                      value={customerData.name}
                      onChange={(e) => setCustomerData({...customerData, name: e.target.value})}
                      placeholder={tr("Seu nome")}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-sm">WhatsApp *</Label>
                    <Input 
                      value={customerData.phone}
                      onChange={(e) => setCustomerData({...customerData, phone: e.target.value})}
                      placeholder="+258 84 XXX XXXX"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-sm">Email</Label>
                    <Input 
                      type="email"
                      value={customerData.email}
                      onChange={(e) => setCustomerData({...customerData, email: e.target.value})}
                      placeholder="seu@email.com"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-sm">{tr("Morada de Recolha *")}</Label>
                    <Input 
                      value={customerData.address}
                      onChange={(e) => setCustomerData({...customerData, address: e.target.value})}
                      placeholder={tr("Endereço completo")}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-sm">{tr("Observações")}</Label>
                    <Input 
                      value={customerData.notes}
                      onChange={(e) => setCustomerData({...customerData, notes: e.target.value})}
                      placeholder={tr("Informações adicionais")}
                    />
                  </div>

                  <Button 
                    disabled={sending}
                    className="w-full mt-2"
                    onClick={sendInPlatform}
                  >
                    <Send className="w-5 h-5" />{tr('Enviar na plataforma')}
                  </Button>
                  <Button
                    variant="whatsapp" 
                    className="w-full mt-2"
                    onClick={handleWhatsAppSubmit}
                  >
                    <MessageCircle className="w-5 h-5" />
                    {tr("Enviar via WhatsApp")}
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    {tr("Será redirecionado para o WhatsApp")}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PriceCalculator;
