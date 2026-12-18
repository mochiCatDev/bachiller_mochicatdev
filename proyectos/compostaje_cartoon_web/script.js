const tarjetas = document.querySelectorAll(".card");

tarjetas.forEach((tarjeta) => {
  tarjeta.addEventListener("click", () => {
    if (!tarjeta.classList.contains("activa")) {
      tarjeta.classList.add("activa");
      document.body.style.overflow = "hidden";
    }
  });
});

const botonesCerrar = document.querySelectorAll(".btn-cerrar");

botonesCerrar.forEach((boton) => {
  boton.addEventListener("click", (e) => {
    e.stopPropagation();
    const tarjeta = boton.closest(".card");
    tarjeta.classList.remove("activa");
    document.body.style.overflow = "auto";
  });
});
