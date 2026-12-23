import informacion from "./data/informacion";
import BloquePregunta from "./components/BloquePregunta";

function App() {
  return (
    <div>
      <header>
        <h1>Si tu vida fuera una canción ¿cuál sería?</h1>
      </header>
      <main>
        {informacion.map((item, index) => (
          <BloquePregunta
            key={index}
            pregunta={item.pregunta}
            respuesta={item.respuesta}
          />
        ))}
      </main>
      <footer className="card_footer">
        <a
          href="https://github.com/mochiCatDev"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src="https://avatars.githubusercontent.com/u/230013094?v=4" />
        </a>
        <p>MochiCatDev and David Peréz</p>
      </footer>
    </div>
  );
}

export default App;
