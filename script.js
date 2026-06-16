/**
 * SEMINARIO: "Tus Datos Importan"
 * Script educativo para la demostración de recolección de metadatos en navegadores web.
 */

// Objeto global donde guardaremos temporalmente los datos recolectados de forma transparente
const DatosUsuario = {
    personales: {},
    habitos: {},
    tecnicos: {}
};

// Esperar a que el DOM se cargue completamente
document.addEventListener("DOMContentLoaded", () => {
    // Captura automática e inmediata de metadatos del navegador
    recolectarDatosTecnicos();
    
    // Consultar API pública para obtener IP y geolocalización aproximada de red
    obtenerIpYGeolocalizacionPorRed();

    // Manejador del envío del formulario inicial
    const form = document.getElementById("quiz-form");
    form.addEventListener("submit", (e) => {
        e.preventDefault(); // Evitar recarga de página obligatoria por los formularios estándar
        procesarFormularioYEncuesta();
    });

    // Manejador para el botón de impacto ("¿Qué sabe este sitio web sobre mí?")
    const btnRevelar = document.getElementById("btn-revelar");
    btnRevelar.addEventListener("click", () => {
        // Al interactuar aquí, solicitaremos explícitamente la geolocalización de alta precisión del GPS
        solicitarGeolocalizacionSatelital();
        
        // Transición visual hacia la pantalla de impacto
        document.getElementById("sec-resultado").classList.add("hidden");
        document.getElementById("sec-impacto").classList.remove("hidden");
    });
});

/**
 * 1. RECOLECCIÓN AUTOMÁTICA DE DATOS MEDIANTE JAVASCRIPT ESTÁNDAR
 */
function recolectarDatosTecnicos() {
    const nav = navigator;
    const win = window;
    const scr = window.screen;

    // Procesamiento básico del User Agent para categorizar Sistema Operativo y Navegador
    const ua = nav.userAgent;
    let so = "Desconocido";
    let navegador = "Desconocido";

    if (ua.includes("Windows")) so = "Windows";
    else if (ua.includes("Macintosh")) so = "macOS";
    else if (ua.includes("Linux")) so = "Linux";
    else if (ua.includes("Android")) so = "Android";
    else if (ua.includes("iPhone") || ua.includes("iPad")) so = "iOS";

    if (ua.includes("Firefox")) navegador = "Mozilla Firefox";
    else if (ua.includes("Edg")) navegador = "Microsoft Edge";
    else if (ua.includes("Chrome")) navegador = "Google Chrome";
    else if (ua.includes("Safari") && !ua.includes("Chrome")) navegador = "Apple Safari";

    // Clasificación de Tipo de Dispositivo
    const esMovil = /Mobi|Android|iPhone|iPad/i.test(ua);
    const tipoDispositivo = esMovil ? "Móvil / Tablet" : "Escritorio (PC/Laptop)";

    // Llenar nuestro JSON de metadatos técnicos legítimos
    DatosUsuario.tecnicos = {
        sistemaOperativo: so,
        navegador: navegador,
        idioma: nav.language || nav.userLanguage,
        zonaHoraria: Intl.DateTimeFormat().resolvedOptions().timeZone,
        resolucion: `${scr.width}x${scr.height}`,
        ventana: `${win.innerWidth}x${win.innerHeight}`,
        profundidadColor: `${scr.colorDepth} bits`,
        nucleosCpu: nav.hardwareConcurrency || "No disponible / Oculto",
        ramEstimada: nav.deviceMemory ? `${nav.deviceMemory} GB` : "No disponible / Oculto",
        tipoDispositivo: tipoDispositivo,
        soporteTactil: ('ontouchstart' in win || nav.maxTouchPoints > 0) ? "Sí" : "No",
        userAgent: ua,
        fechaHoraLocal: new Date().toLocaleString(),
        urlVisitada: win.location.href,
        referer: document.referrer || "Acceso Directo / Sin procedencia"
    };

    // Renderizar estos datos inmediatamente en la interfaz (oculta en este punto)
    inyectarDatosTecnicosEnDOM();
}

