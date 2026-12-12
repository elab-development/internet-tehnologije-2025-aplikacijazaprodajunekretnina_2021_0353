const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const { sequelize } = require('./models');

const authRoutes = require('./routes/authRoutes');
const nekretninaRoutes = require('./routes/nekretninaRoutes');
const tipNekretnineRoutes = require('./routes/tipNekretnineRoutes');
const razgledanjeRoutes = require('./routes/razgledanjeRoutes');
const ugovorRoutes = require('./routes/ugovorRoutes');
const korisnikRoutes = require('./routes/korisnikRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const swaggerDokument = YAML.load('./swagger.yaml');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDokument));

app.use('/api', authRoutes);
app.use('/api/nekretnine', nekretninaRoutes);
app.use('/api/tipovi-nekretnina', tipNekretnineRoutes);
app.use('/api/razgledanja', razgledanjeRoutes);
app.use('/api/ugovori', ugovorRoutes);
app.use('/api/korisnici', korisnikRoutes);

app.use((req, res) => {
  res.status(404).json({ poruka: 'Ruta ne postoji' });
});

app.use((greska, req, res, next) => {
  res.status(greska.status || 500).json({ poruka: greska.message });
});

sequelize
  .authenticate()
  .then(() => {
    app.listen(PORT, () => {
      console.log('Server radi na portu ' + PORT);
    });
  })
  .catch((greska) => {
    console.log('Greška pri povezivanju sa bazom: ' + greska.message);
  });
