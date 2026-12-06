import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@afriglobal/ui/components/ui/Table';
import { Search, Plus, Edit, Trash, Filter, CreditCard, DollarSign } from 'lucide-react';
import { cn } from '@afriglobal/ui/lib/utils';

export function AdminSubscriptions() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Gestão de Subscrições</h1>
          <p className="text-body text-muted-foreground">Gerencie planos e faturação</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>MRR</CardTitle>
            <DollarSign className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-display-md font-bold text-foreground">$45,600</p>
            <p className="text-body-sm text-success">+5.2% vs mês anterior</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>ARR</CardTitle>
            <DollarSign className="h-5 w-5 text-success" />
          </CardHeader>
          <CardContent>
            <p className="text-display-md font-bold text-foreground">$547,200</p>
            <p className="text-body-sm text-success">+4.8% vs mês anterior</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Churn Rate</CardTitle>
            <DollarSign className="h-5 w-5 text-warning" />
          </CardHeader>
          <CardContent>
            <p className="text-display-md font-bold text-foreground">2.1%</p>
            <p className="text-body-sm text-success">-0.3pp vs mês anterior</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Subscrições Ativas</CardTitle>
          <div className="flex items-center gap-2">
            <Input placeholder="Buscar..." className="w-64" leftIcon={<Search className="h-4 w-4" />} />
            <select className="border border-input rounded-lg px-3 py-2 text-sm">
              <option>Todos os planos</option>
              <option>Free</option>
              <option>Professional</option>
              <option>Enterprise</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Empresa</TableHead>
                <TableHead>Plano</TableHead>
                <TableHead>Ciclo</TableHead>
                <TableHead>Próximo pagamento</TableHead>
                <TableHead>Método</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                { id: 1, company: 'AgroExport Moçambique', plan: 'Professional', cycle: 'Mensal', nextPayment: '2024-02-15', method: 'Cartão', status: 'Ativa' },
                { id: 2, company: 'East Africa Traders', plan: 'Enterprise', cycle: 'Anual', nextPayment: '2024-12-01', method: 'Transferência', status: 'Ativa' },
                { id: 3, company: 'MineralEx Angola', plan: 'Professional', cycle: 'Mensal', nextPayment: '2024-02-01', method: 'Cartão', status: 'Atrasada' },
                { id: 4, company: 'LogiConnect ZA', plan: 'Enterprise', cycle: 'Anual', nextPayment: '2024-11-15', method: 'Transferência', status: 'Ativa' },
                { id: 5, company: 'FinanceHub GH', plan: 'Professional', cycle: 'Mensal', nextPayment: '2024-02-10', method: 'Cartão', status: 'Cancelada' },
              ].map((sub) => {
                const statusVariant = sub.status === 'Ativa' ? 'success' : sub.status === 'Atrasada' ? 'warning' : 'destructive';
                return (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium">{sub.company}</TableCell>
                    <TableCell><Badge variant={sub.plan === 'Enterprise' ? 'primary' : 'success'}>{sub.plan}</Badge></TableCell>
                    <TableCell>{sub.cycle}</TableCell>
                    <TableCell>{sub.nextPayment}</TableCell>
                    <TableCell>{sub.method}</TableCell>
                    <TableCell><Badge variant={statusVariant}>{sub.status}</Badge></TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon">Gerir</Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}