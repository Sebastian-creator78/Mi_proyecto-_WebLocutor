// =========================================================
// 1. TITULARES DEL TELEPRÓNTER (BANNER DE ALERTA)
// =========================================================
const alertasTeleprompter = [
    {
        categoria: "POLÍTICA",
        texto: "La gestión migratoria enfrenta al Gobierno de Sánchez con las exigencias de mayor control de PP y Vox"
    },
    {
        categoria: "MUNDO",
        texto: "El papa León XIV confía en que su visita a Argentina ayude a superar la división y el odio"
    },
    {
        categoria: "TRUMP",
        texto: "El gobierno del presidente estadounidense fija restricciones a la exportación de chips de IA ante su inminente viaje a medio oriente."
    },
    {
        categoria: "INMOBILIARIA",
        texto: "El ladrillo pierde atractivo para los grandes fondos y los analistas no descartan bajadas de precio."
    }
];

// =========================================================
// 2. TARJETAS DE NOTICIAS PRINCIPALES (Con enlace a página propia)
// =========================================================
const listaNoticias = [
    {
        etiqueta: "Economía / Sociedad",
        fecha: "18 de Noviembre, 2026",
        titulo: "La crisis de la vivienda en España se prolongará al menos hasta 2028 por el déficit estructural",
        imagen: "Imagenes/CRISIS VIVIENDA ESPAÑA.jpg",
        alt: "Crisis de la vivienda en España",
        resumen: "El mercado inmobiliario en España no vislumbra una estabilización a corto plazo y los precios continuarán al alza durante los próximos dos años...",
        // Cuerpo completo de la noticia guardado aquí mismo
        cuerpo: `
            <p>El mercado inmobiliario en España no vislumbra una estabilización a corto plazo y los analistas advierten de que los precios continuarán al alza durante los próximos dos años.</p>
            <p>Los informes del sector señalan un déficit estructural de más de 150.000 viviendas nuevas anuales. Esta escasez de oferta está frenada principalmente por la falta de suelo finalista, la pesadez burocrática en la concesión de licencias y la escasez de mano de obra cualificada en el sector de la construcción.</p>
            <p>Actualmente, los indicadores económicos reflejan que acceder a una vivienda en propiedad exige una media de 8,4 años de salario bruto íntegro, lo que se traduce en un esfuerzo financiero del 38% de la renta familiar.</p>
        `,
        enlace: "articulo.html?id=0"
    },
    {
        etiqueta: "Ciencia / Salud",
        fecha: "18 de Noviembre, 2026",
        titulo: "Un avance con sello español: prueban una vacuna experimental de ARN mensajero para frenar múltiples alergias",
        imagen: "Imagenes/ENSAYO VACUNA ALERGIAS.jpg",
        alt: "Vacuna experimental contra las alergias",
        resumen: "La lucha contra las alergias alimentarias y ambientales da un paso prometedor gracias a la tecnología de ARN mensajero...",
        // Cuerpo completo de la noticia guardado aquí mismo
        cuerpo: `
            <p>La lucha global contra las alergias alimentarias y ambientales da un paso científico sumamente prometedor gracias a la aplicación de la tecnología de ARN mensajero.</p>
            <p>Un equipo de investigadores liderado por la Universidad Técnica de Dinamarca, que ha contado con la participación clave de cuatro centros de investigación biomédica en España, ha logrado desarrollar una formulación farmacéutica experimental innovadora.</p>
            <p>El tratamiento ha demostrado ser capaz de inducir al sistema inmunitario a generar anticuerpos específicos que bloquean simultáneamente múltiples alérgenos.</p>
        `,
        enlace: "articulo.html?id=1"
    }
];
// =========================================================
// MOTOR AUTOMÁTICO 
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
    // 1. Cargar Teleprónter (con duplicado para desplazamiento continuo sin cortes)
    const contenedorAlerta = document.getElementById("teleprompter-dinamico");
    if (contenedorAlerta && alertasTeleprompter.length > 0) {
        const itemsHtml = alertasTeleprompter
            .map(alerta => `<span class="teleprompter-categoria">[${alerta.categoria}]</span> ${alerta.texto}`)
            .join('<span class="teleprompter-separador">///</span>');

        contenedorAlerta.innerHTML = `
            <span class="teleprompter-grupo">${itemsHtml}<span class="teleprompter-separador">///</span></span>
            <span class="teleprompter-grupo" aria-hidden="true">${itemsHtml}<span class="teleprompter-separador">///</span></span>
        `;
    }

    // 2. Cargar Tarjetas de Noticias con enlaces a páginas independientes
    const contenedorNoticias = document.getElementById("noticias-dinamicas");
    if (contenedorNoticias && listaNoticias.length > 0) {
        contenedorNoticias.innerHTML = listaNoticias.map(noticia => `
            <article class="noticia-tarjeta-vendedora">
                <div class="noticia-foto-contenedor">
                    <img src="${noticia.imagen}" alt="${noticia.alt}" class="noticia-foto">
                </div>
                <div class="noticia-datos">
                    <span class="noticia-etiqueta">${noticia.etiqueta}</span>
                    <span class="date">${noticia.fecha}</span>
                    <h3>${noticia.titulo}</h3>
                    <p>${noticia.resumen}</p>
                    <a href="${noticia.enlace}" class="btn-leer-mas">Leer noticia completa →</a>
                </div>
            </article>
        `).join('');
    }
});