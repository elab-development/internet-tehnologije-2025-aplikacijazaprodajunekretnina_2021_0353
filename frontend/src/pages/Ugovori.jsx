import { useState, useEffect } from 'react';
import api, { zaglavljeSaTokenom, porukaGreske } from '../api';
import { formatirajCenu, formatirajDatum } from '../pomocne';

function Ugovori() {
  const [ugovori, setUgovori] = useState([]);
  const [greska, setGreska] = useState('');

  useEffect(() => {
    ucitajUgovore();
  }, []);

  async function ucitajUgovore() {
    try {
      const odgovor = await api.get('/ugovori', zaglavljeSaTokenom());
      setUgovori(odgovor.data);
    } catch (greskaZahteva) {
      setGreska(porukaGreske(greskaZahteva));
    }
  }

  return (
    <div>
      <h1>Ugovori</h1>

      {greska && <p className="error">{greska}</p>}

      {ugovori.length === 0 && <p>Nema ugovora.</p>}

      {ugovori.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Broj</th>
              <th>Nekretnina</th>
              <th>Klijent</th>
              <th>Agent</th>
              <th>Cena</th>
              <th>Datum</th>
            </tr>
          </thead>
          <tbody>
            {ugovori.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>
                  {u.nekretnina.naziv}, {u.nekretnina.grad}
                </td>
                <td>{u.klijent.ime}</td>
                <td>{u.agent.ime}</td>
                <td>{formatirajCenu(u.cena)}</td>
                <td>{formatirajDatum(u.datum)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Ugovori;
