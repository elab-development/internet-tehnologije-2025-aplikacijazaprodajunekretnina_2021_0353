import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { zaglavljeSaTokenom, porukaGreske } from '../api';
import { statusiNekretnine, formatirajCenu } from '../pomocne';
import Dugme from '../components/Dugme';
import PoljeZaUnos from '../components/PoljeZaUnos';
import Modal from '../components/Modal';

function DetaljiNekretnine({ korisnik }) {
  const { id } = useParams();
  const [nekretnina, setNekretnina] = useState(null);
  const [prikaziModal, setPrikaziModal] = useState(false);
  const [datum, setDatum] = useState('');
  const [napomena, setNapomena] = useState('');
  const [greskaDatuma, setGreskaDatuma] = useState('');
  const [poruka, setPoruka] = useState('');
  const [greska, setGreska] = useState('');

  useEffect(() => {
    ucitajNekretninu();
  }, [id]);

  async function ucitajNekretninu() {
    try {
      const odgovor = await api.get('/nekretnine/' + id);
      setNekretnina(odgovor.data);
    } catch (greskaZahteva) {
      setGreska(porukaGreske(greskaZahteva));
    }
  }

  function otvoriModal() {
    setDatum('');
    setNapomena('');
    setGreskaDatuma('');
    setGreska('');
    setPrikaziModal(true);
  }

  async function zakaziRazgledanje(e) {
    e.preventDefault();

    const danas = new Date().toISOString().slice(0, 10);

    if (!datum) {
      setGreskaDatuma('Izaberite datum');
      return;
    }
    if (datum <= danas) {
      setGreskaDatuma('Datum mora biti u budućnosti');
      return;
    }

    try {
      const podaci = { nekretninaId: nekretnina.id, datum, napomena };
      await api.post('/razgledanja', podaci, zaglavljeSaTokenom());
      setPrikaziModal(false);
      setPoruka('Razgledanje je zakazano. Agent će potvrditi termin.');
    } catch (greskaZahteva) {
      setPrikaziModal(false);
      setGreska(porukaGreske(greskaZahteva));
    }
  }

  if (!nekretnina) {
    return <p className="error">{greska || 'Učitavanje...'}</p>;
  }

  return (
    <div>
      <Link to="/">&larr; Nazad na ponudu</Link>

      <div className="details">
        <img src={nekretnina.slikaUrl || '/nema-slike.svg'} alt={nekretnina.naziv} />

        <div className="details-info">
          <span className={'badge badge-' + nekretnina.status}>
            {statusiNekretnine[nekretnina.status]}
          </span>
          <h1>{nekretnina.naziv}</h1>
          <p className="card-price">{formatirajCenu(nekretnina.cena)}</p>

          <table className="details-table">
            <tbody>
              <tr>
                <td>Tip</td>
                <td>{nekretnina.tip.naziv}</td>
              </tr>
              <tr>
                <td>Grad</td>
                <td>{nekretnina.grad}</td>
              </tr>
              <tr>
                <td>Adresa</td>
                <td>{nekretnina.adresa}</td>
              </tr>
              <tr>
                <td>Površina</td>
                <td>{nekretnina.povrsina} m²</td>
              </tr>
            </tbody>
          </table>

          <p>{nekretnina.opis}</p>

          <div className="agent-box">
            <strong>Agent: {nekretnina.agent.ime}</strong>
            <span>{nekretnina.agent.email}</span>
            <span>{nekretnina.agent.telefon}</span>
          </div>

          {poruka && <p className="success">{poruka}</p>}
          {greska && <p className="error">{greska}</p>}

          {!korisnik && (
            <p>
              <Link to="/prijava">Prijavite se</Link> da biste zakazali razgledanje.
            </p>
          )}

          {korisnik && korisnik.uloga === 'klijent' && nekretnina.status === 'dostupna' && (
            <Dugme naKlik={otvoriModal}>Zakaži razgledanje</Dugme>
          )}
        </div>
      </div>

      {prikaziModal && (
        <Modal naslov="Zakazivanje razgledanja" naZatvaranje={() => setPrikaziModal(false)}>
          <form onSubmit={zakaziRazgledanje}>
            <PoljeZaUnos
              labela="Datum"
              tip="date"
              vrednost={datum}
              naPromenu={(e) => setDatum(e.target.value)}
              greska={greskaDatuma}
            />
            <PoljeZaUnos
              labela="Napomena"
              vrednost={napomena}
              naPromenu={(e) => setNapomena(e.target.value)}
              pomocniTekst="npr. može posle 17h"
            />
            <Dugme tip="submit">Zakaži</Dugme>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default DetaljiNekretnine;
