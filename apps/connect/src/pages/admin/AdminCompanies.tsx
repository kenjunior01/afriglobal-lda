import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@afriglobal/ui/components/ui/Table';
import { Search, Plus, Edit, Building2 } from 'lucide-react';

export function AdminCompanies() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Gestão de Empresas</h1>
          <p className="text-body text-muted-foreground">Gerencie empresas registadas na plataforma</p>
        </div>
        <Button><Plus className="h-4 w-4 mr-2" />Adicionar Empresa</Button>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Lista de Empresas</CardTitle>
          <div className="flex items-center gap-2">
            <Input placeholder="Buscar empresas..." className="w-64" leftIcon={<Search className="h-4 w-4" />} />
            <select className="border border-input rounded-lg px-3 py-2 text-sm">
              <option>Todas as verificações</option>
              <option>Nível 1</option>
              <option>Nível 2</option>
              <option>Nível 3</option>
              <option>Nível 4</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Empresa</TableHead>
                <TableHead>País</TableHead>
                <TableHead>Setor</TableHead>
                <TableHead>Verificação</TableHead>
                <TableHead>Deals</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                { id: 1, name: 'AgroExport Moçambique', country: 'MZ', sector: 'Agricultura', verification: 3, deals: 23, rating: 4.8 },
                { id: 2, name: 'East Africa Traders', country: 'KE', sector: 'Agricultura', verification: 2, deals: 18, rating: 4.5 },
                { id: 3, name: 'MineralEx Angola', country: 'AO', sector: 'Mineração', verification: 4, deals: 12, rating: 4.9 },
                { id: 4, name: 'LogiConnect ZA', country: 'ZA', sector: 'Logística', verification: 3, deals: 31, rating: 4.7 },
                { id: 5, name: 'FinanceHub GH', country: 'GH', sector: 'Finanças', verification: 2, deals: 8, rating: 4.3 },
              ].map((company) => (
                <TableRow key={company.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    {company.name}
                  </TableCell>
                  <TableCell>{company.country}</TableCell>
                  <TableCell>{company.sector}</TableCell>
                  <TableCell><Badge variant={`verification${company.verification}` as any}>Nível {company.verification}</Badge></TableCell>
                  <TableCell>{company.deals}</TableCell>
                  <TableCell>{company.rating}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                    </div>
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