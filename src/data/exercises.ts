export type Move = {
  id: string;
  name: string;
  category: string;
  level: string;
  focus: string;
  artKey: string;
  description: string;
  steps: string[];
  safety: string;
  videoQuery: string;
  loadGuide: string;
};

export type AchievementLevel = {
  name: string;
  sessions: number;
  icon: string;
  description: string;
  badge: string;
};

export type GalleryPhoto = {
  title: string;
  caption: string;
  uri: string;
  source: string;
  credit: string;
};

export const artLabels: Record<string, string> = {
  legs: 'SENTADILLA',
  hip: 'BISAGRA DE CADERA',
  upper: 'PRESS',
  back: 'REMO',
  carry: 'TRANSPORTE',
  power: 'POTENCIA',
  mobility: 'CONTROL DEL TRONCO',
  lunge: 'ZANCADA',
};

export const photoByArt: Record<string, string> = {
  legs: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Kettlebell_Front_Squat_4_Full.jpg/960px-Kettlebell_Front_Squat_4_Full.jpg',
  hip: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Kettlebell_workout.jpg/960px-Kettlebell_workout.jpg',
  upper: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Kettlebell_workout.jpg/960px-Kettlebell_workout.jpg',
  back: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Kettlebell_workout.jpg/960px-Kettlebell_workout.jpg',
  carry: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Kettlebell_workout.jpg/960px-Kettlebell_workout.jpg',
  power: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Kettlebells_for_a_workout.jpg',
  mobility: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Turkish_Get_Up.jpg/960px-Turkish_Get_Up.jpg',
  lunge: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Kettlebell_workout.jpg/960px-Kettlebell_workout.jpg',
};

export const photoCreditByArt: Record<string, string> = {
  legs: 'Foto: Taco Fleur · CC BY-SA 4.0',
  hip: 'Foto: Rafaelqcn · CC BY-SA 4.0',
  upper: 'Foto: Rafaelqcn · CC BY-SA 4.0',
  back: 'Foto: Rafaelqcn · CC BY-SA 4.0',
  carry: 'Foto: Rafaelqcn · CC BY-SA 4.0',
  power: 'Foto: Lululemon Athletica · CC BY 2.0',
  mobility: 'Foto: Robertwilson009 · CC BY-SA 4.0',
  lunge: 'Foto: Rafaelqcn · CC BY-SA 4.0',
};

