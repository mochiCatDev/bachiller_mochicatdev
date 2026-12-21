import type { ContentItem } from "../../data/content";
import "./CardList.css";

function CardList({ titulo, informacion }: ContentItem) {
  return (
    <li className="card-list">
      <h3 className="item-title">{titulo}</h3>
      <p className="item-details">{informacion}</p>
    </li>
  );
}

export default CardList;
