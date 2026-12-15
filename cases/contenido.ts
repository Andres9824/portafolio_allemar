export interface Caso {
  id: string;
  titulo: string;
  corto: string;
  lugar: string;
  fecha: string;
  lede: string;
  cifra: [string, string][];
  que: string[];
  como: string[];
  stack: string[];
  resumen: string;
  graficos: (r: any) => [string, Record<string, number>][];
  leyenda: [string, string][];
  privacidad?: string;
}

export const CASOS: Caso[] = [
  {
    id: 'yahuarcocha',
    titulo: 'Seis días de campo alrededor de la laguna',
    corto: 'Encuestas georreferenciadas de hogares y negocios para el Plan Especial de Yahuarcocha.',
    lugar: 'Yahuarcocha, Ibarra',
    fecha: 'Octubre 2026',
    lede:
      'Cada línea es el recorrido de un brigadista y cada punto una visita, en el orden y la hora en que ocurrió. ' +
      'Así se levantó la línea base socioeconómica de hogares y actividades turísticas de la ribera.',
    cifra: [['519', 'visitas georreferenciadas'], ['6', 'días de campo'], ['1.100', 'personas en hogares encuestados']],
    que: [
      'Diseñé y validé dos instrumentos, uno para hogares y otro para actividades económicas y turísticas, y coordiné su aplicación con brigadas de campo.',
      'Cada encuesta quedó con coordenadas GPS, hora de inicio y fin, y resultado de la visita (efectiva, rechazo o ausente). Eso permitió monitorear la cobertura en vivo y reconstruir el recorrido completo.',
      'Los resultados alimentaron el diagnóstico socioeconómico del Plan Especial y las mesas de socialización con la comunidad.',
    ],
    como: [
      'Formularios XLSForm en KoboToolbox con validaciones y protocolo de sustitución en campo (salto predial k = 3).',
      'Monitor en vivo propio (FastAPI + Leaflet) que validaba cada punto contra los barrios del área de estudio.',
      'Homologación de versiones del formulario con registro de cambios auditable, y análisis en Python.',
    ],
    stack: ['KoboToolbox', 'Python', 'GeoPandas', 'FastAPI', 'QGIS / ArcGIS', 'deck.gl'],
    resumen: 'yahuarcocha_resumen.json',
    leyenda: [['Efectiva (hogar)', '#ffd678'], ['Efectiva (negocio)', '#5ed6c8'], ['Rechazo', '#eb5757'], ['Ausente', '#969696'],
      ['Estela: recorrido de cada brigadista', '#f2b134']],
    graficos: (r) => [
      ['Ingreso mensual del hogar (hogares efectivos)', r.ingreso_hogar],
      ['Actividad principal de los negocios', r.actividades_negocios],
    ],
  },
  {
    id: 'poligono-carnico',
    titulo: 'El polígono cárnico, predio por predio',
    corto: 'Levantamiento georreferenciado del uso de suelo de 1.578 lotes en tres días.',
    lugar: 'Polígono Industrial Cárnico, Ibarra',
    fecha: 'Diciembre 2026',
    lede:
      'Los predios se pintan en el orden real en que el equipo los levantó, coloreados por su uso de suelo. ' +
      'En tres jornadas se cubrió la totalidad de lotes del catastro dentro del polígono.',
    cifra: [['1.578', 'lotes catastrales'], ['3', 'días de campo'], ['100 %', 'de cobertura']],
    que: [
      'Construí la aplicación de campo con la que cada encuestador abría el lote más cercano, registraba estado, uso de suelo y fotografías, y lo enviaba al instante.',
      'Un panel de administración mostraba el avance en vivo y alertaba cuando el GPS del encuestador quedaba lejos del predio registrado.',
      'El resultado fue una capa SIG completa del uso de suelo y el estado de los predios, lista para el Plan Especial del polígono.',
    ],
    como: [
      'App web instalable (PWA) que funciona sin señal y sincroniza al recuperar conexión.',
      'Servidor sin costo: Cloudflare Pages para la app y Google Apps Script con Hojas de Google y Drive como base de datos.',
      'Auditoría GPS: distancia de cada envío al polígono del predio y exportación automática a shapefile UTM 17S.',
    ],
    stack: ['JavaScript', 'PWA', 'Cloudflare Pages', 'Google Apps Script', 'Leaflet', 'Python'],
    resumen: 'poligono_carnico_resumen.json',
    leyenda: [['Residencial', '#f2b134'], ['Agropecuario', '#78c85a'], ['Mixto', '#eb7846'], ['Sin uso evidente', '#96968c'],
      ['Equipamiento', '#5aa0ff'], ['Comercio y servicios', '#dc5aa0'], ['Otro / no aplica', '#646464']],
    graficos: (r) => [['Uso de suelo (polígonos catastrales)', r.usos]],
    privacidad: 'Las geometrías catastrales se publican sin clave ni propietario.',
  },
  {
    id: 'oyambaro',
    titulo: 'Censo de Oyambaro: quién vive dónde',
    corto: 'Censo de viviendas y población para el diseño del alcantarillado de la comunidad.',
    lugar: 'Oyambaro, Pichincha',
    fecha: 'Noviembre 2026',
    lede:
      'Cada barra es una vivienda censada y su altura el número de personas que la habitan. ' +
      'Las barras aparecen en el orden en que se levantó el censo.',
    cifra: [['350', 'puntos censados'], ['772', 'personas'], ['37', 'macrolotes']],
    que: [
      'Diseñé el censo de viviendas y población para la Junta de Agua (JAAPO), insumo para dimensionar el sistema de alcantarillado.',
      'Desarrollé la app de levantamiento con mapa base sin conexión, registro de personas por hogar y vínculo con los macrolotes.',
      'Entregué la base revisada, el diccionario de datos y capas SIG con proyecciones de construcción para el equipo de ingeniería.',
    ],
    como: [
      'App web propia con teselas offline, desplegada en Cloudflare y respaldada en Google Sheets.',
      'Panel de revisión para corregir y validar cada encuesta antes de la entrega final.',
      'Cruce espacial con macrolotes y exportación a GeoPackage y shapefile.',
    ],
    stack: ['JavaScript', 'Cloudflare', 'Google Apps Script', 'GeoPandas', 'QGIS'],
    resumen: 'oyambaro_resumen.json',
    leyenda: [['1–2 personas', '#ffe6a0'], ['3–4', '#ffaa50'], ['5–6', '#eb643c'], ['7 o más', '#be2846'],
      ['Terreno o lote sin vivienda', '#aac8aa']],
    graficos: () => [],
    privacidad: 'Solo se publica el número de personas por vivienda; ningún otro dato del hogar.',
  },
];