const rawMoves: [string, string, string, string, string][] = [
  ['Sentadilla goblet', 'Piernas', 'Principiante', 'Piernas y tronco', 'legs'],
  ['Sentadilla sumo', 'Piernas', 'Principiante', 'Piernas', 'legs'],
  ['Sentadilla frontal', 'Piernas', 'Intermedio', 'Piernas y tronco', 'legs'],
  ['Sentadilla frontal doble', 'Piernas', 'Avanzado', 'Piernas y tronco', 'legs'],
  ['Sentadilla con pausa', 'Piernas', 'Intermedio', 'Piernas', 'legs'],
  ['Sentadilla a caja', 'Piernas', 'Principiante', 'Piernas', 'legs'],
  ['Sentadilla dividida', 'Piernas', 'Intermedio', 'Piernas', 'legs'],
  ['Sentadilla búlgara', 'Piernas', 'Avanzado', 'Piernas y equilibrio', 'legs'],
  ['Sentadilla pistol asistida', 'Piernas', 'Avanzado', 'Piernas y equilibrio', 'legs'],
  ['Sentadilla overhead', 'Piernas', 'Avanzado', 'Piernas y hombros', 'legs'],
  ['Peso muerto', 'Cadera', 'Principiante', 'Cadera y piernas', 'hip'],
  ['Peso muerto sumo', 'Cadera', 'Principiante', 'Cadera', 'hip'],
  ['Peso muerto rumano', 'Cadera', 'Intermedio', 'Isquiotibiales y cadera', 'hip'],
  ['Peso muerto a una pierna', 'Cadera', 'Avanzado', 'Cadera y equilibrio', 'hip'],
  ['Peso muerto maleta', 'Cadera', 'Intermedio', 'Cadera y tronco', 'hip'],
  ['Peso muerto con postura escalonada', 'Cadera', 'Intermedio', 'Cadera', 'hip'],
  ['Buenos días', 'Cadera', 'Intermedio', 'Cadera', 'hip'],
  ['Puente de glúteos', 'Cadera', 'Principiante', 'Glúteos', 'hip'],
  ['Hip thrust', 'Cadera', 'Principiante', 'Glúteos', 'hip'],
  ['Bisagra de cadera', 'Cadera', 'Principiante', 'Cadera', 'hip'],
  ['Swing a dos manos', 'Potencia', 'Avanzado', 'Cadera y potencia', 'power'],
  ['Swing a una mano', 'Potencia', 'Avanzado', 'Cadera y tronco', 'power'],
  ['Swing alterno', 'Potencia', 'Avanzado', 'Cadera y coordinación', 'power'],
  ['Swing mano a mano', 'Potencia', 'Avanzado', 'Cadera y coordinación', 'power'],
  ['Swing dead-stop', 'Potencia', 'Avanzado', 'Cadera', 'power'],
  ['Clean', 'Potencia', 'Avanzado', 'Cadera y hombros', 'power'],
  ['Clean doble', 'Potencia', 'Avanzado', 'Cadera y hombros', 'power'],
  ['Snatch', 'Potencia', 'Avanzado', 'Cuerpo completo', 'power'],
  ['High pull', 'Potencia', 'Avanzado', 'Espalda y cadera', 'power'],
  ['Clean y press', 'Potencia', 'Avanzado', 'Cuerpo completo', 'power'],
  ['Press estricto', 'Hombros y brazos', 'Intermedio', 'Hombros y tronco', 'upper'],
  ['Press a una mano', 'Hombros y brazos', 'Intermedio', 'Hombros', 'upper'],
  ['Press doble', 'Hombros y brazos', 'Avanzado', 'Hombros', 'upper'],
  ['Push press', 'Hombros y brazos', 'Avanzado', 'Hombros y piernas', 'upper'],
  ['Press bottoms-up', 'Hombros y brazos', 'Avanzado', 'Estabilidad del hombro', 'upper'],
  ['Press Arnold', 'Hombros y brazos', 'Intermedio', 'Hombros', 'upper'],
  ['Elevación lateral', 'Hombros y brazos', 'Intermedio', 'Hombros', 'upper'],
  ['Elevación frontal', 'Hombros y brazos', 'Intermedio', 'Hombros', 'upper'],
  ['Curl de bíceps', 'Hombros y brazos', 'Principiante', 'Bíceps', 'upper'],
  ['Curl martillo', 'Hombros y brazos', 'Principiante', 'Brazos', 'upper'],
  ['Extensión de tríceps', 'Hombros y brazos', 'Intermedio', 'Tríceps', 'upper'],
  ['Press francés en suelo', 'Hombros y brazos', 'Intermedio', 'Tríceps', 'upper'],
  ['Remo a una mano', 'Espalda', 'Principiante', 'Espalda', 'back'],
  ['Remo inclinado', 'Espalda', 'Intermedio', 'Espalda', 'back'],
  ['Remo doble', 'Espalda', 'Intermedio', 'Espalda', 'back'],
  ['Gorilla row', 'Espalda', 'Intermedio', 'Espalda y tronco', 'back'],
  ['Renegade row', 'Espalda', 'Avanzado', 'Espalda y tronco', 'back'],
  ['Remo con pausa', 'Espalda', 'Intermedio', 'Espalda', 'back'],
  ['Pullover', 'Espalda', 'Intermedio', 'Espalda y pecho', 'back'],
  ['Remo con apoyo', 'Espalda', 'Principiante', 'Espalda', 'back'],
  ['Press de suelo a una mano', 'Pecho', 'Principiante', 'Pecho y tríceps', 'upper'],
  ['Press de suelo doble', 'Pecho', 'Intermedio', 'Pecho', 'upper'],
  ['Press de banca', 'Pecho', 'Intermedio', 'Pecho', 'upper'],
  ['Press alterno en suelo', 'Pecho', 'Intermedio', 'Pecho', 'upper'],
  ['Press de compresión', 'Pecho', 'Intermedio', 'Pecho', 'upper'],
  ['Flexión con apoyo en kettlebell', 'Pecho', 'Avanzado', 'Pecho y tronco', 'upper'],
  ['Giro ruso', 'Abdomen', 'Intermedio', 'Zona media', 'mobility'],
  ['Sit-up', 'Abdomen', 'Intermedio', 'Abdomen', 'mobility'],
  ['Crunch con peso', 'Abdomen', 'Intermedio', 'Abdomen', 'mobility'],
  ['Dead bug', 'Abdomen', 'Principiante', 'Zona media', 'mobility'],
  ['Arrastre en plancha', 'Abdomen', 'Avanzado', 'Zona media', 'mobility'],
  ['Windmill', 'Abdomen', 'Avanzado', 'Zona media y hombros', 'mobility'],
  ['Turkish get-up', 'Técnica', 'Avanzado', 'Cuerpo completo', 'mobility'],
  ['Medio Turkish get-up', 'Técnica', 'Intermedio', 'Tronco y hombros', 'mobility'],
  ['Inclinación lateral', 'Abdomen', 'Principiante', 'Oblicuos', 'mobility'],
  ['Around the world', 'Abdomen', 'Principiante', 'Zona media', 'mobility'],
  ['Halo', 'Movilidad', 'Intermedio', 'Control de hombros', 'mobility'],
  ['Farmer carry', 'Transporte y agarre', 'Principiante', 'Agarre y estabilidad', 'carry'],
  ['Suitcase carry', 'Transporte y agarre', 'Principiante', 'Agarre y tronco', 'carry'],
  ['Doble farmer carry', 'Transporte y agarre', 'Intermedio', 'Agarre', 'carry'],
  ['Front rack carry', 'Transporte y agarre', 'Intermedio', 'Tronco y hombros', 'carry'],
  ['Overhead carry', 'Transporte y agarre', 'Avanzado', 'Hombros y tronco', 'carry'],
  ['Bottoms-up carry', 'Transporte y agarre', 'Avanzado', 'Agarre y estabilidad', 'carry'],
  ['Waiter walk', 'Transporte y agarre', 'Intermedio', 'Hombros y tronco', 'carry'],
  ['Marcha en el sitio', 'Transporte y agarre', 'Principiante', 'Equilibrio', 'carry'],
  ['Sujeción estática', 'Transporte y agarre', 'Principiante', 'Agarre', 'carry'],
  ['Zancada hacia atrás', 'Zancadas', 'Intermedio', 'Piernas y equilibrio', 'lunge'],
  ['Zancada hacia delante', 'Zancadas', 'Intermedio', 'Piernas', 'lunge'],
  ['Zancada caminando', 'Zancadas', 'Intermedio', 'Piernas', 'lunge'],
  ['Zancada lateral', 'Zancadas', 'Intermedio', 'Piernas', 'lunge'],
  ['Zancada curtsy', 'Zancadas', 'Avanzado', 'Piernas y equilibrio', 'lunge'],
  ['Zancada goblet atrás', 'Zancadas', 'Intermedio', 'Piernas', 'lunge'],
  ['Zancada rack', 'Zancadas', 'Avanzado', 'Piernas y tronco', 'lunge'],
  ['Zancada overhead', 'Zancadas', 'Avanzado', 'Piernas y hombros', 'lunge'],
  ['Thruster', 'Combinaciones', 'Avanzado', 'Cuerpo completo', 'power'],
  ['Clean y sentadilla', 'Combinaciones', 'Avanzado', 'Cuerpo completo', 'power'],
  ['Swing y clean', 'Combinaciones', 'Avanzado', 'Cadera y hombros', 'power'],
  ['Clean a sentadilla frontal', 'Combinaciones', 'Avanzado', 'Cuerpo completo', 'power'],
  ['Snatch a sentadilla overhead', 'Combinaciones', 'Avanzado', 'Cuerpo completo', 'power'],
  ['Kettlebell flow', 'Combinaciones', 'Avanzado', 'Coordinación', 'power'],
  ['Complejo de kettlebell', 'Combinaciones', 'Avanzado', 'Cuerpo completo', 'power'],
  ['Peso muerto y remo', 'Combinaciones', 'Intermedio', 'Cadera y espalda', 'back'],
  ['Sentadilla y press', 'Combinaciones', 'Avanzado', 'Cuerpo completo', 'power'],
  ['Marcha en rack', 'Transporte y agarre', 'Intermedio', 'Tronco y estabilidad', 'carry'],
];

