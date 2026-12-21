import { Family } from '../perfume.models';

// Familias olfativas más usadas en perfumería (basadas en la rueda de fragancias de Michael Edwards).
// En los filtros solo aparecen las que tienen algún perfume en la colección elegida,
// así que puedes dejar aquí todas aunque todavía no tengas productos de cada una.
export const FAMILIES: Family[] = [
  {
    id: 'amaderado',
    name: 'Amaderado',
    description: 'Cedro, sándalo, vetiver y oud. Cálidos, secos y con mucha presencia.',
  },
  {
    id: 'floral',
    name: 'Floral',
    description: 'Rosa, jazmín y azahar. El corazón clásico de la perfumería.',
  },
  {
    id: 'oriental',
    name: 'Oriental',
    description: 'Ámbar, vainilla, especias y resinas. Sensuales y perfectos para la noche.',
  },
  {
    id: 'citrico',
    name: 'Cítrico',
    description: 'Bergamota, limón y mandarina. Frescos, luminosos e ideales para el día.',
  },
  {
    id: 'acuatico',
    name: 'Acuático',
    description: 'Notas marinas y ozónicas que recuerdan la brisa del mar.',
  },
  {
    id: 'aromatico',
    name: 'Aromático',
    description: 'Lavanda, romero y hierbas frescas. La base de muchos clásicos masculinos.',
  },
  {
    id: 'gourmand',
    name: 'Gourmand',
    description: 'Praliné, caramelo, café y vainilla. Golosos y envolventes.',
  },
  {
    id: 'chipre',
    name: 'Chipre',
    description: 'Bergamota, musgo y pachulí. Sofisticados y con carácter.',
  },
];
