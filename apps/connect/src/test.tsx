import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';
import { Card, CardContent } from '@afriglobal/ui/components/ui/Card';

export function Test() {
  return (
    <div className="space-y-6">
      <div className="relative h-48">
        <div>Test</div>
      </div>
      <Tabs defaultValue="about">
        <TabsList>
          <TabsTrigger value="about">Sobre</TabsTrigger>
        </TabsList>
        <TabsContent value="about">
          <Card>
            <CardContent>Test</CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}