function movementGuide(name: string, _category: string, level: string) {
  const n = name.toLowerCase();
  const load =
    level === 'Avanzado'
      ? 'Carga: no empieces con peso añadido. Aprende el patrón sin carga y con supervisión de una persona cualificada; usa una kettlebell ligera solo cuando controles cada fase.'
      : level === 'Intermedio'
      ? 'Carga: empieza con una kettlebell ligera que puedas mover sin balancearte ni perder postura. Si no puedes completar repeticiones controladas, reduce el peso.'
      : 'Carga: elige una kettlebell ligera o practica sin peso. Debes poder hacer todas las repeticiones con control y respiración continua.';
  let steps: string[] = [];
  if (/sentadilla/.test(n)) {
    steps = [
      'Coloca los pies aproximadamente al ancho de hombros; ajusta la apertura a tu movilidad y mantén toda la planta apoyada.',
      'Sostén la kettlebell pegada al pecho en posición goblet; si es frontal doble, deja que descanse de forma estable en rack.',
      'Lleva la cadera hacia abajo y atrás mientras flexionas rodillas; mantén el tronco firme y las rodillas alineadas con los pies.',
      'Baja solo hasta donde conserves talones apoyados y espalda neutra; empuja el suelo para volver a estar de pie sin bloquear con fuerza.',
    ];
  } else if (/peso muerto|bisagra|buenos días/.test(n)) {
    steps = [
      'Coloca la kettlebell debajo del centro del cuerpo y separa los pies a una distancia cómoda.',
      'Flexiona ligeramente las rodillas y lleva la cadera hacia atrás; imagina que cierras una puerta con los glúteos.',
      'Inclina el tronco desde la cadera manteniendo la espalda larga; acerca las manos a la carga sin encorvarte.',
      'Empuja el suelo y lleva la cadera hacia delante para volver erguido; no tires con la espalda ni hiperextiendas al final.',
    ];
  } else if (/swing/.test(n)) {
    steps = [
      'Domina primero la bisagra de cadera sin peso y después el hike pass con una carga ligera, con espacio libre alrededor.',
      'Coloca la kettlebell delante; inclina la cadera, toma el asa y llévala hacia atrás entre los muslos manteniendo brazos relajados.',
      'Extiende la cadera con fuerza controlada para que la kettlebell flote; no levantes con los hombros ni conviertas el gesto en sentadilla.',
      'Deja que la carga vuelva por su trayectoria, guía el asa entre los muslos y termina la repetición con una bisagra estable.',
    ];
  } else if (/clean|snatch|high pull|thruster|flow|complejo/.test(n)) {
    steps = [
      'Practica cada parte por separado y sin carga antes de unirlas; estos movimientos requieren coordinación y supervisión.',
      'Coloca los pies firmes y genera el movimiento desde la cadera y las piernas, manteniendo la muñeca alineada.',
      'Guía la kettlebell cerca del cuerpo y recibe el peso suavemente; evita que golpee el antebrazo o que el hombro se tuerza.',
      'Completa la fase final con el tronco estable y baja la carga de forma controlada antes de repetir.',
    ];
  } else if (/press|elevación|curl|extensión/.test(n)) {
    steps = [
      'Ponte de pie o siéntate con apoyo estable, abdomen activo y hombros relajados.',
      'Sujeta la kettlebell con muñeca recta y codo bajo control; empieza con una carga ligera.',
      'Mueve la carga lentamente en el recorrido cómodo, sin impulso del tronco ni encoger los hombros.',
      'Regresa despacio a la posición inicial y cambia de lado cuando corresponda; detente si aparece dolor.',
    ];
  } else if (/remo|gorilla|renegade|pullover/.test(n)) {
    steps = [
      'Adopta una postura estable; para el remo inclina la cadera con espalda larga y, si hace falta, apoya la mano libre.',
      'Deja que el brazo con la kettlebell se extienda sin girar el tronco ni redondear la espalda.',
      'Lleva el codo hacia la cadera manteniendo el hombro lejos de la oreja y la muñeca neutra.',
      'Baja la carga lentamente; alterna lados y conserva la misma posición del tronco.',
    ];
  } else if (/carry|walk|marcha|sujeción/.test(n)) {
    steps = [
      'Ponte erguido con los pies separados al ancho de caderas y toma una carga que puedas sostener sin inclinarte.',
      'Coloca la kettlebell en la posición indicada por el ejercicio; en variantes sobre la cabeza, practica primero sin peso y con supervisión.',
      'Camina con pasos cortos y controlados, mirada al frente, hombros nivelados y abdomen activo.',
      'Detente antes de perder la postura, baja la carga con cuidado y repite al otro lado si corresponde.',
    ];
  } else if (/zancada/.test(n)) {
    steps = [
      'Sujeta la kettlebell cerca del pecho o en la posición indicada; comienza sin carga para practicar el equilibrio.',
      'Da un paso controlado en la dirección del ejercicio y apoya el pie completo.',
      'Flexiona ambas rodillas dentro de un rango cómodo, manteniendo la rodilla delantera alineada con el pie y el tronco estable.',
      'Empuja el suelo para regresar al centro; completa las repeticiones de un lado y cambia.',
    ];
  } else if (/turkish|get-up|windmill|halo|around the world|giro ruso|sit-up|crunch|dead bug|plancha|inclinación lateral/.test(n)) {
    steps = [
      'Prepara una superficie despejada y practica primero sin carga para conocer el recorrido y mantener el control.',
      'Activa suavemente el abdomen y mueve el tronco desde una posición estable; evita tirar del cuello o forzar la zona lumbar.',
      'Mantén la respiración fluida y controla cada transición; en ejercicios con carga, conserva la muñeca y el hombro alineados.',
      'Regresa lentamente al inicio y detén el ejercicio si pierdes el control o notas molestias.',
    ];
  } else if (/puente|hip thrust/.test(n)) {
    steps = [
      'Acuéstate boca arriba con rodillas flexionadas y pies apoyados; coloca la carga acolchada y estable sobre la cadera solo si ya dominas la versión sin peso.',
      'Activa el abdomen y empuja con los pies para elevar la cadera.',
      'Sube hasta alinear hombros, cadera y rodillas sin arquear la zona lumbar.',
      'Baja lentamente y repite; mantén la carga quieta y no la coloques directamente sobre el abdomen.',
    ];
  } else if (/flexión|press de suelo|press de banca|press de compresión/.test(n)) {
    steps = [
      'Acuéstate en una superficie firme y coloca los pies apoyados; usa una carga que puedas controlar con seguridad.',
      'Alinea muñeca sobre codo y mantén los hombros apoyados y estables.',
      'Empuja la kettlebell hacia arriba sin chocar las cargas ni bloquear bruscamente los codos.',
      'Baja despacio hasta el rango cómodo; para las variantes de flexión, mantén el cuerpo en línea y usa apoyo estable.',
    ];
  } else {
    steps = [
      'Prepara un espacio despejado y observa el recorrido completo del movimiento antes de empezar.',
      'Colócate con los pies firmes y el tronco estable; ensaya primero sin carga para entender la coordinación.',
      'Sujeta la kettlebell cerca del cuerpo y realiza el recorrido lentamente, sin rebotes ni movimientos bruscos.',
      'Vuelve al inicio con control, respira de forma continua y repite solo mientras mantengas una técnica cómoda.',
    ];
  }
  if (/una mano|a una mano|unilateral|alterno|maleta|suitcase/.test(n)) {
    steps[3] += ' Repite el mismo número de veces con cada lado.';
  }
  if (/doble/.test(n)) {
    steps[1] += ' Usa dos cargas iguales y solo si puedes colocarlas y retirarlas con seguridad.';
  }
  if (level !== 'Avanzado') {
    steps.push(
      'Mantén una respiración continua durante todo el recorrido; evita contener el aire o acelerar para terminar más rápido.',
      'Al finalizar, deja la kettlebell en el suelo con control, descansa y revisa que puedas mantener la misma postura antes de continuar.',
    );
  }
  return { steps, load };
}

