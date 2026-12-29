import type { ModelName } from "./pasos";

export const contact = {
  phone: "976 603 870",
  tel: "tel:+34976603870",
  mail: "info@tallerescalderon.com",
  street: "Polígono Valdemuel, Av. Opel España, nave 5",
  town: "50290 Épila (Zaragoza)",
  // Ficha del negocio en Google Maps (41.5912992, -1.2697629)
  route:
    "https://www.google.com/maps/dir/?api=1&destination=Talleres+Calder%C3%B3n+Construcciones+Met%C3%A1licas+S.L.%2C+%C3%89pila&destination_place_id=ChIJ61P89R_eWw0RBP__Tu684ME",
};
export const pages = [
  {
    slug: "",
    title: "Inicio",
    text: "Diseñamos, fabricamos y montamos estructuras metálicas, carpintería y piezas a medida en Épila, Zaragoza.",
  },
  {
    slug: "trabajos",
    title: "Trabajos",
    text: "Estructuras, marquesinas, barandillas, contenedores e instalaciones de acero inoxidable.",
  },
  {
    slug: "servicios",
    title: "Servicios",
    text: "Elige un servicio y mira en 3D cómo lo hacemos, paso a paso.",
  },
  {
    slug: "clientes",
    title: "Clientes",
    text: "Empresas que han confiado en Talleres Calderón.",
  },
  {
    slug: "empresa",
    title: "Empresa",
    text: "Empezamos a principios de los años 80. Hoy seguimos siendo una empresa familiar, que diseña, fabrica y monta.",
  },
  {
    slug: "contacto",
    title: "Contacto",
    text: "Cuéntanos qué necesitas. Con un croquis y las medidas ya podemos empezar a valorarlo.",
  },
];
export const company = "Talleres Calderón Construcciones Metálicas S.L.";
type Legal = {
  slug: string;
  title: string;
  text: string;
  more?: [title: string, text: string][];
};
export const legal: Legal[] = [
  {
    slug: "aviso-legal",
    title: "Aviso legal",
    text: "Esta web presenta la actividad de Talleres Calderón Construcciones Metálicas S.L. Su contenido es informativo y no constituye una oferta contractual. Los modelos 3D son ilustrativos y no sirven como plano de fabricación ni de montaje. Las marcas y los logotipos de clientes pertenecen a sus titulares.",
  },
  {
    slug: "privacidad",
    title: "Política de privacidad",
    text: "Aquí explicamos cómo tratamos tus datos cuando nos pides un presupuesto, según el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).",
    more: [
      [
        "Responsable",
        `${company} ${contact.street}, ${contact.town}. Teléfono ${contact.phone}. Correo ${contact.mail}.`,
      ],
      [
        "Qué datos y para qué",
        "Tu nombre, teléfono, correo y los detalles del proyecto que incluyas en el mensaje. Los usamos solo para responder a tu consulta y preparar el presupuesto.",
      ],
      [
        "Cómo funciona el formulario",
        "Prepara un mensaje en tu programa de correo. La web no guarda ni envía lo que escribes: los datos nos llegan cuando tú mandas ese correo.",
      ],
      [
        "Legitimación",
        "Para preparar el presupuesto que solicitas aplicamos medidas precontractuales a petición tuya (artículo 6.1.b del RGPD). La casilla confirma la lectura de la información y no autoriza el envío de publicidad.",
      ],
      [
        "Conservación y destinatarios",
        "Conservamos los datos el tiempo necesario para atender tu solicitud y cumplir las obligaciones legales. Los proveedores de correo pueden tratar el mensaje para entregarlo. También podremos comunicar datos cuando lo exija la ley.",
      ],
      [
        "Tus derechos",
        `Puedes pedir el acceso, la rectificación, la supresión, la oposición, la limitación o la portabilidad de tus datos escribiendo a ${contact.mail}. También puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).`,
      ],
      [
        "Servicios externos",
        "El proveedor de alojamiento trata datos técnicos, como la dirección IP, para mostrar la web. Los enlaces a mapas abren un servicio externo con sus propias condiciones.",
      ],
    ],
  },
  {
    slug: "cookies",
    title: "Política de cookies",
    text: "Esta web no usa cookies de analítica ni de publicidad.",
  },
];
export const all: Legal[] = [...pages, ...legal];

