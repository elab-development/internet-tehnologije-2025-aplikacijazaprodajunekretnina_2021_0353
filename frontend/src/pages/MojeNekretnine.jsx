import { useState, useEffect } from 'react';
import api, { zaglavljeSaTokenom, porukaGreske } from '../api';
import KarticaNekretnine from '../components/KarticaNekretnine';
import PoljeZaUnos from '../components/PoljeZaUnos';
import Dugme from '../components/Dugme';
import Modal from '../components/Modal';

const praznaForma = {
  naziv: '',
  opis: '',
  grad: '',
  adresa: '',
  cena: '',
  povrsina: '',
  slikaUrl: '',
  tipId: ''
};

function MojeNekretnine({ korisnik }) {
  const [nekretnine, setNekretnine] = useState([]);
  const [tipovi, setTipovi] = useState([]);
  const [prikaziModal, setPrikaziModal] = useState(false);
  const [idZaIzmenu, setIdZaIzmenu] = useState(null);
  const [forma, setForma] = useState(praznaForma);
  const [greskaForme, setGreskaForme] = useState('');
  const [greska, setGreska] = useState('');

  useEffect(() => {
    ucitajPodatke();
  }, []);

  async function ucitajPodatke() {
    try {
      const odgovorNekretnine = await api.get('/nekretnine');
      const odgovorTipovi = await api.get('/tipovi-nekretnina');
      setNekretnine(odgovorNekretnine.data.filter((n) => n.agentId === korisnik.id));
      setTipovi(odgovorTipovi.data);
    } catch (greskaZahteva) {
      setGreska(porukaGreske(greskaZahteva));
    }
  }

  function otvoriDodavanje() {
    setIdZaIzmenu(null);
    setForma(praznaForma);
    setGreskaForme('');
    setPrikaziModal(true);
  }

  function otvoriIzmenu(nekretnina) {
    setIdZaIzmenu(nekretnina.id);
    setForma({
      naziv: nekretnina.naziv,
      opis: nekretnina.opis || '',
      grad: nekretnina.grad,
      adresa: nekretnina.adresa || '',
      cena: nekretnina.cena,
      povrsina: nekretnina.povrsina,
      slikaUrl: nekretnina.slikaUrl || '',
      tipId: nekretnina.tipId
    });
    setGreskaForme('');
    setPrikaziModal(true);
  }

  async function sacuvaj(e) {
    e.preventDefault();

    if (!forma.naziv || !forma.grad || !forma.cena || !forma.povrsina || !forma.tipId) {
      setGreskaForme('Naziv, grad, cena, površina i tip su obavezni');
      return;
    }

    const podaci = {
      naziv: forma.naziv,
      opis: forma.opis,
      grad: forma.grad,
      adresa: forma.adresa,
      cena: Number(forma.cena),
      povrsina: Number(forma.povrsina),
      slikaUrl: forma.slikaUrl,
      tipId: Number(forma.tipId)
    };

    try {
      if (idZaIzmenu) {
        await api.put('/nekretnine/' + idZaIzmenu, podaci, zaglavljeSaTokenom());
      } else {
        await api.post('/nekretnine', podaci, zaglavljeSaTokenom());
      }
      setPrikaziModal(false);
      ucitajPodatke();
    } catch (greskaZahteva) {
      setGreskaForme(porukaGreske(greskaZahteva));
    }
  }

  async function obrisi(id) {
    if (!window.confirm('Da li ste sigurni da želite da obrišete nekretninu?')) {
      return;
    }

    setGreska('');
    try {
      await api.delete('/nekretnine/' + id, zaglavljeSaTokenom());
      ucitajPodatke();
    } catch (greskaZahteva) {
      setGreska(porukaGreske(greskaZahteva));
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Moje nekretnine</h1>
        <Dugme naKlik={otvoriDodavanje}>+ Dodaj nekretninu</Dugme>
      </div>

      {greska && <p className="error">{greska}</p>}

      {nekretnine.length === 0 && <p>Još uvek nemate nekretnina.</p>}

      <div className="grid">
        {nekretnine.map((n) => (
          <KarticaNekretnine key={n.id} nekretnina={n}>
            <Dugme izgled="sporedno" naKlik={() => otvoriIzmenu(n)}>
              Izmeni
            </Dugme>
            <Dugme izgled="opasno" naKlik={() => obrisi(n.id)}>
              Obriši
            </Dugme>
          </KarticaNekretnine>
        ))}
      </div>

      {prikaziModal && (
        <Modal
          naslov={idZaIzmenu ? 'Izmena nekretnine' : 'Nova nekretnina'}
          naZatvaranje={() => setPrikaziModal(false)}
        >
          <form onSubmit={sacuvaj}>
            <PoljeZaUnos
              labela="Naziv"
              vrednost={forma.naziv}
              naPromenu={(e) => setForma({ ...forma, naziv: e.target.value })}
            />
            <div className="input-field">
              <label>Tip</label>
              <select
                value={forma.tipId}
                onChange={(e) => setForma({ ...forma, tipId: e.target.value })}
              >
                <option value="">Izaberite tip</option>
                {tipovi.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.naziv}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <PoljeZaUnos
                labela="Grad"
                vrednost={forma.grad}
                naPromenu={(e) => setForma({ ...forma, grad: e.target.value })}
              />
              <PoljeZaUnos
                labela="Adresa"
                vrednost={forma.adresa}
                naPromenu={(e) => setForma({ ...forma, adresa: e.target.value })}
              />
            </div>
            <div className="form-row">
              <PoljeZaUnos
                labela="Cena (€)"
                tip="number"
                vrednost={forma.cena}
                naPromenu={(e) => setForma({ ...forma, cena: e.target.value })}
              />
              <PoljeZaUnos
                labela="Površina (m²)"
                tip="number"
                vrednost={forma.povrsina}
                naPromenu={(e) => setForma({ ...forma, povrsina: e.target.value })}
              />
            </div>
            <PoljeZaUnos
              labela="Link do slike"
              vrednost={forma.slikaUrl}
              naPromenu={(e) => setForma({ ...forma, slikaUrl: e.target.value })}
              pomocniTekst="https://..."
            />
            <div className="input-field">
              <label>Opis</label>
              <textarea
                rows="3"
                value={forma.opis}
                onChange={(e) => setForma({ ...forma, opis: e.target.value })}
              />
            </div>
            {greskaForme && <p className="error">{greskaForme}</p>}
            <Dugme tip="submit">Sačuvaj</Dugme>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default MojeNekretnine;
