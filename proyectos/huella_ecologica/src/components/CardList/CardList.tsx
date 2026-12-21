import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ContentItem } from "../../data/content";
import "./CardList.css";

function CardList({ titulo, informacion, icono }: ContentItem) {
  return (
    <li className="card-list">
      <div className="item-heading">
        <span className="item-icon">
          <FontAwesomeIcon icon={icono} aria-hidden />
        </span>
        <h3 className="item-title">{titulo}</h3>
      </div>
      <p className="item-details">{informacion}</p>
    </li>
  );
}

export default CardList;
