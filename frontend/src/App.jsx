import { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import api, { zaglavljeSaTokenom } from './api';
import Navigacija from './components/Navigacija';
import ZasticenaRuta from './components/ZasticenaRuta';
import Nekretnine from './pages/Nekretnine';
import DetaljiNekretnine from './pages/DetaljiNekretnine';
import Prijava from './pages/Prijava';
import Registracija from './pages/Registracija';
import Razgledanja from './pages/Razgledanja';
import Ugovori from './pages/Ugovori';
import MojeNekretnine from './pages/MojeNekretnine';
import Admin from './pages/Admin';

function App() {
  const [korisnik, setKorisnik] = useState(JSON.parse(localStorage.getItem('korisnik')));
  const navigate = useNavigate();

  function sacuvajPrijavu(podaci) {
    localStorage.setItem('token', podaci.token);
    localStorage.setItem('korisnik', JSON.stringify(podaci.korisnik));
    setKorisnik(podaci.korisnik);
  }

  async function odjaviSe() {
    try {
      await api.post('/odjava', {}, zaglavljeSaTokenom());
    } catch (greskaZahteva) {
      console.log(greskaZahteva.message);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('korisnik');
    setKorisnik(null);
    navigate('/prijava');
  }

  return (
    <div>
      <Navigacija korisnik={korisnik} naOdjavu={odjaviSe} />
      <div className="container">
        <Routes>
          <Route path="/" element={<Nekretnine />} />
          <Route path="/nekretnine/:id" element={<DetaljiNekretnine korisnik={korisnik} />} />
          <Route path="/prijava" element={<Prijava naPrijavu={sacuvajPrijavu} />} />
          <Route path="/registracija" element={<Registracija />} />
          <Route
            path="/razgledanja"
            element={
              <ZasticenaRuta korisnik={korisnik} uloge={['admin', 'agent', 'klijent']}>
                <Razgledanja korisnik={korisnik} />
              </ZasticenaRuta>
            }
          />
          <Route
            path="/ugovori"
            element={
              <ZasticenaRuta korisnik={korisnik} uloge={['admin', 'agent', 'klijent']}>
                <Ugovori />
              </ZasticenaRuta>
            }
          />
          <Route
            path="/moje-nekretnine"
            element={
              <ZasticenaRuta korisnik={korisnik} uloge={['agent']}>
                <MojeNekretnine korisnik={korisnik} />
              </ZasticenaRuta>
            }
          />
          <Route
            path="/admin"
            element={
              <ZasticenaRuta korisnik={korisnik} uloge={['admin']}>
                <Admin korisnik={korisnik} />
              </ZasticenaRuta>
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
