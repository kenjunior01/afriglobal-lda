import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@afriglobal/ui/components/ui/Table';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';
import { cn } from '@afriglobal/ui/lib/utils';

export function AdminAlerts() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Alertas e Monitoramento</h1>
          <p className="text-body text-muted-foreground">Monitore fraudes, disputas e atividades suspeitas</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-4 mb-6">
        <Card className="border-destructive/20">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-destructive">Alertas de Fraude Ativos</CardTitle>
            <Badge variant="destructive">3</Badge>
          </CardHeader>
          <CardContent>
            <p className="text-body-sm text-muted-foreground">Requerem atenção imediata</p>
          </CardContent>
        </Card>
        <Card className="border-warning/20">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-warning">Contas Suspeitas</CardTitle>
            <Badge variant="warning">7</Badge>
          </CardHeader>
          <CardContent>
            <p className="text-body-sm text-muted-foreground">Sob investigação</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Disputas Abertas</CardTitle>
            <Badge variant="info">2</Badge>
          </CardHeader>
          <CardContent>
            <p className="text-body-sm text-muted-foreground">Em mediação</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>KYC Pendentes</CardTitle>
            <Badge variant="warning">12</Badge>
          </CardHeader>
          <CardContent>
            <p className="text-body-sm text-muted-foreground">Aguardando revisão</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="fraud" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="fraud">Alertas de Fraude</TabsTrigger>
          <TabsTrigger value="suspicious">Contas Suspeitas</TabsTrigger>
          <TabsTrigger value="disputes">Disputas</TabsTrigger>
          <TabsTrigger value="kyc">KYC Pendentes</TabsTrigger>
        </TabsList>

        <TabsContent value="fraud">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Alertas de Fraude Ativos</CardTitle>
              <Badge variant="destructive">3</Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { type: 'Perfil duplicado', severity: 'Alta', account: 'user_789', time: 'Há 15 min', details: 'Múltiplas contas com mesmo documento' },
                  { type: 'Comprovativo suspeito', severity: 'Média', account: 'deal_456', time: 'Há 1 hora', details: 'OCR detectou inconsistências no valor' },
                  { type: 'Login atípico', severity: 'Baixa', account: 'user_123', time: 'Há 3 horas', details: 'Login de novo país (BR → ZA)' },
                ].map((alert, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{alert.type}</p>
                        <Badge variant={alert.severity === 'Alta' ? 'destructive' : alert.severity === 'Média' ? 'warning' : 'info'}>{alert.severity}</Badge>
                      </div>
                      <p className="text-body-sm text-muted-foreground">{alert.account} • {alert.time}</p>
                      <p className="text-body-xs text-muted-foreground">{alert.details}</p>
                    </div>
                    <Button variant="outline" size="sm">Investigar</Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="suspicious">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-warning">Contas Suspeitas</CardTitle>
              <Badge variant="warning">7</Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { reason: 'Múltiplos IPs', account: 'comp_abc', action: 'Sob revisão', details: 'Logins de 5 países diferentes em 24h' },
                  { reason: 'KYC inconsistente', account: 'comp_xyz', action: 'Documentos pedidos', details: 'Dados do NUIT não batem com registo' },
                  { reason: 'Padrão de spam', account: 'user_def', action: 'Suspensa', details: 'Enviou 50+ mensagens em 1 hora' },
                  { reason: 'Comprovativo falso', account: 'user_ghi', action: 'Suspensa', details: 'OCR detectou edição de imagem' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{item.reason}</p>
                      <p className="text-body-sm text-muted-foreground">{item.account}</p>
                      <p className="text-body-xs text-muted-foreground">{item.details}</p>
                    </div>
                    <Badge variant="outline">{item.action}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="disputes">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Disputas Abertas</CardTitle>
              <Badge variant="info">2</Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { deal: 'AFR-2024-089', reason: 'Qualidade produto', status: 'Mediação', parties: 'Comprador vs Vendedor', since: 'Há 5 dias' },
                  { deal: 'AFR-2024-156', reason: 'Atraso entrega', status: 'Evidência', parties: 'Comprador vs Transportador', since: 'Há 12 dias' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Deal {item.deal}</p>
                      <p className="text-body-sm text-muted-foreground">{item.reason} • {item.parties}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="secondary">{item.status}</Badge>
                      <p className="text-body-xs text-muted-foreground mt-1">{item.since}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="kyc">
          <Card>
            <CardHeader>
              <CardTitle>KYC Pendentes</CardTitle>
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
                    { company: 'AgroTech Quénia', country: 'KE', level: 3, docs: 3, days: 5, reviewer: '—' },
                    { company: 'MineralEx Angola', country: 'AO', level: 4, docs: 2, days: 12, reviewer: 'Maria S.' },
                    { company: 'LogiConnect ZA', country: 'ZA', level: 3, docs: 4, days: 3, reviewer: '—' },
                    { company: 'FinanceHub GH', country: 'GH', level: 2, docs: 1, days: 1, reviewer: '—' },
                  ].map((row, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{row.company}</TableCell>
                      <TableCell>{row.country}</TableCell>
                      <TableCell><Badge variant={`verification${row.level}` as any}>Nível {row.level}</Badge></TableCell>
                      <TableCell>{row.docs} submetidos</TableCell>
                      <TableCell className={cn(row.days > 7 ? 'text-destructive' : row.days > 3 ? 'text-warning' : 'text-success')}>{row.days} dias</TableCell>
                      <TableCell>{row.reviewer}</TableCell>
                      <TableCell><Button variant="outline" size="sm">Revisar</Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}