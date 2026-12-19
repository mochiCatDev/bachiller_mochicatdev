import "./CardMainDato.css";
import type { Dato } from "../../interfaces/Dato";

interface CardMainProps {
  titulo: Dato["titulo"];
  descripcion: Dato["descripcion"];
  contenidoOculto: Dato["contenidoOculto"];
}

function CardMainDato({ titulo, descripcion, contenidoOculto }: CardMainProps) {
  return (
    <div className="card_main_dato">
      <h2>{titulo}</h2>
      <p>{descripcion}</p>
      <div
        className="oculto"
        dangerouslySetInnerHTML={{ __html: contenidoOculto }}
      ></div>
    </div>
  );
}

export default CardMainDato;
