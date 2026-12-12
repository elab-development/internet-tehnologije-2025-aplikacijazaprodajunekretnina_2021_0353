import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { zaglavljeSaTokenom, porukaGreske } from '../api';
import { statusiRazgledanja, formatirajDatum } from '../pomocne';
import Dugme from '../components/Dugme';
import PoljeZaUnos from '../components/PoljeZaUnos';
import Modal from '../components/Modal';

function Razgledanja({ korisnik }) {
  const [razgledanja, setRazgledanja] = useState([]);
  const [izabrano, setIzabrano] = useState(null);
  const [cena, setCena] = useState('');
  const [greskaCene, setGreskaCene] = useState('');
  const [poruka, setPoruka] = useState('');
  const [greska, setGreska] = useState('');

  useEffect(() => {
    ucitajRazgledanja();
  }, []);

  async function ucitajRazgledanja() {
    try {
      const odgovor = await api.get('/razgledanja', zaglavljeSaTokenom());
      setRazgledanja(odgovor.data);
    } catch (greskaZahteva) {
      setGreska(porukaGreske(greskaZahteva));
    }
  }

  async function promeniStatus(id, status) {
    setPoruka('');
    setGreska('');
    try {
      await api.put('/razgledanja/' + id, { status }, zaglavljeSaTokenom());
      ucitajRazgledanja();
    } catch (greskaZahteva) {
      setGreska(porukaGreske(greskaZahteva));
    }
  }

  function otvoriModalUgovora(razgledanje) {
    setIzabrano(razgledanje);
    setCena(razgledanje.nekretnina.cena);
    setGreskaCene('');
  }

  async function kreirajUgovor(e) {
    e.preventDefault();

    if (!cena || Number(cena) <= 0) {
      setGreskaCene('Unesite cenu');
      return;
    }

    setPoruka('');
    setGreska('');
    try {
      const podaci = { razgledanjeId: izabrano.id, cena: Number(cena) };
      await api.post('/ugovori', podaci, zaglavljeSaTokenom());
      setPoruka('Ugovor je napravljen, nekretnina je označena kao prodata.');
      ucitajRazgledanja();
    } catch (greskaZahteva) {
      setGreska(porukaGreske(greskaZahteva));
    }
    setIzabrano(null);
  }

  return (
    <div>
      <h1>Razgledanja</h1>

      {poruka && <p className="success">{poruka}</p>}
      {greska && <p className="error">{greska}</p>}

      {razgledanja.length === 0 && <p>Nema zakazanih razgledanja.</p>}

      {razgledanja.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Nekretnina</th>
              {korisnik.uloga !== 'klijent' && <th>Klijent</th>}
              <th>Datum</th>
              <th>Napomena</th>
              <th>Status</th>
              {korisnik.uloga === 'agent' && <th>Akcije</th>}
            </tr>
          </thead>
          <tbody>
            {razgledanja.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link to={'/nekretnine/' + r.nekretnina.id}>{r.nekretnina.naziv}</Link>
                </td>
                {korisnik.uloga !== 'klijent' && (
                  <td>
                    {r.klijent.ime}
                    <br />
                    <small>{r.klijent.telefon}</small>
                  </td>
                )}
                <td>{formatirajDatum(r.datum)}</td>
                <td>{r.napomena}</td>
                <td>
                  <span className={'badge badge-' + r.status}>{statusiRazgledanja[r.status]}</span>
                </td>
                {korisnik.uloga === 'agent' && (
                  <td className="actions">
                    {r.status === 'na_cekanju' && (
                      <Dugme naKlik={() => promeniStatus(r.id, 'potvrdjeno')}>Potvrdi</Dugme>
                    )}
                    {r.status === 'na_cekanju' && (
                      <Dugme izgled="opasno" naKlik={() => promeniStatus(r.id, 'odbijeno')}>
                        Odbij
                      </Dugme>
                    )}
                    {r.status === 'potvrdjeno' && r.nekretnina.status === 'dostupna' && (
                      <Dugme naKlik={() => otvoriModalUgovora(r)}>Napravi ugovor</Dugme>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {izabrano && (
        <Modal naslov="Novi ugovor" naZatvaranje={() => setIzabrano(null)}>
          <p>
            Nekretnina: <strong>{izabrano.nekretnina.naziv}</strong>
          </p>
          <p>
            Klijent: <strong>{izabrano.klijent.ime}</strong>
          </p>
          <form onSubmit={kreirajUgovor}>
            <PoljeZaUnos
              labela="Dogovorena cena (€)"
              tip="number"
              vrednost={cena}
              naPromenu={(e) => setCena(e.target.value)}
              greska={greskaCene}
            />
            <Dugme tip="submit">Sačuvaj ugovor</Dugme>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default Razgledanja;
