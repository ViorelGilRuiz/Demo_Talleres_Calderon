import sources from "./sources.json";
export const contact = [
  "976 603 870",
  "info@tallerescalderon.com",
  "Polígono Valdemuel, Avda. Opel España, nave 5",
];
const kinds = [
  "Acero inoxidable",
  "Carpintería metálica",
  "Carpintería metálica",
  "Depuradoras de agua",
  "Estructuras metálicas",
  "Marquesinas",
  "Mantenimiento industrial",
  "Máquinas",
  "Otros trabajos",
  "Sector farmacéutico",
  "Corte láser",
];
// Orden indicado por el cliente
export const categories = [4, 5, 1, 6, 0, 3, 9, 10, 7, 8].map((i) => kinds[i]);
export const clients = ["Cargobull", "ASCH", "FCC", "SMR"];
// Las imágenes a partir de la 30 son fotogramas reales del taller y sus obras
export const caption = (id: number) =>
  id >= 30 ? "Imagen real de Talleres Calderón" : "Imagen ilustrativa";
export type Entry = {
  slug: string;
  title: string;
  text: string;
  image: number;
  category?: string;
  source?: string;
};
export const services: Entry[] = (
  [
    [
      "estructuras",
      "Estructuras metálicas",
      "Fabricación y montaje de naves, marquesinas y escaleras. Para estudiar una obra, indícanos las dimensiones, el emplazamiento y los accesos para el montaje.",
      31,
    ],
    [
      "corte-laser",
      "Corte láser y CNC",
      "Cortamos chapa por láser y conformamos piezas con control numérico. Envíanos el dibujo, el material, el espesor y el número de unidades.",
      43,
    ],
    [
      "mecanizados",
      "Mecanizados",
      "Trabajo de piezas en torno y fresa. Incluye en tu consulta el plano, las tolerancias, el material y el número de unidades.",
      35,
    ],
    [
      "caldereria",
      "Calderería y soldadura",
      "Plegado, curvado y punzonado en series cortas. Soldamos acero, inoxidable y aluminio con técnicas como TIG.",
      38,
    ],
    [
      "carpinteria",
      "Carpintería metálica",
      "Puertas, escaleras, balcones y divisiones a medida. Las medidas del hueco y el sentido de apertura ayudan a definir la solución.",
      1,
    ],
    [
      "inoxidable",
      "Acero inoxidable",
      "Barandillas, rótulos y piezas para depuradoras y laboratorios farmacéuticos. Cuéntanos dónde se instalará cada pieza.",
      32,
    ],
    [
      "mantenimiento",
      "Mantenimiento industrial",
      "Mantenimiento y reparación de instalaciones y contenedores. Describe el equipo, su ubicación y la disponibilidad de la línea para planificar la intervención.",
      47,
    ],
    [
      "depuradoras",
      "Depuradoras de agua",
      "Trabajos metálicos para estaciones depuradoras de aguas residuales. El archivo incluye instalaciones de Cariñena, Ejea, Épila y Horta de Sant Joan.",
      33,
    ],
    [
      "cerramientos",
      "Cerramientos y cubiertas",
      "Cerramientos, lucernarios de policarbonato, cubiertas para chimeneas y remates metálicos. Suministro de material cortado y plegado a medida.",
      2,
    ],
  ] as [string, string, string, number][]
).map(([id, title, text, image]) => ({
  slug: "servicios/" + id,
  title,
  text,
  image,
}));
export const projects: Entry[] = (
  [
    [21, 4, "Cámaras frigoríficas Roncal Lana"],
    [18, 3, "EDAR Épila"],
    [12, 1, "Escaleras metálicas"],
    [7, 0, "Barandillas inoxidables"],
    [8, 0, "Rótulos en inoxidable"],
    [9, 0, "Otras piezas de inoxidable"],
    [11, 1, "Puertas y automatismos"],
    [13, 1, "Forja"],
    [14, 2, "Cerramientos"],
    [16, 3, "EDAR Cariñena"],
    [17, 3, "EDAR Ejea"],
    [19, 3, "EDAR Horta de San Joan"],
    [22, 4, "Estructura para nichos"],
    [24, 5, "Estación BP Calatorao"],
    [25, 5, "Guardería de Épila"],
    [26, 5, "Porche en Zaragoza"],
    [28, 6, "Estanterías de almacenaje"],
    [38, 7, "Aglomeradora para espumas"],
    [40, 7, "Drencher inoxidable"],
    [29, 8, "Otros trabajos"],
    [101, 6, "Contenedores industriales"],
    [102, 9, "Trabajos para laboratorios"],
    [103, 10, "Piezas cortadas por láser"],
  ] as [number, number, string][]
).map(([i, image, title]) => ({
  title,
  image:
    new Map<number, number>([
      [7, 32],
      [101, 39],
      [102, 10],
      [103, 43],
      [8, 9],
      [9, 10],
      [11, 11],
      [13, 12],
      [16, 13],
      [17, 14],
      [19, 15],
      [22, 16],
      [24, 17],
      [25, 18],
      [26, 19],
      [38, 20],
      [40, 21],
      [29, 22],
    ]).get(i) ?? image,
  source: sources[i],
  category: kinds[image],
  slug:
    "trabajos/" +
    title
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replaceAll(" ", "-"),
  text:
    new Map<number, string>([
      [
        101,
        "Fabricación y reparación de contenedores metálicos para la industria. Para valorar el trabajo, indica las medidas, la carga y el sistema de elevación.",
      ],
      [
        102,
        "Trabajos en acero inoxidable para laboratorios y empresas del sector farmacéutico. Indica en tu consulta el acabado y las condiciones de limpieza.",
      ],
      [
        103,
        "Piezas de chapa cortadas por láser a partir de tu dibujo. Envíanos el archivo, el material, el espesor y las unidades.",
      ],
      [
        40,
        "Equipo de acero inoxidable para el lavado continuo de palés. El sistema incorpora dos bombas, cadenas inoxidables y un motorreductor. Puede funcionar en automático o con control manual.",
      ],
      [
        25,
        "Marquesina metálica instalada en la terraza de recreo de la guardería de Épila. La cubierta ofrece un espacio exterior protegido para el uso diario del centro.",
      ],
      [
        28,
        "Estanterías de almacenaje para Jacquet Ibérica. El archivo del taller recoge esta instalación en febrero de 2016.",
      ],
      [
        19,
        "Estación depuradora de aguas residuales en Horta de Sant Joan, Tarragona. El taller publicó esta obra en abril de 2012.",
      ],
    ]).get(i) ??
    [
      "Para una pieza de inoxidable similar, concreta el acabado y el entorno de uso.",
      "Para consultar una solución similar, incluye un croquis del hueco y los puntos de apoyo.",
      "Para estudiar tu cerramiento necesitamos la longitud del perímetro y los accesos.",
      "Estación de depuración de aguas residuales. Para valorar otro trabajo, indica la zona de la planta y las condiciones de montaje.",
      "Para valorar una estructura similar, adjunta los planos y las cotas disponibles.",
      "Para consultar una marquesina, indica la superficie que deseas cubrir y los apoyos disponibles.",
      "Para tu sistema de almacenaje, detalla las cargas previstas y el espacio útil.",
      "Para consultar maquinaria, describe el proceso y las dimensiones disponibles.",
      "Para otros encargos, envíanos las medidas y una referencia de la pieza.",
      "",
      "",
    ][image],
}));
export const pages: Entry[] = (
  [
    [
      "",
      "Inicio",
      "Estructuras metálicas, corte láser y CNC, carpintería metálica, acero inoxidable y mantenimiento industrial en Épila, Zaragoza.",
      -1,
    ],
    [
      "empresa",
      "La empresa",
      "Talleres Calderón nació a principios de los años 80. Desde entonces trabajamos el metal para la industria, la construcción y particulares, desde el diseño de la pieza hasta su montaje en obra.",
      8,
    ],
    [
      "servicios",
      "Servicios",
      "Del corte de la primera chapa al montaje de la estructura. Elige la especialidad que necesita tu proyecto.",
      7,
    ],
    [
      "trabajos",
      "Trabajos realizados",
      "Estructuras, marquesinas, carpintería metálica, inoxidable y mantenimiento industrial. Explora los trabajos de Talleres Calderón por especialidad.",
      4,
    ],
    [
      "medios-productivos",
      "El taller de Épila",
      "3.300 m² de taller con acceso para tráileres y vehículos especiales. Tres puentes grúa permiten mover las piezas entre las áreas de trabajo.",
      8,
    ],
    [
      "contacto",
      "Contacto",
      "Atendemos consultas sobre fabricación, montaje y mantenimiento en el polígono Valdemuel.",
      0,
    ],
    [
      "calidad",
      "Calidad",
      "El trabajo comienza con el asesoramiento y el dibujo en 2D y 3D con AutoCAD, Inventor y CYPE. En fabricación, solicitamos certificados de calidad a los proveedores.",
      7,
    ],
    [
      "clientes",
      "Clientes",
      "Atendemos a industrias, empresas constructoras y particulares. El tipo de obra determina qué información necesitamos para prepararla.",
      1,
    ],
    [
      "novedades",
      "Novedades",
      "Archivo de publicaciones del taller entre 2012 y 2016. Consulta cada noticia en su edición original.",
      6,
    ],
    [
      "presupuesto",
      "Solicitar presupuesto",
      "Cuéntanos qué necesitas fabricar, reparar o montar.",
      7,
    ],
    [
      "aviso-legal",
      "Aviso legal",
      "Propuesta de IPGSOFT para Talleres Calderón Construcciones Metálicas S.L. El contenido es informativo y no constituye una oferta contractual. Los datos registrales y la titularidad de los recursos quedan pendientes de revisión antes de publicar.",
      0,
    ],
    [
      "privacidad",
      "Política de privacidad",
      "El formulario prepara un mensaje en tu programa de correo. Esta web no guarda ni envía lo que escribes. Tú decides si envías el mensaje a Talleres Calderón. Los enlaces a la web original, los mapas y el correo abren servicios externos con sus propias condiciones.",
      0,
    ],
    [
      "cookies",
      "Política de cookies",
      "Esta web no instala cookies de analítica ni publicidad. Los filtros se mantienen en memoria y se reinician al recargar la página.",
      0,
    ],
  ] as [string, string, string, number][]
).map(([slug, title, text, image]) => ({
  slug,
  title,
  text,
  image:
    slug === "empresa"
      ? 42
      : slug === "calidad"
        ? 41
        : slug === ""
          ? 30
          : image,
}));
export const news = [
  "09.02.2016 · Barandillas de acero inoxidable",
  "09.02.2016 · Estanterías de almacenaje para Jacquet Ibérica",
  "19.01.2016 · Drencher de cadenas para el lavado continuo de palés",
  "09.05.2012 · Marquesina de la guardería de Épila",
  "18.04.2012 · Depuradora en Horta de Sant Joan",
].map((title, i) => ({ title, url: sources[32 + i] }));
export const photo = (id: number) =>
  "/images/" + (id < 0 ? "hero" : id) + ".webp";
export const all = [...pages, ...services, ...projects];