/**
 * 2. CONSULTA A API PÚBLICA (ipapi.co) PARA OBTENER DATOS DE RED E IP
 */
function obtenerIpYGeolocalizacionPorRed() {
    // Usamos ipapi.co (API gratuita que no requiere API Key para volúmenes educativos bajos)
    fetch('https://ipapi.co/json/')
        .then(response => {
            if (!response.ok) throw new Error("Error al consultar API de Red");
            return response.json();
        })
        .then(data => {
            // Asignamos las variables devueltas por el servidor remoto de la API
            document.getElementById("data-ip").innerText = data.ip || "No detectada";
            document.getElementById("data-pais").innerText = data.country_name || "No detectado";
            document.getElementById("data-region").innerText = data.region || "No detectada";
            document.getElementById("data-ciudad").innerText = data.city || "No detectada";
            document.getElementById("data-isp").innerText = data.org || "No detectado";
        })
        .catch(err => {
            console.error("Fallo la petición de IP remota: ", err);
            // Manejo elegante del error para no romper la experiencia si el usuario no tiene internet o hay adblockers
            const camposRed = ["data-ip", "data-pais", "data-region", "data-ciudad", "data-isp"];
            camposRed.forEach(id => {
                document.getElementById(id).innerText = "Bloqueado por Extensión o Sin Conexión";
            });
        });
}

/**
 * Mapea las variables locales del JSON técnico directo al documento HTML
 */
function inyectarDatosTecnicosEnDOM() {
    const t = DatosUsuario.tecnicos;
    document.getElementById("data-so").innerText = t.sistemaOperativo;
    document.getElementById("data-navegador").innerText = t.navegador;
    document.getElementById("data-idioma").innerText = t.idioma;
    document.getElementById("data-timezone").innerText = t.zonaHoraria;
    document.getElementById("data-hora").innerText = t.fechaHoraLocal;
    document.getElementById("data-tipo-disp").innerText = t.tipoDispositivo;
    document.getElementById("data-resolucion").innerText = t.resolucion;
    document.getElementById("data-ventana").innerText = t.ventana;
    document.getElementById("data-color").innerText = t.profundidadColor;
    document.getElementById("data-cpu").innerText = t.nucleosCpu;
    document.getElementById("data-ram").innerText = t.ramEstimada;
    document.getElementById("data-tactil").innerText = t.soporteTactil;
    document.getElementById("data-url").innerText = t.urlVisitada;
    document.getElementById("data-referer").innerText = t.referer;
    document.getElementById("data-ua").innerText = t.userAgent;
}

/**
 * 3. PROCESAMIENTO DEL CUESTIONARIO Y CÁLCULO DEL SCORE DE RIESGO
 */
