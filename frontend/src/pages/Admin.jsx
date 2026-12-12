import { useState, useEffect } from 'react';
import api, { zaglavljeSaTokenom, porukaGreske } from '../api';
import { naziviUloga } from '../pomocne';
import PoljeZaUnos from '../components/PoljeZaUnos';
import Dugme from '../components/Dugme';

function Admin({ korisnik }) {
  const [korisnici, setKorisnici] = useState([]);
  const [tipovi, setTipovi] = useState([]);
  const [nazivTipa, setNazivTipa] = useState('');
  const [greska, setGreska] = useState('');

  useEffect(() => {
    ucitajPodatke();
  }, []);

  async function ucitajPodatke() {
    try {
      const odgovorKorisnici = await api.get('/korisnici', zaglavljeSaTokenom());
      const odgovorTipovi = await api.get('/tipovi-nekretnina');
      setKorisnici(odgovorKorisnici.data);
      setTipovi(odgovorTipovi.data);
    } catch (greskaZahteva) {
      setGreska(porukaGreske(greskaZahteva));
    }
  }

  async function promeniUlogu(id, uloga) {
    setGreska('');
    try {
      await api.put('/korisnici/' + id, { uloga }, zaglavljeSaTokenom());
      ucitajPodatke();
    } catch (greskaZahteva) {
      setGreska(porukaGreske(greskaZahteva));
    }
  }

  async function dodajTip(e) {
    e.preventDefault();
    setGreska('');

    if (!nazivTipa) {
      setGreska('Unesite naziv tipa');
      return;
    }

    try {
      await api.post('/tipovi-nekretnina', { naziv: nazivTipa }, zaglavljeSaTokenom());
      setNazivTipa('');
      ucitajPodatke();
    } catch (greskaZahteva) {
      setGreska(porukaGreske(greskaZahteva));
    }
  }

  async function obrisiTip(id) {
    setGreska('');
    try {
      await api.delete('/tipovi-nekretnina/' + id, zaglavljeSaTokenom());
      ucitajPodatke();
    } catch (greskaZahteva) {
      setGreska(porukaGreske(greskaZahteva));
    }
  }

  return (
    <div>
      <h1>Administracija</h1>

      {greska && <p className="error">{greska}</p>}

      <h2>Korisnici</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Ime</th>
            <th>Email</th>
            <th>Telefon</th>
            <th>Uloga</th>
          </tr>
        </thead>
        <tbody>
          {korisnici.map((k) => (
            <tr key={k.id}>
              <td>{k.ime}</td>
              <td>{k.email}</td>
              <td>{k.telefon}</td>
              <td>
                {k.id === korisnik.id ? (
                  naziviUloga[k.uloga]
                ) : (
                  <select value={k.uloga} onChange={(e) => promeniUlogu(k.id, e.target.value)}>
                    <option value="admin">{naziviUloga.admin}</option>
                    <option value="agent">{naziviUloga.agent}</option>
                    <option value="klijent">{naziviUloga.klijent}</option>
                  </select>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Tipovi nekretnina</h2>
      <form className="inline-form" onSubmit={dodajTip}>
        <PoljeZaUnos
          labela="Novi tip"
          vrednost={nazivTipa}
          naPromenu={(e) => setNazivTipa(e.target.value)}
          pomocniTekst="npr. Garaža"
        />
        <Dugme tip="submit">Dodaj</Dugme>
      </form>

      <table className="table table-small">
        <thead>
          <tr>
            <th>Naziv</th>
            <th>Akcije</th>
          </tr>
        </thead>
        <tbody>
          {tipovi.map((t) => (
            <tr key={t.id}>
              <td>{t.naziv}</td>
              <td>
                <Dugme izgled="opasno" naKlik={() => obrisiTip(t.id)}>
                  Obriši
                </Dugme>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Admin;
