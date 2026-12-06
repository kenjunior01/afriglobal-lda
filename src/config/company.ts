// Dados oficiais da empresa — um só lugar para editar.
// ATENÇÃO: valores marcados "A CONFIRMAR" devem ser substituídos pelos dados reais.
export const company = {
  name: 'Afri Global Lda',
  whatsapp: '258848810004',
  phoneDisplay: '+258 84 881 0004',
  email: 'info@afriglobal.co.mz', // A CONFIRMAR
  address: 'Maputo, Moçambique', // A CONFIRMAR: morada completa
  nuit: 'A CONFIRMAR',
  incmLicense: 'A CONFIRMAR',
  hours: 'Seg–Sex 08:00–18:00 · Sáb 08:00–13:00',
  facebook: 'https://www.facebook.com/search/top?q=afri%20global%20lda',
  departures: [
    { route: 'Beira / Chimoio', days: 'A confirmar' },
    { route: 'Tete / Quelimane', days: 'A confirmar' },
    { route: 'Nampula / Nacala / Lichinga / Pemba', days: 'A confirmar' },
  ],
};

export const whatsappLink = (text?: string) =>
  `https://wa.me/${company.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
