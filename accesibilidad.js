// =========================================================
// DICCIONARIO DE TRADUCCIONES AMPLIADO (ES, CA, EN)
// =========================================================
const traducciones = {
    es: {
        // Menú superior
        subtitulo: "Comunicación & Producciones Audiovisuales",
        nav_inicio: "Inicio",
        nav_trabajos: "Trabajos ▼",
        nav_demos: "🎙️ Demos de Voz",
        nav_producciones: "📺 Producciones",
        nav_clientes: "🌍 Clientes",
        nav_servicios: "Servicios ▼",
        nav_locucion: "🎧 Locución Comercial",
        nav_doblaje: "🎭 Doblaje & Elenco",
        nav_estudio: "🖥️ Estudio Remoto",
        nav_noticias: "Noticias",
        nav_contacto: "Contacto",

        // Textos comunes de secciones y páginas
        titulo_noticias: "Últimas Noticias y Artículos",
        subtitulo_noticias: "Actualidad sobre locución, medios y tecnología audiovisual.",
        btn_leer_mas: "Leer artículo completo",
        contacto_titulo: "Hablemos de tu Proyecto",
        contacto_enviar: "Enviar Mensaje"
    },
    ca: {
        // Menú superior
        subtitulo: "Comunicació i Produccions Audiovisuals",
        nav_inicio: "Inici",
        nav_trabajos: "Treballs ▼",
        nav_demos: "🎙️ Demos de Veu",
        nav_producciones: "📺 Produccions",
        nav_clientes: "🌍 Clients",
        nav_servicios: "Serveis ▼",
        nav_locucion: "🎧 Locució Comercial",
        nav_doblaje: "🎭 Doblatge i Elenc",
        nav_estudio: "🖥️ Estudi Remot",
        nav_noticias: "Notícies",
        nav_contacto: "Contacte",

        // Textos comunes de secciones y páginas
        titulo_noticias: "Últimes Notícies i Articles",
        subtitulo_noticias: "Actualitat sobre locució, mitjans i tecnologia audiovisual.",
        btn_leer_mas: "Llegir article sencer",
        contacto_titulo: "Parlum del teu Projecte",
        contacto_enviar: "Enviar Missatge"
    },
    en: {
        // Menú superior
        subtitulo: "Communication & Audiovisual Productions",
        nav_inicio: "Home",
        nav_trabajos: "Work ▼",
        nav_demos: "🎙️ Voice Demos",
        nav_producciones: "📺 Productions",
        nav_clientes: "🌍 Clients",
        nav_servicios: "Services ▼",
        nav_locucion: "🎧 Commercial Voiceover",
        nav_doblaje: "🎭 Dubbing & Cast",
        nav_estudio: "🖥️ Remote Studio",
        nav_noticias: "News",
        nav_contacto: "Contact",

        // Textos comunes de secciones y páginas
        titulo_noticias: "Latest News & Articles",
        subtitulo_noticias: "News on voiceover, media, and audiovisual technology.",
        btn_leer_mas: "Read full article",
        contacto_titulo: "Let's Talk About Your Project",
        contacto_enviar: "Send Message"
    }
};

document.addEventListener("DOMContentLoaded", () => {
    const btnTema = document.getElementById("btn-tema");
    const btnVoz = document.getElementById("btn-voz");
    const selectorIdioma = document.getElementById("selector-idioma");

    // ---------------------------------------------------------
    // 1. GESTIÓN DE MODO CLARO / OSCURO + LOGOTIPO
    // ---------------------------------------------------------
    function actualizarLogoTema() {
        const logoImg =
            document.getElementById("logo-sls-img") ||
            document.querySelector(".logo-imagen-sls");
        if (!logoImg) return;

        const esClaro = document.body.classList.contains("modo-claro");
        logoImg.src = esClaro
            ? "Imagenes/logotipoblanco.png"
            : "Imagenes/Logotipo.png";
    }

    const temaGuardado = localStorage.getItem("temaWeb");
    if (temaGuardado === "claro") {
        document.body.classList.add("modo-claro");
        if (btnTema) btnTema.textContent = "🌙";
    }
    actualizarLogoTema();

    if (btnTema) {
        btnTema.addEventListener("click", () => {
            document.body.classList.toggle("modo-claro");
            const esClaro = document.body.classList.contains("modo-claro");
            btnTema.textContent = esClaro ? "🌙" : "☀️";
            localStorage.setItem("temaWeb", esClaro ? "claro" : "oscuro");
            actualizarLogoTema();
        });
    }

    // ---------------------------------------------------------
    // 2. GESTIÓN DE IDIOMA (ES / CA / EN)
    // ---------------------------------------------------------
    function aplicarIdioma(idioma) {
        const textos = traducciones[idioma] || traducciones.es;

        // Busca todos los elementos con el atributo data-i18n y los traduce
        document.querySelectorAll("[data-i18n]").forEach(elemento => {
            const clave = elemento.getAttribute("data-i18n");
            if (textos[clave]) {
                elemento.textContent = textos[clave];
            }
        });

        document.documentElement.lang = idioma;
        localStorage.setItem("idiomaWeb", idioma);
    }

    const idiomaGuardado = localStorage.getItem("idiomaWeb") || "es";
    if (selectorIdioma) {
        selectorIdioma.value = idiomaGuardado;
        aplicarIdioma(idiomaGuardado);

        selectorIdioma.addEventListener("change", (e) => {
            window.speechSynthesis.cancel(); // Detiene la voz si cambia el idioma
            if (btnVoz) btnVoz.classList.remove("leyendo");
            aplicarIdioma(e.target.value);
        });
    }

    // ---------------------------------------------------------
    // 3. LECTURA DE VOZ PARA ACCESIBILIDAD (WEB SPEECH API)
    // ---------------------------------------------------------
    let leyendo = false;

    if (btnVoz && "speechSynthesis" in window) {
        btnVoz.addEventListener("click", () => {
            if (leyendo) {
                window.speechSynthesis.cancel();
                leyendo = false;
                btnVoz.classList.remove("leyendo");
                btnVoz.textContent = "🔊";
                return;
            }

            const areaLectura = document.querySelector("main") || document.querySelector(".seccion-noticias-fondo") || document.body;
            const textoALeer = areaLectura.innerText;

            const locucion = new SpeechSynthesisUtterance(textoALeer);
            const idiomaActual = selectorIdioma ? selectorIdioma.value : "es";

            if (idiomaActual === "ca") locucion.lang = "ca-ES";
            else if (idiomaActual === "en") locucion.lang = "en-US";
            else locucion.lang = "es-ES";

            locucion.rate = 1.0;

            locucion.onstart = () => {
                leyendo = true;
                btnVoz.classList.add("leyendo");
                btnVoz.textContent = "⏹️";
            };

            locucion.onend = () => {
                leyendo = false;
                btnVoz.classList.remove("leyendo");
                btnVoz.textContent = "🔊";
            };

            window.speechSynthesis.speak(locucion);
        });

        window.addEventListener("beforeunload", () => {
            window.speechSynthesis.cancel();
        });
    }
});