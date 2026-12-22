/* Preguntas y respuestas del asistente. Para cambiar lo que responde, edite solo este archivo.
   Todo lo que se escriba aquí es público. Publique únicamente información confirmada por la firma.

   Cada tema tiene:
   - id: código corto, en minúsculas y con guion bajo.
   - pregunta: texto del botón y de la pregunta que se muestra.
   - claves: palabras que lo activan, sin tildes. Una palabra de cinco letras o más cubre las que
     empiezan igual ("tribut" cubre tributo y tributaria); las más cortas deben coincidir completas.
     Una frase ("seguridad social") o una combinación ("revisor+oblig") pesa más que una palabra suelta.
   - general (opcional): solo responde si ningún otro tema coincide.
   - respuesta: uno o varios párrafos. {whatsapp}, {correo} y {telefonos} se toman de config/sitio.js.
     Un párrafo con {correo} no se muestra mientras no haya correo configurado.
   - enlaces (opcional): { texto, href }, una acción ("reunion", "conversacion" o "whatsapp") o
     { texto, necesidad }, que abre la conversación con ese servicio ya marcado.
   - sigue (opcional): temas que se ofrecen después. */
window.GBW.asistente = {
  saludo: "Hola. Soy el asistente automático de Global Business Work y respondo preguntas frecuentes sobre la firma. ¿Qué le gustaría saber?",
  inicio: ["servicios", "costo", "reunion", "digitalizacion", "contacto"],
  sinRespuesta: "No tengo una respuesta confirmada para eso, y prefiero no adivinar. Un asesor de la firma puede ayudarle.",
  variosTemas: "Puedo contarle sobre estos temas. ¿Cuál le interesa?",
  sinDatos: "Un consejo: aquí no hace falta que escriba teléfonos, correos ni documentos.",
  consulta: "Hola. Tengo una pregunta para Global Business Work: ",

  temas: [
    {
      id: "servicios", general: true, pregunta: "¿Qué servicios ofrecen?",
      claves: ["servicio", "ofrec", "hacen", "dedican", "portafolio", "asesoria", "consultoria", "ayudar"],
      respuesta: ["Cuatro servicios para empresas: contabilidad y outsourcing, impuestos, nómina, y auditoría y revisoría fiscal.", "¿Sobre cuál quiere saber más?"],
      sigue: ["contabilidad", "impuestos", "nomina", "auditoria"]
    },
    {
      id: "contabilidad", pregunta: "Contabilidad y outsourcing",
      claves: ["contab", "contador", "outsourcing", "tercerizar", "estados financieros", "niif", "balance", "libros", "apoyo administrativo"],
      respuesta: ["Llevamos la contabilidad externa de su empresa, preparamos los estados financieros bajo las NIIF que le aplican y damos apoyo administrativo.", "El alcance depende del tamaño de la empresa y del estado de su información."],
      enlaces: [{ texto: "Contar mi caso", necesidad: "contabilidad" }], sigue: ["independencia", "costo", "impuestos"]
    },
    {
      id: "impuestos", pregunta: "Impuestos",
      claves: ["tribut", "impuesto", "renta", "iva", "ica", "reteica", "retefuente", "retencion", "dian", "declaracion", "declarar", "exogena", "hacienda", "medios magneticos"],
      respuesta: ["Preparamos declaraciones nacionales y distritales e información exógena, y prestamos asesoría tributaria. También seguimos los vencimientos de la DIAN y de la Secretaría de Hacienda de Bogotá que le aplican a su empresa.", "Cada caso se revisa frente a la norma vigente y la doctrina de la DIAN, por eso aquí no doy conceptos tributarios."],
      enlaces: [{ texto: "Contar mi caso", necesidad: "impuestos" }], sigue: ["costo", "reunion"]
    },
    {
      id: "nomina", pregunta: "Nómina",
      claves: ["nomina", "seguridad social", "parafiscal", "emplead", "trabajador", "aportes", "nomina electronica"],
      respuesta: ["Nos encargamos de la liquidación de nómina, los aportes a seguridad social y la nómina electrónica."],
      enlaces: [{ texto: "Contar mi caso", necesidad: "nomina" }], sigue: ["costo", "contabilidad"]
    },
    {
      id: "auditoria", pregunta: "Auditoría y revisoría fiscal",
      claves: ["revisor", "revisoria fiscal", "revisor fiscal", "auditor", "auditar", "dictamen", "auditoria externa"],
      respuesta: ["Prestamos auditoría externa y revisoría fiscal, para entidades obligadas o que deciden tenerla.", "Por independencia profesional, no las prestamos a una empresa a la que le llevamos la contabilidad."],
      enlaces: [{ texto: "Contar mi caso", necesidad: "auditoria" }], sigue: ["obligado_revisor", "costo"]
    },
    {
      id: "independencia", pregunta: "¿Pueden llevar la contabilidad y ser revisores fiscales?",
      claves: ["contab+revisor", "contador+revisor", "contab+auditor", "contador+auditor", "independencia", "ambos servicios", "las dos cosas"],
      respuesta: ["No a la misma empresa. Por independencia profesional, no prestamos revisoría fiscal ni auditoría externa a una empresa a la que le llevamos la contabilidad.", "Un asesor le ayuda a definir cuál de los dos servicios necesita."],
      enlaces: [{ texto: "Preguntarle a un asesor", accion: "whatsapp" }], sigue: ["contabilidad", "auditoria"]
    },
    {
      id: "obligado_revisor", pregunta: "¿Mi empresa debe tener revisor fiscal?",
      claves: ["revisor+oblig", "revisor+debo", "revisor+debe", "revisor+necesit", "revisor+tener", "revisoria+oblig", "revisoria+necesit"],
      respuesta: ["Por regla general, deben tenerlo las sociedades anónimas, las comanditas por acciones y las sucursales de compañías extranjeras (artículo 203 del Código de Comercio). También toda sociedad comercial, incluidas las SAS, que al 31 de diciembre del año anterior tenga activos brutos de 5.000 salarios mínimos o más, o que en ese año haya tenido ingresos brutos de 3.000 salarios mínimos o más (Ley 43 de 1990, artículo 13).", "Hay más casos y excepciones. Es información general: un asesor debe confirmarlo para su empresa."],
      enlaces: [{ texto: "Preguntarle a un asesor", accion: "whatsapp" }], sigue: ["auditoria", "costo"]
    },
    {
      id: "clientes", pregunta: "¿Con qué empresas trabajan?",
      claves: ["tipo de empresa", "tipos de empresa", "que empresas", "pequena", "pyme", "persona natural", "fundacion", "sin animo", "propiedad horizontal", "conjunto residencial", "edificio", "extranjera", "sucursal", "sector", "clientes"],
      respuesta: ["Puede escribirnos si tiene una sociedad comercial, un negocio como persona natural, una entidad sin ánimo de lucro, una propiedad horizontal, una empresa extranjera o su sucursal, o un emprendimiento por constituir."],
      enlaces: [{ texto: "Contar mi caso", accion: "conversacion" }], sigue: ["servicios", "costo"]
    },
    {
      id: "costo", pregunta: "¿Cuánto cuesta?",
      claves: ["cuesta", "cuestan", "costo", "costos", "precio", "tarifa", "valor", "cobra", "cobran", "cotiza", "honorario", "cuanto vale", "planes", "paquete", "barato", "caro"],
      respuesta: ["Depende del alcance, por eso aquí no hay tarifas publicadas. Primero conocemos su operación y después recibe una propuesta por escrito, con el alcance, los responsables y los entregables."],
      enlaces: [{ texto: "Pedir una propuesta", accion: "conversacion" }], sigue: ["proceso", "reunion"]
    },
    {
      id: "proceso", pregunta: "¿Cómo trabajan?",
      claves: ["proceso", "como trabajan", "pasos", "metodolog", "como funciona", "como empiezo", "empezar", "enfoque"],
      respuesta: ["En cuatro pasos: conversación, diagnóstico, propuesta y ejecución. Empezamos por conocer su operación y le informamos los avances."],
      enlaces: [{ texto: "Ver nuestro enfoque", href: "#enfoque" }], sigue: ["costo", "reunion"]
    },
    {
      id: "reunion", pregunta: "¿Cómo pido una reunión?",
      claves: ["reunion", "cita", "agend", "reunir", "videollamada", "virtual", "presencial", "visita"],
      respuesta: ["Puede ser virtual o presencial. Indique la fecha y la franja que prefiere; la reunión queda en firme cuando un asesor le confirme el horario."],
      enlaces: [{ texto: "Solicitar una reunión", accion: "reunion" }], sigue: ["ubicacion", "contacto"]
    },
    {
      id: "contacto", pregunta: "Quiero hablar con una persona",
      claves: ["contact", "telefono", "llamar", "whatsapp", "correo", "email", "un asesor", "asesores", "humano", "numero", "celular", "hablar+persona", "hablar+alguien", "hablar con", "escribir"],
      respuesta: ["Con gusto. Escriba por WhatsApp al {whatsapp} o llame a {telefonos}.", "También puede escribir al correo {correo}."],
      enlaces: [{ texto: "Abrir WhatsApp", accion: "whatsapp" }, { texto: "Ver todos los contactos", href: "#contacto" }], sigue: ["horario", "reunion"]
    },
    {
      id: "ubicacion", pregunta: "¿Dónde están?",
      claves: ["donde", "ubica", "direccion", "su oficina", "sus oficinas", "bogota", "ciudad", "sede", "queda", "medellin", "cali", "otras ciudades"],
      respuesta: ["Estamos en Bogotá, Colombia, y también atendemos de forma virtual. Si necesita la dirección para una reunión presencial, un asesor se la confirma."],
      enlaces: [{ texto: "Preguntar por WhatsApp", accion: "whatsapp" }], sigue: ["reunion", "contacto"]
    },
    {
      id: "horario", pregunta: "¿Cuál es el horario?",
      claves: ["horario", "hora", "horas", "abren", "cierran", "sabado", "domingo", "festivo", "atienden hoy"],
      respuesta: ["No tengo un horario confirmado para darle. Puede escribir por WhatsApp en cualquier momento y un asesor le responderá cuando esté disponible."],
      enlaces: [{ texto: "Escribir por WhatsApp", accion: "whatsapp" }], sigue: ["contacto", "reunion"]
    },
    {
      id: "digitalizacion", pregunta: "¿Cómo usan la tecnología?",
      claves: ["digital", "tecnolog", "automatiz", "software", "digitar", "digitacion"],
      respuesta: ["Automatizamos lo repetitivo para dedicar el trabajo profesional a revisar, explicar y decidir con usted. Por ejemplo, con el Gestor de Facturas, que evita digitar las facturas de proveedores."],
      enlaces: [{ texto: "Ver digitalización", href: "#digital" }], sigue: ["gestor", "ia"]
    },
    {
      id: "gestor", pregunta: "¿Qué es el Gestor de Facturas?",
      claves: ["gestor", "factura", "sap", "xml", "proveedor", "gestor de facturas", "world office", "sap business one"],
      respuesta: ["El Gestor de Facturas es una herramienta desarrollada por Lion Consulting. Lee las facturas electrónicas que llegan al correo y deja el registro contable listo para World Office o SAP Business One."],
      enlaces: [{ texto: "Conocer el Gestor de Facturas", href: "https://lionconsulting.com.co/gestor/index.html" }], sigue: ["ia", "contacto"]
    },
    {
      id: "ia", pregunta: "¿Usan inteligencia artificial?",
      claves: ["inteligencia artificial", "ia", "robot", "bot", "chatgpt", "eres una persona", "es una persona", "eres un robot"],
      respuesta: ["La firma usa inteligencia artificial como apoyo en el análisis. Cada recomendación la revisa y respalda un profesional.", "Yo soy más sencillo: un asistente automático con respuestas preparadas. No soy una persona."],
      sigue: ["contacto", "gestor"]
    },
    {
      id: "datos", pregunta: "¿Qué pasa con mis datos?",
      claves: ["datos", "privacidad", "confidencial", "segur", "habeas data", "informacion personal", "guardan", "proteccion de datos"],
      respuesta: ["Este chat funciona dentro de su navegador: lo que escribe no se envía ni se guarda, y se borra al cerrar la página.", "Si llena el formulario, nada sale hasta que usted lo envíe. Para conocer, actualizar o suprimir sus datos, escriba por WhatsApp al {whatsapp}."],
      sigue: ["contacto", "servicios"]
    },
    {
      id: "consulta_tecnica", pregunta: "Tengo una consulta sobre mi caso",
      claves: ["debo+pagar", "pagar+impuesto", "pagar+renta", "pagar+iva", "cuando+vence", "cuando+declar", "vencimiento", "plazo", "sancion", "multa", "requerimiento", "me llego", "embargo", "calendario tributario", "fecha limite", "deuda", "extemporane", "mi caso"],
      respuesta: ["Eso depende de su caso y de la norma vigente, y una respuesta automática podría equivocarse. Lo indicado es que lo revise un profesional.", "Si tiene un plazo cerca o recibió una comunicación de la DIAN o de la Secretaría de Hacienda, escriba hoy mismo."],
      enlaces: [{ texto: "Escribir a un asesor", accion: "whatsapp" }], sigue: ["contacto", "impuestos"]
    }
  ],

  // Cortesías: no son temas y no se ofrecen como botón
  cortesias: [
    { claves: ["hola", "buenos dias", "buenas tardes", "buenas noches", "buenas", "saludos"], respuesta: "Hola. ¿En qué le puedo ayudar?" },
    { claves: ["gracias", "muy amable", "listo", "perfecto"], respuesta: "Con gusto. Si le surge otra pregunta, aquí estoy." },
    { claves: ["adios", "chao", "hasta luego"], respuesta: "Hasta pronto. Gracias por su visita." }
  ]
};
