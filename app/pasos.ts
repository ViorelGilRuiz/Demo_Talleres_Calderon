export type Step = [title: string, text: string];
export const models = {
  nave: {
    label: "Nave industrial",
    steps: [
      [
        "Anclajes",
        "Nivelamos las placas base sobre la cimentación. De ellas depende que toda la nave quede a plomo.",
      ],
      [
        "Pilares",
        "Llegan cortados y taladrados del taller. La grúa los coloca y se atornillan a los anclajes.",
      ],
      [
        "Cerchas",
        "Unen los pilares y salvan toda la luz de la nave sin apoyos intermedios.",
      ],
      [
        "Correas y arriostrado",
        "Atan los pórticos entre sí y dan rigidez frente al viento.",
      ],
      [
        "Cubierta y fachada",
        "Cerramos con chapa y rematamos las esquinas y los encuentros.",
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
        "En obra solo queda encajar la viga, colocar los tornillos y apretar.",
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
        "Vigas en voladizo",
        "Se estrechan hacia la punta, donde soportan menos esfuerzo.",
      ],
      ["Correas", "Reparten el peso de la cubierta entre las vigas."],
      ["Cubierta", "La chapa vierte el agua hacia el canalón trasero."],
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
        "Gancho y ruedas",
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
