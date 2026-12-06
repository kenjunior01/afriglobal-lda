import { describe, expect, it } from 'vitest';
import { mozProvinces } from './mozProvinces';

describe('Mozambique delivery provinces', () => {
  it('includes all ten provinces and Maputo City without duplicates', () => {
    expect([...mozProvinces].sort()).toEqual([
      'Maputo Cidade', 'Maputo Província', 'Gaza', 'Inhambane', 'Sofala',
      'Manica', 'Tete', 'Zambézia', 'Nampula', 'Cabo Delgado', 'Niassa',
    ].sort());
  });
});