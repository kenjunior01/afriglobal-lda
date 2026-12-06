import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { Card, CardContent } from '@/components/ui/Card';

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