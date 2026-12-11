/**
- Información comercial. Separada de la presentación (main.js / index.html).
- Para cambiar un precio, una medida o el nombre de un diseño, se edita solo este archivo.
 *
- Imágenes esperadas (las genera scripts/optimizar_imagenes.py):
-   assets/img/bolsas/{id}-480.webp  y  {id}-960.webp
-   assets/img/tarjetas/{id}.webp
 */

export const PRESENTACIONES = {
  grande: { nombre: 'Bolsa grande', plural: 'Bolsas grandes', medidas: '41 × 30 cm', precio: 800 },
  pequena: { nombre: 'Bolsa pequeña', plural: 'Bolsas pequeñas', medidas: '37 × 25 cm', precio: 600 },
};

export const BOLSAS = [
  { id: 'g1', presentacion: 'grande', diseno: 'Lunares con lazo' },
  { id: 'g2', presentacion: 'grande', diseno: 'Corazón alado' },
  { id: 'g3', presentacion: 'grande', diseno: 'Rayas moradas' },
  { id: 'p1', presentacion: 'pequena', diseno: 'Mosaico azul' },
  { id: 'p2', presentacion: 'pequena', diseno: 'Thank You floral' },
];

export const TARJETAS = [
  { id: '01', alt: 'Tarjeta adhesiva con belén navideño' },
  { id: '02', alt: 'Tarjeta adhesiva con gatito dormido' },
  { id: '03', alt: 'Tarjeta adhesiva con reno de Navidad' },
  { id: '04', alt: 'Tarjeta adhesiva con bola de nieve y árbol' },
  { id: '05', alt: 'Tarjeta adhesiva con Santa Claus' },
  { id: '06', alt: 'Tarjeta adhesiva con velas' },
  { id: '07', alt: 'Tarjeta adhesiva con perro navideño' },
  { id: '08', alt: 'Tarjeta adhesiva con muñeco de nieve' },
  { id: '09', alt: 'Tarjeta adhesiva con oso y regalo' },
  { id: '10', alt: 'Tarjeta adhesiva con ratón navideño' },
  { id: '11', alt: 'Tarjeta adhesiva con Santa y reno' },
  { id: '12', alt: 'Tarjeta adhesiva con pato navideño' },
];
