import pieIcon from "../../assets/pie.png";
import "./Header.css";

function Header() {
  return (
    <header id="main-header" className="header-container">
      <h1 className="main-title">Nuestra Huella en la Tierra</h1>
      <img className="header-icon" src={pieIcon} alt="Icono de huella" />
    </header>
  );
}

export default Header;
