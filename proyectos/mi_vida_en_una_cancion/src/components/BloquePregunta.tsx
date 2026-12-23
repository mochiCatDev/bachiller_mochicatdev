function BloquePregunta({
  pregunta,
  respuesta,
}: {
  pregunta: string;
  respuesta: string;
}) {
  return (
    <div>
      <h2>{pregunta}</h2>
      <div dangerouslySetInnerHTML={{ __html: respuesta }}></div>
    </div>
  );
}

export default BloquePregunta;
