import { Gender, GenderInfo } from '../perfume.models';

// Datos de la tienda (tienda virtual, sin local físico)
export const STORE = {
  name: 'MH Fraganzza',
  phone: '+506 8860 3939', // como se muestra en la página
  whatsapp: '50688603939', // solo números, con código de país (se usa en wa.me/…)
  email: 'dihema06@gmail.com',
  // Usuario de Instagram sin @. Mientras esté vacío no se muestra "Síguenos";
  // cuando registres la cuenta (p. ej. 'mhfraganzza') aparece sola en el pie de página.
  instagram: '',

  // Zona y envíos (se muestran en el pie de página)
  location: 'Heredia, Costa Rica',
  shipping: [
    'Tienda virtual con base en Heredia',
    'Envíos a todo el país por Correos de Costa Rica',
    'Entrega de 1 a 2 días hábiles dentro de la GAM',
  ],

  // Carrusel "Top de la temporada" (debajo de la portada). Está apagado mientras se crean
  // los banners; cámbialo a true para volver a mostrarlo.
  showTopSeason: false,

  // Aviso importante de la cinta superior: cada frase se separa con un rombo dorado
  notice: [
    'Todos nuestros perfumes están sujetos a disponibilidad',
    'Entrega de 1 a 2 días hábiles dentro de la GAM; fuera de la GAM el plazo puede ser mayor',
    'Nuestros precios se actualizan periódicamente y pueden variar según la temporada',
    'Imágenes de carácter ilustrativo: el empaque y la presentación pueden variar',
  ],

  // Moneda y formato de los precios (Intl.NumberFormat)
  currency: 'CRC',
  locale: 'es-CR', // colones de Costa Rica: se ven como ₡51 000
};

// Textos de cada colección
// (el orden de aquí es el orden de los botones Hombre / Mujer / Unisex)
export const GENDERS: Record<Gender, GenderInfo> = {
  hombre: {
    id: 'hombre',
    label: 'Hombre',
    title: 'Para él',
    short: 'Él',
    tagline: 'Maderas nobles, especias y frescura marina para dejar huella.',
  },
  mujer: {
    id: 'mujer',
    label: 'Mujer',
    title: 'Para ella',
    short: 'Ella',
    tagline: 'Flores blancas, vainillas golosas y cítricos llenos de luz.',
  },
  unisex: {
    id: 'unisex',
    label: 'Unisex',
    title: 'Para todos',
    short: 'Todos',
    tagline: 'Fragancias sin etiquetas, hechas para compartir y para quien las lleve.',
  },
};