// Orden e información según las notas del cliente
export const services: { id: ModelName; title: string; text: string }[] = [
  {
    id: "nave",
    title: "Estructuras metálicas",
    text: "Naves, cubiertas y estructuras a medida. Las fabricamos en el taller y las montamos en obra.",
  },
  {
    id: "marquesina",
    title: "Marquesinas",
    text: "Cubiertas para accesos, aparcamientos, patios y terrazas.",
  },
  {
    id: "escalera",
    title: "Carpintería metálica",
    text: "Escaleras, barandillas, puertas y cerramientos a la medida de cada hueco.",
  },
  {
    id: "contenedor",
    title: "Mantenimiento industrial",
    text: "Fabricamos y reparamos contenedores, y mantenemos instalaciones en funcionamiento.",
  },
  {
    id: "depuradora",
    title: "Acero inoxidable",
    text: "Instalaciones para depuradoras de agua, laboratorios e industria farmacéutica.",
  },
  {
    id: "laser",
    title: "Corte láser",
    text: "Cortamos chapa a partir de tu plano, desde una pieza suelta hasta una serie.",
  },
  {
    id: "plegado",
    title: "Plegado CNC",
    text: "Damos forma a la chapa con control numérico para repetir el mismo ángulo en cada pieza.",
  },
  {
    id: "torno",
    title: "Mecanizado",
    text: "Piezas de torno y fresa a partir de tu plano, sueltas o en serie.",
  },
];
export const works: { title: string; image: string; alt: string }[] = [
  {
    title: "Naves industriales",
    image: "nave",
    alt: "Estructura de una nave con cerchas metálicas en pleno montaje",
  },
  {
    title: "Marquesinas",
    image: "marquesina-3d",
    alt: "Modelo 3D de una marquesina con vigas en voladizo",
  },
  {
    title: "Barandillas",
    image: "barandilla",
    alt: "Dos operarios mueven una barandilla recién fabricada",
  },
  {
    title: "Contenedores",
    image: "contenedor-3d",
    alt: "Modelo 3D de un contenedor metálico con refuerzos",
  },
  {
    title: "Depuradoras de agua",
    image: "tuberias",
    alt: "Tuberías instaladas en el depósito de una depuradora",
  },
  {
    title: "Inoxidable para laboratorios",
    image: "soldador",
    alt: "Un operario suelda una pieza tubular en el banco",
  },
  {
    title: "Letras y rótulos en chapa",
    image: "letras",
    alt: "Letras cortadas en chapa sobre el banco del taller",
  },
  {
    title: "Bastidores y plataformas",
    image: "bastidor",
    alt: "Bastidores de acero soldados en el taller",
  },
  {
    title: "Montaje con grúa",
    image: "montaje",
    alt: "Una grúa coloca los pilares de una nave",
  },
];
// Primero las cuatro marcas que pidió el cliente; después, las de su web anterior
export const clients: [
  name: string,
  file: string,
  width: number,
  height: number,
][] = [
  ["Schmitz Cargobull", "cargobull", 480, 200],
  ["ASCH Infraestructuras y Servicios", "asch", 480, 149],
  ["FCC", "fcc", 363, 205],
  ["SMR", "smr", 225, 98],
  ["Acciona Agua", "acciona", 150, 64],
  ["Gerresheimer", "gerresheimer", 170, 36],
  ["Inditex", "inditex", 173, 22],
  ["Lear Corporation", "lear", 172, 47],
  ["Opel", "opel", 112, 122],
  ["Sacyr", "sacyr", 173, 103],
  ["Zanini", "zanini", 170, 33],
];
