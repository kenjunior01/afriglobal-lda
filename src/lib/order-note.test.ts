import { expect, it } from 'vitest';
import { orderNoteText } from './order-note';
it('preserves the order reference, exact quantity and estimate without confirming payment', () => {
  const result = orderNoteText({ reference: 'AG-42', title: 'Nota de encomenda', fields: [['Quantidade', '15'], ['Estimativa', '4698 MZN']], disclaimer: 'Não confirma pagamento.' });
  expect(result).toContain('AG-42');
  expect(result).toContain('Quantidade: 15');
  expect(result).toContain('Estimativa: 4698 MZN');
  expect(result).toContain('Não confirma pagamento.');
});

it('preserves accented place names and the full route in the document text', () => {
  const result = orderNoteText({ reference: 'AG-43', title: 'Nota de encomenda', fields: [['Rota', 'Maputo → Beira'], ['Mercadoria', 'Açúcar e café']], disclaimer: 'Resumo do pedido.' });
  expect(result).toContain('Rota: Maputo → Beira');
  expect(result).toContain('Mercadoria: Açúcar e café');
});