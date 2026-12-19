import type { Dato } from "./interfaces/Dato";
import informacionJson from "./data/informacion.json";
import CardMainDato from "./components/CardMain/CardMainDato";

const datos: Dato[] = informacionJson;

function App() {
  return (
    <>
      <header className="card_header">
        <h1>Eco Hogar - Plan de Compostaje</h1>
        <h2>Nuestra Propuesta</h2>
      </header>
      <main className="card_main">
        {datos.map((dato, index) => (
          <CardMainDato
            key={index}
            titulo={dato.titulo}
            descripcion={dato.descripcion}
            contenidoOculto={dato.contenidoOculto}
          />
        ))}
      </main>
      <footer className="card_footer">
        <a href="https://github.com/mochiCatDev" target="_blank" rel="noopener noreferrer">
          <img src="https://avatars.githubusercontent.com/u/230013094?v=4" />
        </a>
        <p>MochiCatDev and David Peréz</p>
      </footer>
    </>
  );
}

export default App;
