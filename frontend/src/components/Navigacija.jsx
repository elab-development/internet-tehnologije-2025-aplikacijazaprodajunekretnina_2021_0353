import { Link } from 'react-router-dom';
import Dugme from './Dugme';

function Navigacija({ korisnik, naOdjavu }) {
  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        DomusCRM
      </Link>
      <div className="nav-links">
        <Link to="/">Nekretnine</Link>
        {korisnik && korisnik.uloga === 'agent' && (
          <Link to="/moje-nekretnine">Moje nekretnine</Link>
        )}
        {korisnik && <Link to="/razgledanja">Razgledanja</Link>}
        {korisnik && <Link to="/ugovori">Ugovori</Link>}
        {korisnik && korisnik.uloga === 'admin' && <Link to="/admin">Admin</Link>}
        {!korisnik && <Link to="/prijava">Prijava</Link>}
        {!korisnik && <Link to="/registracija">Registracija</Link>}
        {korisnik && <span className="nav-user">{korisnik.ime}</span>}
        {korisnik && (
          <Dugme izgled="sporedno" naKlik={naOdjavu}>
            Odjava
          </Dugme>
        )}
      </div>
    </nav>
  );
}

export default Navigacija;
