function BloquePregunta({
  pregunta,
  respuesta,
  className = "",
}: {
  pregunta: string;
  respuesta: string;
  className?: string;
}) {
  return (
    <article className={`bloque-pregunta ${className}`.trim()}>
      <h2 className="bloque-pregunta__pregunta">{pregunta}</h2>
      <div
        className="bloque-pregunta__respuesta"
        dangerouslySetInnerHTML={{ __html: respuesta }}
      ></div>
    </article>
  );
}

export default BloquePregunta;
