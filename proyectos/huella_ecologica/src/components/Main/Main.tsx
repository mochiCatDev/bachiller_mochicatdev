import comiendoGif from "../../assets/comiendo.gif";
import {
  consumptionPollutionItems,
  dailyImpacts,
  footprintSolutions,
} from "../../data/content";
import CardList from "../CardList/CardList";
import DiaryTable from "../DiaryTable/DiaryTable";
import "./Main.css";

function Main() {
  return (
    <main>
      <img
        src={comiendoGif}
        alt="Animación de consumo"
        className="comiendo-gif"
      />

      <section id="definicion" className="seccion-bloque">
        <h2 className="section-subtitle">
          ¿Qué es realmente la huella ecológica?
        </h2>
        <p>
          Piensa en la <u>huella ecológica</u> como un presupuesto de la
          naturaleza. Es el indicador que mide cuánta "tierra y agua" necesitamos
          para sostener nuestro ritmo de vida actual: desde la ropa que vestimos
          hasta la energía que usamos. Básicamente, nos revela una verdad
          importante:{" "}
          <strong>
            ¿cuántos planetas necesitaríamos si todos viviéramos como tú?
          </strong>
        </p>
      </section>

      <section id="rutina-impactos" className="seccion-bloque">
        <h2 className="section-subtitle">¿Qué cosas de tu rutina pesan más?</h2>
        <p>
          A veces no lo notamos, pero nuestras pequeñas decisiones diarias tienen
          un costo invisible para el medio ambiente:
        </p>
        <ul>
          {dailyImpacts.map((item) => (
            <CardList
              key={item.titulo}
              titulo={item.titulo}
              informacion={item.informacion}
            />
          ))}
        </ul>
      </section>

      <section id="pasos" className="seccion-bloque">
        <h2 className="section-subtitle">5 Pasos para aliviar tu huella</h2>
        <ol>
          {footprintSolutions.map((item) => (
            <CardList
              key={item.titulo}
              titulo={item.titulo}
              informacion={item.informacion}
            />
          ))}
        </ol>
      </section>

      <section id="consumo-contaminacion" className="seccion-bloque">
        <h2 className="section-subtitle">
          Consumo y Contaminación: Un círculo vicioso
        </h2>
        <p>
          La huella es la medida de lo que tomamos, y la contaminación es la
          basura que dejamos al hacerlo.
        </p>
        <ul>
          {consumptionPollutionItems.map((item) => (
            <CardList
              key={item.titulo}
              titulo={item.titulo}
              informacion={item.informacion}
            />
          ))}
        </ul>
        <p>
          Cuando consumimos más rápido de lo que la Tierra se recupera, estamos
          pidiendo un préstamo ambiental que no podemos pagar.
        </p>
      </section>

      <section id="reflexion" className="seccion-bloque">
        <h2 className="section-subtitle">
          ¿Es mi estilo de vida sostenible hoy?
        </h2>
        <p>
          Siendo honesto, todavía tengo mucho por mejorar. Aunque intento ser
          consciente, dependo demasiado de alimentos procesados y empaques que
          generan plástico innecesario. A veces, por falta de planificación, mis
          decisiones diarias aumentan mi huella de carbono debido al transporte y
          refrigeración de lo que consumo. Reconocer esto no es para desanimarme,
          sino para entender que necesito cambiar mi ritmo para que el planeta
          pueda respirar conmigo.
        </p>
      </section>

      <section id="diario-ambiental" className="seccion-bloque">
        <h2 className="section-subtitle">Mi diario ambiental</h2>
        <DiaryTable />
      </section>
    </main>
  );
}

export default Main;
