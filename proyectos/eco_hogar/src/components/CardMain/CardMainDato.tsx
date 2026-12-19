import "./CardMainDato.css";
import type { Dato } from "../../interfaces/Dato";
import { useState } from "react";
import { Modal } from "../Modal/Modal";

interface CardMainProps {
  titulo: Dato["titulo"];
  descripcion: Dato["descripcion"];
  contenidoOculto: Dato["contenidoOculto"];
}

function CardMainDato({ titulo, descripcion, contenidoOculto }: CardMainProps) {
  const [abierto, setAbierto] = useState(false);

  return (
    <div className="card_main_dato">
      <h2>{titulo}</h2>
      <p>{descripcion}</p>
      <button
        type="button"
        className="btn-eco btn-open"
        onClick={() => setAbierto(true)}
      >
        Ver detalle
      </button>

      <Modal isOpen={abierto} title={titulo} onClose={() => setAbierto(false)}>
        <div dangerouslySetInnerHTML={{ __html: contenidoOculto }} />
      </Modal>
    </div>
  );
}

export default CardMainDato;
