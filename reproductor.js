document.addEventListener("DOMContentLoaded", () => {
  // 1. Inyectar la estructura HTML del reproductor flotante al final del body
  const barraHTML = `
    <div id="reproductor-flotante" class="reproductor-flotante-bar">
      <div class="rep-info-pista">
        <span class="rep-indicador-vivo"></span>
        <div>
          <span id="rep-titulo" class="rep-titulo-actual">Demo de Voz</span>
          <span class="rep-subtitulo-actual">Sebastián Sánchez • Estudio Remoto</span>
        </div>
      </div>

      <div class="rep-controles-centrales">
        <button id="rep-play-pause" class="rep-btn-control" title="Reproducir / Pausar" type="button">▶</button>
        <input type="range" id="rep-progreso" class="rep-barra-progreso" value="0" min="0" max="100" step="0.1" aria-label="Progreso del audio" />
        <span id="rep-tiempo" class="rep-tiempo">0:00 / 0:00</span>
      </div>

      <button id="rep-cerrar" class="rep-btn-cerrar" title="Cerrar reproductor" type="button">✕</button>
      <audio id="audio-global-persistente" preload="metadata"></audio>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", barraHTML);

  const barra = document.getElementById("reproductor-flotante");
  const audioGlobal = document.getElementById("audio-global-persistente");
  const btnPlayPause = document.getElementById("rep-play-pause");
  const barraProgreso = document.getElementById("rep-progreso");
  const textoTiempo = document.getElementById("rep-tiempo");
  const textoTitulo = document.getElementById("rep-titulo");
  const btnCerrar = document.getElementById("rep-cerrar");

  // Botón de la portada (Home.html) sin barra visible debajo
  const btnDemoHero = document.getElementById("btn-demo-estudio");
  const estadoDemoHero = document.getElementById("estado-demo-estudio");

  function formatearTiempo(segundos) {
    if (!Number.isFinite(segundos) || segundos < 0) return "0:00";
    const min = Math.floor(segundos / 60);
    const seg = Math.floor(segundos % 60);
    return `${min}:${seg < 10 ? "0" : ""}${seg}`;
  }

  function sincronizarEstadoHero(esAudioDelHero, reproduciendo, textoForzado = "") {
    if (!btnDemoHero) return;

    const activoYReproduciendo = Boolean(esAudioDelHero && reproduciendo);
    btnDemoHero.setAttribute("aria-pressed", String(activoYReproduciendo));
    btnDemoHero.classList.toggle("reproduciendo", activoYReproduciendo);

    if (estadoDemoHero) {
      if (textoForzado) {
        estadoDemoHero.textContent = textoForzado;
      } else {
        estadoDemoHero.textContent = activoYReproduciendo
          ? "⏸ PAUSAR DEMO"
          : "▶ ESCUCHAR DEMO";
      }
    }
  }

  function esPistaActualDelHero() {
    if (!btnDemoHero) return false;
    const srcHero = (btnDemoHero.getAttribute("data-audio") || "").trim();
    const srcActual = (audioGlobal.dataset.rawSrc || audioGlobal.getAttribute("src") || "").trim();
    return Boolean(srcHero && srcActual && srcActual === srcHero);
  }

  function guardarEstado() {
    const srcGuardado = (audioGlobal.dataset.rawSrc || audioGlobal.getAttribute("src") || "").trim();
    if (!srcGuardado) return;

    const estado = {
      src: srcGuardado,
      titulo: textoTitulo.textContent,
      tiempo: audioGlobal.currentTime || 0,
      reproduciendo: !audioGlobal.paused,
      desdeHero: esPistaActualDelHero()
    };
    sessionStorage.setItem("sls_audio_estado", JSON.stringify(estado));
  }

  function aplicarTiempoSeguro(segundos) {
    if (!Number.isFinite(segundos) || segundos < 0) return;

    const asignar = () => {
      try {
        if (Number.isFinite(audioGlobal.duration) && segundos < audioGlobal.duration) {
          audioGlobal.currentTime = segundos;
        } else if (segundos === 0 && audioGlobal.readyState >= 1) {
          audioGlobal.currentTime = 0;
        }
      } catch {
        // Evita errores si el navegador aún no cargó rangos seekables
      }
    };

    if (audioGlobal.readyState >= 1) {
      asignar();
    } else {
      audioGlobal.addEventListener("loadedmetadata", asignar, { once: true });
    }
  }

  async function cargarPista(src, titulo, tiempoInicial = 0, autoPlay = true, mostrarBarra = true, desdeHero = false) {
    const rutaLimpia = (src || "").trim();
    if (!rutaLimpia) return;

    textoTitulo.textContent = titulo || "Demo de Voz";

    if (mostrarBarra) {
      barra.classList.add("activo");
      document.body.classList.add("con-reproductor");
    } else {
      barra.classList.remove("activo");
      document.body.classList.remove("con-reproductor");
    }

    const srcAnterior = (audioGlobal.dataset.rawSrc || "").trim();
    const cambioDePista = srcAnterior !== rutaLimpia;

    if (cambioDePista) {
      audioGlobal.dataset.rawSrc = rutaLimpia;
      audioGlobal.setAttribute("src", encodeURI(rutaLimpia));
      audioGlobal.load();
    }

    if (tiempoInicial > 0) {
      aplicarTiempoSeguro(tiempoInicial);
    } else if (cambioDePista && audioGlobal.readyState >= 1) {
      audioGlobal.currentTime = 0;
    }

    if (!autoPlay) {
      btnPlayPause.textContent = "▶";
      sincronizarEstadoHero(desdeHero, false);
      return;
    }

    try {
      await audioGlobal.play();
      btnPlayPause.textContent = "⏸";
      sincronizarEstadoHero(desdeHero, true);
      guardarEstado();
    } catch (err) {
      console.warn("No se pudo reproducir el audio:", rutaLimpia, err);
      btnPlayPause.textContent = "▶";
      if (desdeHero) {
        sincronizarEstadoHero(false, false, "⚠ REVISAR RUTA/MP3");
      } else {
        sincronizarEstadoHero(false, false);
      }
    }
  }

  // Manejo de errores de carga o decodificación del audio
  audioGlobal.addEventListener("error", () => {
    const code = audioGlobal.error ? audioGlobal.error.code : "desconocido";
    const rutaActual = audioGlobal.dataset.rawSrc || audioGlobal.getAttribute("src") || "";
    console.error("Error de audio. Código:", code, "Ruta:", rutaActual);
    btnPlayPause.textContent = "▶";
    if (esPistaActualDelHero()) {
      sincronizarEstadoHero(false, false, "⚠ ERROR AUDIO");
    }
  });

  // 2. Restaurar audio si venía sonando de otra página
  const estadoGuardado = sessionStorage.getItem("sls_audio_estado");
  if (estadoGuardado) {
    try {
      const datos = JSON.parse(estadoGuardado);
      if (datos && datos.src) {
        cargarPista(
          datos.src,
          datos.titulo,
          datos.tiempo || 0,
          Boolean(datos.reproduciendo),
          !datos.desdeHero,
          Boolean(datos.desdeHero)
        );
      }
    } catch {
      sessionStorage.removeItem("sls_audio_estado");
    }
  }

  // 3. Botón "ESCUCHAR DEMO" del hero en Home.html (sin barra debajo)
  if (btnDemoHero) {
    btnDemoHero.addEventListener("click", async (e) => {
      e.preventDefault();
      const srcHero = (btnDemoHero.getAttribute("data-audio") || "Videos/Bapro 1.mp3").trim();
      const srcActual = (audioGlobal.dataset.rawSrc || "").trim();
      const mismaPista = srcActual === srcHero;

      if (mismaPista && !audioGlobal.paused) {
        audioGlobal.pause();
        btnPlayPause.textContent = "▶";
        sincronizarEstadoHero(true, false);
        guardarEstado();
      } else if (mismaPista && audioGlobal.paused) {
        try {
          await audioGlobal.play();
          btnPlayPause.textContent = "⏸";
          sincronizarEstadoHero(true, true);
          guardarEstado();
        } catch (err) {
          console.error("Error al reanudar demo:", srcHero, err);
          sincronizarEstadoHero(false, false, "⚠ REVISAR RUTA/MP3");
        }
      } else {
        await cargarPista(srcHero, "Demo de Estudio — Bapro 1", 0, true, false, true);
      }
    });
  }

  // 4. Interceptar los reproductores <audio> de las tarjetas en Demos.html
  const audiosPagina = document.querySelectorAll(".card audio");
  audiosPagina.forEach((audioTarjeta) => {
    audioTarjeta.addEventListener("play", (e) => {
      e.preventDefault();
      audioTarjeta.pause();

      const src = (audioTarjeta.getAttribute("src") || "").trim();
      const tarjeta = audioTarjeta.closest(".card");
      const titulo = tarjeta && tarjeta.querySelector("h3")
        ? tarjeta.querySelector("h3").textContent.trim()
        : "Demo de Locución";

      cargarPista(src, titulo, 0, true, true, false);
    });
  });

  // 5. Controles de la barra flotante
  btnPlayPause.addEventListener("click", async () => {
    if (!audioGlobal.getAttribute("src")) return;

    if (audioGlobal.paused) {
      try {
        await audioGlobal.play();
        btnPlayPause.textContent = "⏸";
        sincronizarEstadoHero(esPistaActualDelHero(), true);
        guardarEstado();
      } catch (err) {
        console.warn("Error en play/pause de barra:", err);
      }
    } else {
      audioGlobal.pause();
      btnPlayPause.textContent = "▶";
      sincronizarEstadoHero(esPistaActualDelHero(), false);
      guardarEstado();
    }
  });

  audioGlobal.addEventListener("timeupdate", () => {
    if (Number.isFinite(audioGlobal.duration) && audioGlobal.duration > 0) {
      const porcentaje = (audioGlobal.currentTime / audioGlobal.duration) * 100;
      barraProgreso.value = porcentaje;
      textoTiempo.textContent = `${formatearTiempo(audioGlobal.currentTime)} / ${formatearTiempo(audioGlobal.duration)}`;
      guardarEstado();
    }
  });

  barraProgreso.addEventListener("input", () => {
    if (Number.isFinite(audioGlobal.duration) && audioGlobal.duration > 0) {
      audioGlobal.currentTime = (barraProgreso.value / 100) * audioGlobal.duration;
      guardarEstado();
    }
  });

  audioGlobal.addEventListener("ended", () => {
    if (audioGlobal.readyState >= 1) {
      audioGlobal.currentTime = 0;
    }
    btnPlayPause.textContent = "▶";
    barraProgreso.value = 0;
    sincronizarEstadoHero(esPistaActualDelHero(), false);
    sessionStorage.removeItem("sls_audio_estado");
  });

  btnCerrar.addEventListener("click", () => {
    audioGlobal.pause();
    if (audioGlobal.readyState >= 1) {
      audioGlobal.currentTime = 0;
    }
    barra.classList.remove("activo");
    document.body.classList.remove("con-reproductor");
    sincronizarEstadoHero(false, false);
    sessionStorage.removeItem("sls_audio_estado");
  });

  // 6. Relojes del Puente en Vivo (calculados desde UTC para evitar desfasajes)
  function dosDigitos(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function actualizarPuenteEnVivo() {
    const ahora = new Date();
    const elBcn = document.getElementById("hora-bcn");
    const elBsas = document.getElementById("hora-bsas");

    const hBcn = ahora.getHours();
    const mBcn = ahora.getMinutes();
    const sBcn = ahora.getSeconds();
    const hBsas = (hBcn - 4 + 24) % 24;

    if (elBcn) {
      elBcn.textContent =
        dosDigitos(hBcn) + "." + dosDigitos(mBcn) + "." + dosDigitos(sBcn);
    }

    if (elBsas) {
      elBsas.textContent =
        dosDigitos(hBsas) + "." + dosDigitos(mBcn) + "." + dosDigitos(sBcn);
    }
  }

  actualizarPuenteEnVivo();
  setInterval(actualizarPuenteEnVivo, 1000);
});