import * as React from 'npm:react@18.3.1'
import { Html, Head, Preview, Body, Container, Heading, Text, Button } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props { event?: string; occurredAt?: string; conversationUrl?: string }
const Email = ({ event = 'Nova mensagem', occurredAt = '', conversationUrl = 'https://afriglobalconnect.app/mensagens' }: Props) => (
  <Html lang="pt"><Head /><Preview>{event} na AfriGlobal</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif', color: '#14243a' }}>
      <Container style={{ padding: '32px 24px', maxWidth: '560px' }}>
        <Text style={{ color: '#684022', fontWeight: 'bold' }}>AFRIGLOBAL CONNECT</Text>
        <Heading style={{ color: '#1064c6', fontSize: '24px' }}>{event}</Heading>
        <Text>Foi registada uma nova atividade no chat da plataforma.</Text>
        {occurredAt && <Text>{occurredAt} · Hora de Moçambique</Text>}
        <Button href={conversationUrl} style={{ backgroundColor: '#1064c6', color: '#ffffff', padding: '14px 20px', borderRadius: '6px' }}>Abrir conversa</Button>
        <Text style={{ fontSize: '13px', color: '#536174' }}>Entre com uma conta autorizada para consultar a conversa. Mensagens e comprovativos permanecem privados na plataforma; este email não confirma pagamento.</Text>
      </Container>
    </Body>
  </Html>
)
export const template = {
  component: Email,
  subject: (data: Record<string, unknown>) => `${data.event || 'Nova mensagem'} · AfriGlobal`,
  displayName: 'Aviso privado do chat à equipa',
  previewData: { event: 'Nova mensagem com comprovativo', occurredAt: '02/11/2026, 01:24', conversationUrl: 'https://afriglobalconnect.app/mensagens' },
} satisfies TemplateEntry