export const moves: Move[] = rawMoves.map((r, i) => {
  const guide = movementGuide(r[0], r[1], r[2]);
  return {
    id: 'm' + i,
    name: r[0],
    category: r[1],
    level: r[2],
    focus: r[3],
    artKey: r[4],
    description: `Guía paso a paso de ${r[0].toLowerCase()}. Aprende el patrón sin prisa y adapta el recorrido a tu movilidad.`,
    steps: guide.steps,
    loadGuide: guide.load,
    safety:
      r[2] === 'Avanzado'
        ? 'Movimiento técnico: practícalo sin carga primero y aprende con supervisión cualificada.'
        : 'Empieza ligero o sin peso. Detente si aparece dolor, mareo o pierdes el control.',
    videoQuery: r[0] + ' kettlebell exercise technique',
  };
});

export const categories = ['Todos', ...Array.from(new Set(moves.map((m) => m.category)))];

export const achievementLevels: AchievementLevel[] = [
  { name: 'Principiante', sessions: 1, icon: '🌱', badge: 'NVL 01', description: 'Completa tu primera sesión' },
  { name: 'Constante', sessions: 3, icon: '⚡', badge: 'NVL 02', description: 'Acumula 3 sesiones' },
  { name: 'Disciplinado', sessions: 7, icon: '🔥', badge: 'NVL 03', description: 'Alcanza 7 sesiones' },
  { name: 'Avanzado', sessions: 15, icon: '🏅', badge: 'NVL 04', description: 'Completa 15 sesiones' },
  { name: 'Élite', sessions: 30, icon: '👑', badge: 'NVL 05', description: 'Llega a 30 sesiones' },
];

