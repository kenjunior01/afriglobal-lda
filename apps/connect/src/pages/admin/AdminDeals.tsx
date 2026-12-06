import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@afriglobal/ui/components/ui/Table';
import { Search } from 'lucide-react';

export function AdminDeals() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Gestão de Negócios</h1>
          <p className="text-body text-muted-foreground">Acompanhe todos os negócios da plataforma</p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Lista de Negócios</CardTitle>
          <div className="flex items-center gap-2">
            <Input placeholder="Buscar negócios..." className="w-64" leftIcon={<Search className="h-4 w-4" />} />
            <select className="border border-input rounded-lg px-3 py-2 text-sm">
              <option>Todos os status</option>
              <option>Negociando</option>
              <option>Acordado</option>
              <option>Contrato assinado</option>
              <option>Pagamento pendente</option>
              <option>Pagamento confirmado</option>
              <option>Entrega pendente</option>
              <option>Entregue</option>
              <option>Concluído</option>
              <option>Em disputa</option>
              <option>Cancelado</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Comprador</TableHead>
                <TableHead>Vendedor</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Última atualização</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                { id: 'AFR-2024-001', buyer: 'East Africa Traders', seller: 'AgroExport Moçambique', value: 45000, currency: 'USD', status: 'payment_confirmed', updated: 'Há 2 horas' },
                { id: 'AFR-2024-002', buyer: 'LogiConnect ZA', seller: 'MineralEx Angola', value: 125000, currency: 'USD', status: 'negotiating', updated: 'Há 1 dia' },
                { id: 'AFR-2024-003', buyer: 'FinanceHub GH', seller: 'East Africa Traders', value: 28500, currency: 'USD', status: 'completed', updated: 'Há 3 dias' },
                { id: 'AFR-2024-004', buyer: 'AgroExport Moçambique', seller: 'MineralEx Angola', value: 87000, currency: 'USD', status: 'payment_pending', updated: 'Há 5 horas' },
                { id: 'AFR-2024-005', buyer: 'East Africa Traders', seller: 'AgroExport Moçambique', value: 32000, currency: 'USD', status: 'disputed', updated: 'Há 1 semana' },
              ].map((deal) => (
                <TableRow key={deal.id}>
                  <TableCell className="font-mono font-medium">{deal.id}</TableCell>
                  <TableCell>{deal.buyer}</TableCell>
                  <TableCell>{deal.seller}</TableCell>
                  <TableCell>{deal.value.toLocaleString()} {deal.currency}</TableCell>
                  <TableCell>
                    <Badge variant={
                      deal.status === 'completed' ? 'success' :
                      deal.status === 'payment_confirmed' ? 'success' :
                      deal.status === 'disputed' ? 'destructive' :
                      deal.status === 'payment_pending' ? 'warning' :
                      deal.status === 'negotiating' ? 'info' :
                      'secondary'
                    }>
                      {deal.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>{deal.updated}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon">Ver detalhes</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}