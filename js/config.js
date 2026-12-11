/**
- Configuración central del sitio.
- Único archivo que hay que editar para cambiar el número de WhatsApp o la zona de entrega.
 */
export const CONFIG = {
  // Número en formato internacional, solo dígitos: 57 + número celular (10 dígitos).
  whatsapp: '573003053749',

  // Texto usado en la página y en el mensaje de pedido.
  zonaEntrega: 'Manizales',

  // Límite por diseño para evitar errores de digitación.
  cantidadMaxima: 9999,
};
