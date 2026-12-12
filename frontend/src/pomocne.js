export const statusiNekretnine = {
  dostupna: 'Dostupna',
  prodata: 'Prodata'
};

export const statusiRazgledanja = {
  na_cekanju: 'Na čekanju',
  potvrdjeno: 'Potvrđeno',
  odbijeno: 'Odbijeno'
};

export const naziviUloga = {
  admin: 'Admin',
  agent: 'Agent',
  klijent: 'Klijent'
};

export function formatirajCenu(cena) {
  return cena.toLocaleString('sr-RS') + ' €';
}

export function formatirajDatum(datum) {
  return new Date(datum).toLocaleDateString('sr-RS');
}
