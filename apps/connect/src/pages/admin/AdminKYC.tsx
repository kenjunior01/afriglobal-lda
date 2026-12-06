import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@afriglobal/ui/components/ui/Table';
import { Search, Shield, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { cn } from '@afriglobal/ui/lib/utils';

export function AdminKYC() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">KYC / Verificação</h1>
          <p className="text-body text-muted-foreground">Gerencie verificações de identidade e documentos</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Pendentes</CardTitle>
            <Shield className="h-5 w-5 text-warning" />
          </CardHeader>
          <CardContent>
            <p className="text-display-md font-bold text-foreground">12</p>
            <p className="text-body-sm text-muted-foreground">Aguardando revisão</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Aprovados hoje</CardTitle>
            <CheckCircle className="h-5 w-5 text-success" />
          </CardHeader>
          <CardContent>
            <p className="text-display-md font-bold text-foreground">8</p>
            <p className="text-body-sm text-muted-foreground">Verificados nas últimas 24h</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Rejeitados hoje</CardTitle>
            <AlertCircle className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <p className="text-display-md font-bold text-foreground">2</p>
            <p className="text-body-sm text-muted-foreground">Documentos rejeitados</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Tempo médio</CardTitle>
            <Clock className="h-5 w-5 text-info" />
          </CardHeader>
          <CardContent>
            <p className="text-display-md font-bold text-foreground">18h</p>
            <p className="text-body-sm text-muted-foreground">Tempo médio de revisão</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Documentos Pendentes</CardTitle>
          <div className="flex items-center gap-2">
            <Input placeholder="Buscar..." className="w-64" leftIcon={<Search className="h-4 w-4" />} />
            <select className="border border-input rounded-lg px-3 py-2 text-sm">
              <option>Todos os níveis</option>
              <option>Nível 2 - Documental</option>
              <option>Nível 3 - Identidade</option>
              <option>Nível 4 - Auditoria</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Empresa</TableHead>
                <TableHead>País</TableHead>
                <TableHead>Nível Alvo</TableHead>
                <TableHead>Documentos</TableHead>
                <TableHead>Dias Pendente</TableHead>
                <TableHead>Revisor</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                { id: 1, company: 'AgroTech Quénia', country: 'KE', level: 3, docs: 3, days: 5, reviewer: '—' },
                { id: 2, company: 'MineralEx Angola', country: 'AO', level: 4, docs: 2, days: 12, reviewer: 'Maria S.' },
                { id: 3, company: 'LogiConnect ZA', country: 'ZA', level: 3, docs: 4, days: 3, reviewer: '—' },
                { id: 4, company: 'FinanceHub GH', country: 'GH', level: 2, docs: 1, days: 1, reviewer: '—' },
                { id: 5, company: 'AgriTech Malawi', country: 'MW', level: 3, docs: 2, days: 7, reviewer: 'João P.' },
              ].map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.company}</TableCell>
                  <TableCell>{item.country}</TableCell>
                  <TableCell><Badge variant={`verification${item.level}` as any}>Nível {item.level}</Badge></TableCell>
                  <TableCell>{item.docs} submetidos</TableCell>
                  <TableCell className={cn(item.days > 7 ? 'text-destructive' : item.days > 3 ? 'text-warning' : 'text-success')}>{item.days} dias</TableCell>
                  <TableCell>{item.reviewer}</TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm">Revisar</Button>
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