import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faAppleWhole,
  faBicycle,
  faBolt,
  faBus,
  faCar,
  faCarrot,
  faCartShopping,
  faDroplet,
  faLightbulb,
  faPlug,
  faRecycle,
  faSmog,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";

export interface ContentItem {
  titulo: string;
  informacion: string;
  icono: IconDefinition;
}

export interface DiaryEntry {
  recurso: string;
  gasto: string;
  icono: IconDefinition;
}

export interface NavigationLink {
  id: string;
  etiqueta: string;
}

export const navigationLinks: readonly NavigationLink[] = [
  { id: "definicion", etiqueta: "Definición" },
  { id: "rutina-impactos", etiqueta: "Rutina e impactos" },
  { id: "pasos", etiqueta: "Pasos para aliviar la huella" },
  { id: "consumo-contaminacion", etiqueta: "Consumo y contaminación" },
  { id: "reflexion", etiqueta: "Reflexión" },
  { id: "diario-ambiental", etiqueta: "Diario ambiental" },
];

export const dailyImpacts: readonly ContentItem[] = [
  {
    titulo: "Nuestra alimentación",
    informacion:
      "Elegir carne roja con frecuencia requiere miles de litros de agua y grandes terrenos que podrían ser bosques.",
    icono: faAppleWhole,
  },
  {
    titulo: "Cómo nos movemos",
    informacion:
      "El uso excesivo del auto libera CO₂ que el aire no alcanza a limpiar rápidamente.",
    icono: faCar,
  },
  {
    titulo: 'El "gasto fantasma"',
    informacion:
      "Dejar cargadores conectados o luces encendidas desperdicia una energía que costó mucho generar.",
    icono: faPlug,
  },
  {
    titulo: "La cultura de lo desechable",
    informacion:
      "Los plásticos de un solo uso tardan siglos en desaparecer, ensuciando nuestros océanos.",
    icono: faTrashCan,
  },
];

export const footprintSolutions: readonly ContentItem[] = [
  {
    titulo: "Un menú más verde",
    informacion:
      "Prioriza vegetales y productos de tu localidad; son más frescos y menos contaminantes.",
    icono: faCarrot,
  },
  {
    titulo: "Movilidad consciente",
    informacion:
      "Caminar o usar la bici no solo ayuda al planeta, ¡también mejora tu salud!",
    icono: faBicycle,
  },
  {
    titulo: "Ahorro inteligente",
    informacion:
      "Usa bombillas LED y desconecta lo que no necesites. Cada vatio cuenta.",
    icono: faLightbulb,
  },
  {
    titulo: "El arte de las 3R",
    informacion:
      "Reduce lo que compras, reutiliza lo que ya tienes y recicla lo que ya no sirve.",
    icono: faRecycle,
  },
  {
    titulo: "Respeto por el agua",
    informacion:
      "Duchas cortas de 5 minutos y cerrar el grifo al lavarte los dientes marca la diferencia.",
    icono: faDroplet,
  },
];

export const consumptionPollutionItems: readonly ContentItem[] = [
  {
    titulo: "El Consumo",
    informacion:
      "Comprar sin medida obliga a las fábricas a extraer más recursos de los que la Tierra puede reponer.",
    icono: faCartShopping,
  },
  {
    titulo: "La Contaminación",
    informacion:
      "Como resultado de producir en exceso, llenamos el aire de gases y el suelo de desechos que rompen el equilibrio natural.",
    icono: faSmog,
  },
];

export const diaryEntries: readonly DiaryEntry[] = [
  {
    recurso: "Agua",
    gasto: "Ducha, higiene, lavado de platos y preparación de comida.",
    icono: faDroplet,
  },
  {
    recurso: "Energía",
    gasto: "Luz en casa, carga de mi laptop y celular para estudiar.",
    icono: faBolt,
  },
  {
    recurso: "Transporte",
    gasto: "Traslados a mi lugar de estudio (bus o caminatas).",
    icono: faBus,
  },
  {
    recurso: "Alimentos",
    gasto: "Comidas del día y los desechos de sus empaques.",
    icono: faAppleWhole,
  },
  {
    recurso: "Residuos",
    gasto: "Desechos orgánicos e inorgánicos que genero tras mis actividades.",
    icono: faTrashCan,
  },
];
