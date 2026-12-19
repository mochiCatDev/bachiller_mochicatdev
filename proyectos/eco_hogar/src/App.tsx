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
    </>
  );
}

export default App;
