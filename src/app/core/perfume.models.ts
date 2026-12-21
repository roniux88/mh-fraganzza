// Tipos de datos del catálogo (como las clases/DTO en .NET)

// Colecciones (columna "categoría" del Excel)
export type Gender = 'hombre' | 'mujer' | 'unisex';

// Familias olfativas: la forma en que la perfumería clasifica los aromas
export type FamilyId =
  | 'amaderado'
  | 'floral'
  | 'oriental'
  | 'citrico'
  | 'acuatico'
  | 'aromatico'
  | 'gourmand'
  | 'chipre';

export interface Family {
  id: FamilyId;
  name: string;
  description: string;
}

// Forma del frasco que se dibuja mientras no haya foto real
export type BottleShape = 'tower' | 'square' | 'round' | 'flask';

export interface BottleArt {
  shape: BottleShape;
  liquid: [string, string]; // degradado del líquido: color claro → color oscuro
  cap: string; // color del tapón
}

export interface Perfume {
  id: string;
  gender: Gender;
  brand: string;
  name: string;
  price: number;
  family: FamilyId;
  description: string; // descripción breve que se ve en la tarjeta
  top?: number; // posición en el Top de la temporada (1 = el más buscado); vacío = no sale en el carrusel
  image?: string; // ruta de la foto (p. ej. 'perfumes/00001.webp'); si falta se dibuja el frasco
  art: BottleArt;
}

export interface GenderInfo {
  id: Gender;
  label: string; // "Hombre"
  title: string; // "Para él"
  short: string; // palabra gigante de fondo del catálogo: "Él"
  tagline: string;
}
