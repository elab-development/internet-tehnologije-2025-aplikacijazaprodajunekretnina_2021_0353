const express = require('express');
const korisnikController = require('../controllers/korisnikController');
const { proveriToken, jeAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', proveriToken, jeAdmin, korisnikController.vratiSve);
router.put('/:id', proveriToken, jeAdmin, korisnikController.promeniUlogu);

module.exports = router;
