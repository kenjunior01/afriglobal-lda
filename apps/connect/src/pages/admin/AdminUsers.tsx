import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@afriglobal/ui/components/ui/Table';
import { Search, Plus, Edit, Trash, Filter } from 'lucide-react';
import { cn } from '@afriglobal/ui/lib/utils';

export function AdminUsers() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Gestão de Utilizadores</h1>
          <p className="text-body text-muted-foreground">Gerencie utilizadores e permissões da plataforma</p>
        </div>
        <Button><Plus className="h-4 w-4 mr-2" />Adicionar Utilizador</Button>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Lista de Utilizadores</CardTitle>
          <div className="flex items-center gap-2">
            <Input placeholder="Buscar utilizadores..." className="w-64" leftIcon={<Search className="h-4 w-4" />} />
            <select className="border border-input rounded-lg px-3 py-2 text-sm">
              <option>Todos os papéis</option>
              <option>Admin</option>
              <option>User</option>
              <option>Company Admin</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Utilizador</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Papel</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                { id: 1, name: 'João Silva', email: 'joao@empresa.com', role: 'Admin', company: 'AfriGlobal', status: 'Ativo' },
                { id: 2, name: 'Maria Santos', email: 'maria@empresa.com', role: 'User', company: 'AgroExport', status: 'Ativo' },
                { id: 3, name: 'Pedro Costa', email: 'pedro@empresa.com', role: 'Company Admin', company: 'LogiConnect', status: 'Pendente' },
              ].map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell><Badge variant={user.role === 'Admin' ? 'destructive' : user.role === 'Company Admin' ? 'primary' : 'secondary'}>{user.role}</Badge></TableCell>
                  <TableCell>{user.company}</TableCell>
                  <TableCell><Badge variant={user.status === 'Ativo' ? 'success' : 'warning'}>{user.status}</Badge></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive"><Trash className="h-4 w-4" /></Button>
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