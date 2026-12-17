/* Configuración comercial de Global Business Work. Este es el único archivo de JavaScript que debe
   editarse para cambiar contactos, opciones o mensajes. Ver docs/FLUJO-COMERCIAL.md.
   Todo lo que se escriba aquí es público: no incluya claves ni datos de clientes. */
window.GBW = {
  config: {
    whatsapp: "573104575442", // con indicativo de país y sin signos
    whatsappVisible: "310 457 5442",
    // Correo comercial. Mientras esté vacío, el canal de correo y el botón «Enviar por correo» no se muestran
    correo: "",
    telefonos: [
      { nombre: "Ivonny Patiño", numero: "+573208531175", visible: "320 853 1175" },
      { nombre: "Edilberto León", numero: "+573124826781", visible: "312 482 6781" }
    ],

    // Escriba la dirección de la política aprobada por la firma (ej. "privacidad.html").
    // Mientras esté vacía, los enlaces a la política no se muestran.
    politicaDatos: "",

    // Mensajes de WhatsApp según el lugar desde el que se abre (atributo data-wa en index.html)
    mensajes: {
      general: "Hola, estoy interesado en los servicios de Global Business Work. Me gustaría conversar con un asesor."
    },

    // Constancia que viaja en el mensaje. Cambie la versión cada vez que cambie el texto de la casilla
    autorizacion: { version: "GBW-2026-12-v1" },

    // Los servicios de index.html (data-necesidad) usan estos mismos identificadores
    necesidades: [
      { id: "contabilidad", texto: "Contabilidad y outsourcing" },
      { id: "impuestos", texto: "Impuestos" },
      { id: "nomina", texto: "Nómina" },
      { id: "auditoria", texto: "Auditoría y revisoría fiscal" },
      { id: "otra", texto: "Otra necesidad" },
      { id: "no_seguro", texto: "Todavía no estoy seguro" }
    ],

    tiposOrganizacion: ["Sociedad comercial", "Persona natural con negocio", "Entidad sin ánimo de lucro", "Propiedad horizontal", "Empresa extranjera o sucursal", "Emprendimiento por constituir", "Otra"]
  }
};
