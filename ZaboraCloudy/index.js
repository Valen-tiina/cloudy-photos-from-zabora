require('dotenv').config();
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

// Configuración de Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET
});

const folderPath = path.join(__dirname, 'images'); // Carpeta raíz donde están las imágenes

// 🔁 Función recursiva para obtener todas las rutas de imágenes
function getAllImages(dir) {
  let results = [];

  const list = fs.readdirSync(dir);

  list.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat && stat.isDirectory()) {
      // Recursivo si es carpeta
      results = results.concat(getAllImages(filePath));
    } else {
      // Verificamos que sea imagen por su extensión
      const ext = path.extname(filePath).toLowerCase();
      if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) {
        results.push(filePath);
      }
    }
  });

  return results;
}

// ☁️ Subir imagen a Cloudinary
async function uploadImage(filePath) {
  
  const cloudinaryFolder = 'ZaboraCloudy';

    try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: cloudinaryFolder
    });

    console.log(`✅ Subido: ${filePath}`);
    return result.secure_url;
  } catch (error) {
    console.error(`❌ Error al subir ${filePath}`);
    if (error.response?.body?.error?.message) {
      console.error(`🔍 Detalle: ${error.response.body.error.message}`);
    } else {
      console.error(error.message || error);
    }
    return null;
  }
}

// 🚀 Función principal para subir todas las imágenes
async function uploadAllImages() {
  const imagePaths = getAllImages(folderPath);

  if (imagePaths.length === 0) {
    console.log('⚠️ No se encontraron imágenes.');
    return;
  }

  console.log(`📂 Imágenes encontradas: ${imagePaths.length}`);
  console.log(`🚀 Subiendo imágenes...\n`);

  const urls = [];

  for (const imagePath of imagePaths) {
    const url = await uploadImage(imagePath);
    if (url) urls.push(url);
  }

  console.log('\n📦 URLs subidas con éxito:');
  urls.forEach((url, i) => console.log(`${i + 1}. ${url}`));
}

// Ejecutar
uploadAllImages();
