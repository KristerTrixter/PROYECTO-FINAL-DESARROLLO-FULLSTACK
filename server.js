const env = require('./src/config/env');
const conectarDB = require('./src/config/db');
const app = require('./src/app');

async function iniciarServidor() {
  try {
    await conectarDB();
    app.listen(env.port, () => {
      console.log(`Servidor AutoGest corriendo en http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message);
    process.exit(1);
  }
}

iniciarServidor();
