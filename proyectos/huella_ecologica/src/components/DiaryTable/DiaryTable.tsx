import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { diaryEntries } from "../../data/content";
import "./DiaryTable.css";

function DiaryTable() {
  return (
    <div className="table-container">
      <table id="resources-table" className="data-table">
        <thead>
          <tr>
            <th scope="col" className="column-header">
              Recurso
            </th>
            <th scope="col" className="column-header">
              ¿En qué lo gasto?
            </th>
          </tr>
        </thead>
        <tbody>
          {diaryEntries.map((item) => (
            <tr className="table-row" key={item.recurso}>
              <td className="resource-type">
                <FontAwesomeIcon
                  className="resource-icon"
                  icon={item.icono}
                  aria-hidden
                />
                {item.recurso}
              </td>
              <td className="activity-desc">{item.gasto}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DiaryTable;
