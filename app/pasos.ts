export type Step = [title: string, text: string];
export const models = {
  nave: {
    label: "Nave industrial",
    steps: [
      [
        "Anclajes",
        "Los pernos quedan fijos en la cimentación. De su nivel depende que toda la nave quede a plomo.",
      ],
      [
        "Pilares",
        "Llegan del taller cortados y con la placa soldada. Se colocan sobre los pernos y se aprietan las tuercas.",
      ],
      [
        "Cerchas",
        "Se unen en la cumbrera y se atornillan a los pilares. Salvan todo el ancho sin apoyos intermedios.",
      ],
      [
        "Correas",
        "Perfiles ligeros que atan los pórticos y reciben la chapa de la cubierta y de la fachada.",
      ],
      [
        "Arriostrado",
        "Tirantes en cruz que dan rigidez a la nave frente al viento.",
      ],
      [
        "Cubierta",
        "La chapa se fija a las correas. Las placas translúcidas dejan pasar la luz.",
      ],
      [
        "Fachada",
        "Se cierra el perímetro y se rematan las esquinas, los canalones y las bajantes.",
      ],
    ],
  },
  union: {
    label: "Unión atornillada",
    steps: [
      [
        "Pilar",
        "Soldamos los rigidizadores en taller, donde la soldadura se controla mejor.",
      ],
      ["Viga", "Lleva una placa en el extremo con los taladros ya hechos."],
      [
        "Tornillos",
        "Entran a la vez por la placa y por el ala del pilar. Los taladros tienen que coincidir.",
      ],
      [
        "Apriete",
        "Las tuercas se aprietan por el otro lado y la viga queda unida al pilar.",
      ],
    ],
  },
  marquesina: {
    label: "Marquesina",
    steps: [
      [
        "Pilares",
        "Una sola línea de apoyo deja libre todo el espacio de paso.",
      ],
      [
        "Vigas",
        "Salen en voladizo y se estrechan hacia la punta, donde soportan menos esfuerzo.",
      ],
      ["Correas", "Reparten el peso de la cubierta entre las vigas."],
      ["Cubierta", "La chapa vierte el agua hacia el canalón trasero."],
      [
        "Remates",
        "Las piezas plegadas cierran los bordes. El canalón y las bajantes recogen el agua.",
      ],
    ],
  },
  escalera: {
    label: "Escalera",
    steps: [
      [
        "Zancas",
        "Dos perfiles laterales marcan la inclinación y soportan la escalera.",
      ],
      ["Peldaños", "Cada peldaño se fija a las dos zancas a la misma altura."],
      [
        "Barandilla",
        "Montantes, pasamanos y barras intermedias completan la protección.",
      ],
    ],
  },
  contenedor: {
    label: "Contenedor",
    steps: [
      [
        "Bastidor",
        "Dos largueros y varias traviesas forman la base que recibe la carga.",
      ],
      [
        "Chapa",
        "Fondo y laterales se sueldan al bastidor para formar la caja.",
      ],
      ["Refuerzos", "Los nervios exteriores evitan que la chapa se deforme."],
      [
        "Gancho y rodillos",
        "Permiten que el camión lo cargue, lo descargue y lo mueva.",
      ],
    ],
  },
  depuradora: {
    label: "Depuradora",
    steps: [
      [
        "Depósito",
        "Tomamos medidas en la planta y fabricamos cada pieza para ese depósito.",
      ],
      [
        "Pasarela",
        "Da acceso al centro del depósito para revisar los equipos.",
      ],
      ["Barandillas", "Protegen el paso a ambos lados de la pasarela."],
      [
        "Tuberías",
        "Las fabricamos en inoxidable para resistir la humedad y la corrosión.",
      ],
    ],
  },
  laser: {
    label: "Corte láser",
    steps: [
      [
        "Chapa",
        "Partimos de tu plano y colocamos las piezas para aprovechar el material.",
      ],
      [
        "Corte",
        "El láser sigue el dibujo: primero los taladros y después el contorno.",
      ],
      [
        "Pieza",
        "Sale con la forma definitiva, lista para plegar, soldar o montar.",
      ],
    ],
  },
  plegado: {
    label: "Plegado CNC",
    steps: [
      [
        "Posición",
        "La chapa se apoya sobre la matriz, con la línea de plegado bajo el punzón.",
      ],
      [
        "Plegado",
        "El punzón baja y el control numérico detiene el recorrido en el ángulo indicado.",
      ],
      ["Perfil", "La chapa plana ya es un perfil a 90 grados."],
    ],
  },
  torno: {
    label: "Mecanizado",
    steps: [
      ["Sujeción", "El plato sujeta la barra de acero y la hace girar."],
      [
        "Cilindrado",
        "La herramienta avanza y deja el diámetro a la medida del plano.",
      ],
      [
        "Ranurado",
        "Un último corte marca la ranura y la pieza queda terminada.",
      ],
    ],
  },
} satisfies Record<string, { label: string; steps: Step[] }>;
export type ModelName = keyof typeof models;
