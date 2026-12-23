import { useEffect, useState } from "react";
import "./styles/estilos.css"
import informacion from "./data/informacion";
import BloquePregunta from "./components/BloquePregunta";

const TEMAS = ["light", "dark"] as const;
type Tema = (typeof TEMAS)[number];
const ICONOS: Record<Tema, string> = {
  light: "fa-solid fa-sun",
  dark: "fa-solid fa-moon",
};

function App() {
  const [tema, setTema] = useState<Tema>("light");

  useEffect(() => {
    document.body.setAttribute("data-theme", tema);
  }, [tema]);

  const cambiarModo = () => {
    const siguiente = TEMAS[(TEMAS.indexOf(tema) + 1) % TEMAS.length];
    setTema(siguiente);
  };

  return (
    <div className="app">
      <button
        id="cambiar_modo"
        onClick={cambiarModo}
        aria-label="Cambiar tema"
        title="Cambiar tema"
      >
        <i className={ICONOS[tema]} aria-hidden="true"></i>
      </button>
      <header className="app__header">
        <h1 className="app__titulo">
          Si tu vida fuera una canción ¿cuál sería?
        </h1>
      </header>

      <main className="app__main">
        <section className="lista-preguntas">
          {informacion.map((item, index) => (
            <BloquePregunta
              key={index}
              className="lista-preguntas__item"
              pregunta={item.pregunta}
              respuesta={item.respuesta}
            />
          ))}
        </section>
      </main>

      <footer className="card_footer">
        <a
          className="card_footer__enlace"
          href="https://github.com/mochiCatDev"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            className="card_footer__avatar"
            src="https://avatars.githubusercontent.com/u/230013094?v=4"
            alt="Avatar de MochiCatDev"
          />
        </a>
        <p className="card_footer__creditos">MochiCatDev</p>
      </footer>
    </div>
  );
}

export default App;