function procesarFormularioYEncuesta() {
    // Almacenamos los datos ingresados por el usuario
    DatosUsuario.personales = {
        nombre: document.getElementById("nombre").value,
        email: document.getElementById("email").value,
        telefono: document.getElementById("telefono").value,
        consentimientoPublicitario: document.getElementById("consentimiento").checked
    };

    // Evaluamos los hábitos (8 casillas en total)
    const checksHabitos = document.querySelectorAll(".habit-check");
    let habitosSaludablesContados = 0;

    checksHabitos.forEach(check => {
        if (check.checked) {
            habitosSaludablesContados++;
        }
    });

    // CÁLCULO DE SCORE DE SEGURIDAD (0 a 100)
    // Cada hábito seguro suma 12.5 puntos (8 * 12.5 = 100 puntos máximos de seguridad)
    const scoreSeguridad = habitosSaludablesContados * 12.5;
    
    // Para mostrar nivel de *Riesgo*, invertimos el puntaje (A más seguridad, menor riesgo)
    const scoreRiesgo = 100 - scoreSeguridad;

    // Clasificación y estilizado dinámico según el riesgo resultante
    const badge = document.getElementById("score-badge");
    const levelElement = document.getElementById("risk-level");
    const descElement = document.getElementById("risk-description");

    // Reiniciamos clases visuales previas por seguridad
    badge.className = "badge";

    if (scoreRiesgo === 0) {
        badge.classList.add("r-bajo");
        levelElement.innerText = "RIESGO BAJO";
        descElement.innerText = `¡Excelente, ${DatosUsuario.personales.nombre}! Tus hábitos digitales demuestran un alto nivel de concientización preventiva. Pasemos a ver qué detectó el sistema automáticamente.`;
    } else if (scoreRiesgo <= 30) {
        badge.classList.add("r-medio");
        levelElement.innerText = "RIESGO MEDIO";
        descElement.innerText = `Buen trabajo, ${DatosUsuario.personales.nombre}, pero posees brechas de seguridad que un atacante podría explotar. Prestá atención al siguiente paso.`;
    } else if (scoreRiesgo <= 70) {
        badge.classList.add("r-alto");
        levelElement.innerText = "RIESGO ALTO";
        descElement.innerText = `⚠️ Cuidado, ${DatosUsuario.personales.nombre}. Tus activos digitales se encuentran vulnerables debido a prácticas laxas en tu navegación diaria.`;
    } else {
        badge.classList.add("r-critico");
        levelElement.innerText = "RIESGO CRÍTICO";
        descElement.innerText = `🚨 Alerta Máxima, ${DatosUsuario.personales.nombre}. Tus hábitos representan un peligro directo para tu identidad y tus finanzas digitales. Estás expuesto.`;
    }

    // Inyectar el puntaje formateado en pantalla
    badge.innerText = `${scoreSeguridad} / 100`;

    // Transición de interfaz: Ocultar pantalla de entrada, mostrar pantalla de puntaje
    document.getElementById("sec-formulario").classList.add("hidden");
    document.getElementById("sec-resultado").classList.remove("hidden");
    
    // Subir el scroll automáticamente al inicio para mejor visualización de resultados
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * 4. API DE GEOLOCALIZACIÓN DEL NAVEGADOR (ALTA PRECISIÓN SATELITAL)
 */
function solicitarGeolocalizacionSatelital() {
    const status = document.getElementById("geo-status");
    const boxDatos = document.getElementById("geo-datos");

    // Validar si el navegador implementa la API nativa
    if (!navigator.geolocation) {
        status.innerText = "La geolocalización satelital no está soportada por tu navegador actual.";
        return;
    }

    // Opciones para exigir la máxima precisión (fuerza encendido del módulo GPS si existe)
    const opcionesGeo = {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 0
    };

    // Disparar la consulta nativa (esto levanta el cartel flotante nativo pidiendo permiso)
    navigator.geolocation.getCurrentPosition(
        (position) => {
            // Callback en caso de éxito (el usuario otorgó permisos)
            status.innerText = "✅ ¡Permiso Concedido! Datos de hardware GPS obtenidos en tiempo real:";
            
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            const accuracy = position.coords.accuracy;

            document.getElementById("geo-lat").innerText = lat.toFixed(6);
            document.getElementById("geo-lon").innerText = lon.toFixed(6);
            document.getElementById("geo-acc").innerText = Math.round(accuracy);

            // Generamos dinámicamente el enlace directo hacia Google Maps con coordenadas exactas
            const mapaLink = document.getElementById("geo-mapa");
            mapaLink.href = `https://www.google.com/maps?q=${lat},${lon}`;
            
            // Habilitar visualmente el recuadro interno de datos
            boxDatos.classList.remove("hidden");
        },
        (error) => {
            // Callback en caso de denegación de permisos o fallas de hardware
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    status.innerText = "❌ El usuario denegó el permiso de ubicación. (¡Una excelente práctica defensiva!). Sin embargo, nota cómo arriba igual sabemos tu ciudad aproximada mediante tu dirección IP.";
                    break;
                case error.POSITION_UNAVAILABLE:
                    status.innerText = "❌ La información de ubicación satelital no está disponible en este dispositivo.";
                    break;
                case error.TIMEOUT:
                    status.innerText = "❌ Excedió el tiempo límite de espera para obtener coordenadas precisas.";
                    break;
            }
        }, 
        opcionesGeo
    );
}