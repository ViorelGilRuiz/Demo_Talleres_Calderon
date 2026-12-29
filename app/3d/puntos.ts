// Explicaciones de las piezas señaladas en cada modelo. Su posición está en el modelo.
import type { ModelName } from "../pasos";

export type Note = { title: string; text: string };
export const tips: Record<ModelName, Note[]> = {
  nave: [
    {
      title: "Placa de anclaje",
      text: "Reparte el peso del pilar sobre el hormigón. Las cartelas evitan que se doble.",
    },
    {
      title: "Pilar",
      text: "Un perfil en H lleva toda la carga de la cubierta hasta el suelo.",
    },
    {
      title: "Unión atornillada",
      text: "La cercha se atornilla al pilar. Así se monta en obra sin soldar en altura.",
    },
    {
      title: "Cercha",
      text: "Tubos en triángulo: mucha distancia entre pilares con poco peso.",
    },
    {
      title: "Correa",
      text: "Une las cerchas y es donde se atornilla la chapa de cubierta.",
    },
    {
      title: "Tensor",
      text: "Las cruces frenan el empuje del viento. El manguito central las tensa.",
    },
  ],
  union: [
    {
      title: "Rigidizador",
      text: "Refuerza el pilar justo donde la viga empuja y tira de él.",
    },
    {
      title: "Pilar",
      text: "Un perfil en H. Aquí se muestra solo el tramo de la unión.",
    },
    {
      title: "Placa de testa",
      text: "Va soldada a la viga y llega a obra con los taladros hechos.",
    },
    {
      title: "Cartela de refuerzo",
      text: "Da más altura a la unión, donde el esfuerzo es mayor.",
    },
    {
      title: "Tornillo",
      text: "Con arandela a cada lado para repartir la presión del apriete.",
    },
  ],
  marquesina: [
    {
      title: "Placa de anclaje",
      text: "Fija el pilar al suelo y resiste el giro que provoca el voladizo.",
    },
    {
      title: "Unión del voladizo",
      text: "Cuatro tornillos unen la viga al pilar. Es el punto que más trabaja.",
    },
    {
      title: "Viga de canto variable",
      text: "Más alta junto al pilar y más fina en la punta: material solo donde hace falta.",
    },
    {
      title: "Correa",
      text: "Recibe la chapa y reparte su peso entre las vigas.",
    },
  ],
  escalera: [
    {
      title: "Zanca",
      text: "Perfil en U a cada lado. Lleva el peso de la escalera al suelo.",
    },
    {
      title: "Peldaño de rejilla",
      text: "Deja pasar el agua y la suciedad, y el borde marcado evita resbalones.",
    },
    {
      title: "Pasamanos",
      text: "Tubo de acero inoxidable, curvado para no dejar cantos.",
    },
  ],
  contenedor: [
    {
      title: "Larguero",
      text: "Los dos perfiles de la base se apoyan en el camión y llevan toda la carga.",
    },
    {
      title: "Nervio",
      text: "Chapa plegada que da rigidez al lateral sin añadir mucho peso.",
    },
    {
      title: "Barra de enganche",
      text: "Aquí engancha el brazo del camión para subir el contenedor.",
    },
    {
      title: "Rodillo",
      text: "Permite que el contenedor ruede al dejarlo en el suelo.",
    },
  ],
  depuradora: [
    {
      title: "Vertedero",
      text: "El borde dentado reparte la salida del agua limpia por todo el perímetro.",
    },
    {
      title: "Pasarela",
      text: "Rejilla sobre perfiles. Permite llegar al centro sin vaciar el depósito.",
    },
    {
      title: "Brida",
      text: "Une dos tramos con tornillos y permite desmontarlos.",
    },
  ],
  laser: [
    {
      title: "Chapa",
      text: "Las piezas se reparten para que sobre el mínimo material.",
    },
    {
      title: "Rastreles",
      text: "La chapa se apoya en puntas para que el láser no dañe la mesa.",
    },
    {
      title: "Pieza cortada",
      text: "Lleva ya los taladros. Puede ir directa a plegar o a soldar.",
    },
  ],
  plegado: [
    {
      title: "Matriz",
      text: "El bloque inferior con la ranura en V que recibe la chapa.",
    },
    {
      title: "Punzón",
      text: "Baja y empuja la chapa dentro de la V.",
    },
    {
      title: "Tope",
      text: "Coloca la chapa siempre a la misma distancia del pliegue.",
    },
  ],
  torno: [
    {
      title: "Plato de garras",
      text: "Tres garras se cierran a la vez y centran la barra.",
    },
    {
      title: "Punto giratorio",
      text: "Sujeta el otro extremo para que la barra no flexione.",
    },
    {
      title: "Diámetro acabado",
      text: "La superficie brillante es la parte que ya tiene su medida.",
    },
  ],
};
