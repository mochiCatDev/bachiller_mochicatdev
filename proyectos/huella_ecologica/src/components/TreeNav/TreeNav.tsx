import { navigationLinks } from "../../data/content";
import "./TreeNav.css";

function TreeNav() {
  return (
    <aside className="tree-nav" aria-label="Navegación rápida">
      <nav className="tree-nav-inner" aria-label="Secciones de la página">
        <p className="tree-root">Mi huella</p>
        <ul className="tree-branches">
          {navigationLinks.map((item) => (
            <li className="tree-branch" key={item.id}>
              <a className="tree-link" href={`#${item.id}`}>
                {item.etiqueta}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

export default TreeNav;
