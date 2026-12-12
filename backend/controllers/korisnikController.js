const { Korisnik } = require('../models');

const uloge = ['admin', 'agent', 'klijent'];

async function vratiSve(req, res) {
  try {
    const korisnici = await Korisnik.findAll({
      attributes: ['id', 'ime', 'email', 'telefon', 'uloga'],
      order: [['id', 'ASC']]
    });
    res.json(korisnici);
  } catch (greska) {
    res.status(500).json({ poruka: 'Greška na serveru' });
  }
}

async function promeniUlogu(req, res) {
  try {
    const { uloga } = req.body;

    if (!uloge.includes(uloga)) {
      return res.status(400).json({ poruka: 'Uloga nije ispravna' });
    }

    const korisnik = await Korisnik.findByPk(req.params.id);

    if (!korisnik) {
      return res.status(404).json({ poruka: 'Korisnik nije pronađen' });
    }

    if (korisnik.id === req.korisnik.id) {
      return res.status(400).json({ poruka: 'Ne možete promeniti svoju ulogu' });
    }

    await korisnik.update({ uloga });

    res.json({
      id: korisnik.id,
      ime: korisnik.ime,
      email: korisnik.email,
      telefon: korisnik.telefon,
      uloga: korisnik.uloga
    });
  } catch (greska) {
    res.status(500).json({ poruka: 'Greška na serveru' });
  }
}

module.exports = { vratiSve, promeniUlogu };