export const galleryPhotos: GalleryPhoto[] = [
  { title: 'Sentadilla con kettlebell', caption: 'Trabajo de piernas y control', uri: photoByArt.legs, source: 'https://commons.wikimedia.org/wiki/File:Kettlebell_Front_Squat_4_Full.jpg', credit: 'Taco Fleur · CC BY-SA 4.0' },
  { title: 'Entrenamiento con kettlebell', caption: 'Técnica y entrenamiento', uri: photoByArt.hip, source: 'https://commons.wikimedia.org/wiki/File:Kettlebell_workout.jpg', credit: 'Rafaelqcn · CC BY-SA 4.0' },
  { title: 'Colección de kettlebells', caption: 'Distintos pesos y tamaños', uri: photoByArt.power, source: 'https://commons.wikimedia.org/wiki/File:Kettlebells_for_a_workout.jpg', credit: 'Lululemon Athletica · CC BY 2.0' },
  { title: 'Turkish get-up', caption: 'Control y estabilidad', uri: photoByArt.mobility, source: 'https://commons.wikimedia.org/wiki/File:Turkish_Get_Up.jpg', credit: 'Robertwilson009 · CC BY-SA 4.0' },
  { title: 'Sentadilla frontal: inicio', caption: 'Posición inicial del movimiento', uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kettlebell_Front_Squat_1.jpg?width=960', source: 'https://commons.wikimedia.org/wiki/File:Kettlebell_Front_Squat_1.jpg', credit: 'Taco Fleur · CC BY-SA 4.0' },
  { title: 'Sentadilla frontal: descenso', caption: 'Control durante la bajada', uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kettlebell_Front_Squat_2_Quarter_Down.jpg?width=960', source: 'https://commons.wikimedia.org/wiki/File:Kettlebell_Front_Squat_2_Quarter_Down.jpg', credit: 'Taco Fleur · CC BY-SA 4.0' },
  { title: 'Sentadilla frontal: media bajada', caption: 'Secuencia fotográfica', uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kettlebell_Front_Squat_3_Half_Down.jpg?width=960', source: 'https://commons.wikimedia.org/wiki/File:Kettlebell_Front_Squat_3_Half_Down.jpg', credit: 'Taco Fleur · CC BY-SA 4.0' },
  { title: 'Sentadilla frontal: subida', caption: 'Regreso controlado', uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kettlebell_Front_Squat_5_Quarter_Up.jpg?width=960', source: 'https://commons.wikimedia.org/wiki/File:Kettlebell_Front_Squat_5_Quarter_Up.jpg', credit: 'Taco Fleur · CC BY-SA 4.0' },
  { title: 'Sentadilla frontal: extensión', caption: 'Final de la secuencia', uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kettlebell_Front_Squat_6_Full_Extension.jpg?width=960', source: 'https://commons.wikimedia.org/wiki/File:Kettlebell_Front_Squat_6_Full_Extension.jpg', credit: 'Taco Fleur · CC BY-SA 4.0' },
  { title: 'Sentadillas con kettlebell', caption: 'Entrenamiento de piernas', uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kettle_bell_squats.jpg?width=960', source: 'https://commons.wikimedia.org/wiki/File:Kettle_bell_squats.jpg', credit: 'Tyler Read · CC BY 2.0' },
  { title: 'Kettlebells en el gimnasio', caption: 'Colección de equipo', uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/Kettlebells.jpg?width=960', source: 'https://commons.wikimedia.org/wiki/File:Kettlebells.jpg', credit: 'Francesc Fort · CC BY-SA 4.0' },
  { title: 'Kettlebell de 8 kg', caption: 'Ejemplo de peso de entrenamiento', uri: 'https://commons.wikimedia.org/wiki/Special:FilePath/8kg_kettlebell.jpg?width=960', source: 'https://commons.wikimedia.org/wiki/File:8kg_kettlebell.jpg', credit: 'Jastrow · CC BY 2.5' },
];

export const APK_DOWNLOAD_URL =
  'https://github.com/freddiveditx117-art/KTBFX/releases/download/ktbfx-achievements-v1.0.0/application-7068f176-dd6d-4adc-8198-96e509607bd1.apk';

export const DEFAULT_VIDEO_ID = '7POHva6Rvgw';

export function exerciseVideoFor(move: Move): { id: string; title: string; note: string } | null {
  if (move.level === 'Avanzado') return null;
  const n = move.name.toLowerCase();
  if (n === 'sentadilla goblet') {
    return { id: 'sIX71MwChNg', title: 'Sentadilla goblet · demostración', note: 'Técnica de sentadilla goblet con kettlebell.' };
  }
  if (/^peso muerto( sumo| rumano)?$/.test(n)) {
    return { id: '9eVB3V3YFcg', title: 'Peso muerto con kettlebell · técnica base', note: 'Referencia de bisagra de cadera y peso muerto.' };
  }
  if (n === 'remo a una mano') {
    return { id: '21pQ0lN-LiI', title: 'Remo a una mano · demostración', note: 'Video específico de remo con kettlebell.' };
  }
  if (n === 'press estricto' || n === 'press a una mano') {
    return { id: 'X-uFqWtjpGI', title: 'Press por encima de la cabeza · demostración', note: 'Referencia técnica para el press con kettlebell.' };
  }
  if (n === 'farmer carry') {
    return { id: 'ggKS4kcmmTg', title: 'Farmer carry · demostración', note: 'Video específico del transporte farmer con kettlebells.' };
  }
  if (n === 'zancada hacia delante') {
    return { id: 'ADiMgJhxM-Q', title: 'Zancada con kettlebell · demostración', note: 'Video de referencia para la zancada hacia delante.' };
  }
  if (n === 'halo') {
    return { id: 'Sci3lijQBmk', title: 'Kettlebell halo · demostración', note: 'Video específico del movimiento halo.' };
  }
  return null;
}
