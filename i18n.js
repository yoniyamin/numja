export const GAME_NAME = 'Numja';

// ---- number words (0-99), so the game can read any number aloud ----
const EN_U = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const ES_U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const ES_T = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
export function numWord(lang, n) {
  n = Math.max(0, Math.min(99, n | 0));
  if (lang === 'es') {
    if (n < 30) return ES_U[n];
    const t = Math.floor(n / 10), u = n % 10; return u ? `${ES_T[t]} y ${ES_U[u]}` : ES_T[t];
  }
  if (n < 20) return EN_U[n];
  const t = Math.floor(n / 10), u = n % 10; return u ? `${EN_T[t]}-${EN_U[u]}` : EN_T[t];
}

export const STR = {
  en: {
    title: GAME_NAME, sub: 'Ninja math adventure: run, jump and learn the numbers 1 to 50!', start: 'Play!',
    keys: 'Arrows / A D to move · Space to jump · or use touch buttons',
    map_title: 'Choose a mission', play: 'Play', locked: 'Locked', nums: 'Numbers {a}–{b}',
    find: 'Find', level: 'Level {n}', collect_hint: 'Jump to collect the numbers in order!',
    not_yet: 'Not yet! Find the {n}', need_first: 'First find the {n}!', all_found: 'All found! Run to the gate!',
    great: 'Great!', try_again: 'Try again!', almost: 'Almost! Follow the gray number', keep_going: 'Keep going! Trace the rest of the number',
    q_count: 'How many dots are there?', q_missing: 'Which number is missing?',
    q_bigger: 'Which number is bigger?', q_smaller: 'Which number is smaller?',
    q_after: 'What comes after {n}?', q_before: 'What comes before {n}?',
    q_between: 'Which number is between {n} and {m}?', q_multi: 'Fill in the missing numbers, in order', q_order: 'Put the numbers in order, smallest first',
    q_trace: 'Trace the gray number with your finger or mouse', zero_hint: 'No dots means zero!',
    hint_count: 'Count them one by one!', clear: 'Clear', skip: 'Skip',
    bonus: 'Bonus question!', round: 'Round {a} of {b}', challenge: 'Number challenge',
    level_clear: 'Mission clear!', coins: 'Coins', next: 'Next level', replay: 'Play again', map: 'Map',
    pause: 'Paused', resume: 'Resume', sound: 'Sound', oops: 'Oops! Try again',
    finished: 'You finished Numja!', finished_sub: 'You are a number ninja master!', checkpoint: 'Checkpoint!',
    plus3: '+3 coins!', rotate: 'Turn your device sideways for a bigger game', rotate_play: 'Turn your device sideways to play',
    timeup: "Time's up!", timeup_sub: 'No worries, ninjas keep practising! Try again.', retry: 'Try again',
    time_bonus: 'Time bonus', hit: '-5s',
    got_flower: 'Shuriken flower! Throw stars!', got_star: 'Super star! Nothing can stop you!', power_lost: 'Flower lost!', throw_hint: 'Throw', listen: 'Listen again',
    // worlds
    world: 'World {n}', world1: 'Ninja Lands', world2: 'Lava Realm', world_locked: 'Beat the boss of World 1 to unlock!',
    world_clear: 'World cleared!', world2_unlocked: 'New world unlocked: the Lava Realm!', to_world2: 'To World 2',
    grownups: 'Grown-ups',
    // bosses
    boss_name_chicken: 'Fire Chicken', boss_name_fried: 'Crispy Fried Chicken',
    boss_hint_chicken: 'Dodge the fire! Grab eggs and throw them, or answer when you get hit.',
    boss_hint_fried: 'Dodge the hot potatoes! Grab eggs and throw them, or answer when you get hit.',
    boss_q: 'Boss question!', boss_hit: 'Boss hit!', boss_ouch: 'Ouch! The boss is weaker!', boss_miss: 'Oops! You lose a heart',
    boss_win: 'Boss defeated!', boss_lost: 'Oh no!', boss_lost_sub: 'The boss is tough. Take a breath and try again, you can do it!',
    got_eggs: 'Eggs! Throw them at the boss!', boss_left: 'Boss', hearts: 'Lives',
    // parent page
    p_gate_title: 'For grown-ups only', p_gate_q: 'To enter, solve: {a} + {b} =', p_gate_go: 'Enter', p_gate_bad: 'Not quite, try again',
    p_title: 'Grown-ups corner', p_sub: 'How your child is doing. This information stays on this device only.',
    p_questions: 'Questions answered', p_accuracy: 'Right on first try', p_avg: 'Average time', p_last: 'Last played', p_never: 'No data yet', p_no_data: 'Play a few levels and come back to see the report.',
    p_by_type: 'By question type', p_by_range: 'By number range', p_col_type: 'Type', p_col_range: 'Numbers', p_col_n: 'Answered', p_col_acc: 'First try', p_col_time: 'Avg. time', p_col_status: 'Status',
    p_good: 'Going great', p_ok: 'Getting there', p_practice: 'Needs practice', p_few: 'Not enough data',
    p_focus: 'Numbers to practise', p_focus_none: 'No particular numbers stand out yet.', p_tips: 'What to practise', p_tips_none: 'Nothing needs extra practice right now. Keep playing!',
    p_print: 'Print', p_csv: 'Download CSV', p_reset: 'Reset data', p_reset_ask: 'Delete all of the learning data on this device? This cannot be undone.', p_close: 'Close',
    p_secs: 's', p_note: 'Times include the moment the question is read aloud.',
    k_trace: 'Writing (tracing) numbers', k_count: 'Counting dots', k_missing: 'Missing number', k_after: 'What comes after', k_before: 'What comes before', k_bigger: 'Bigger number', k_smaller: 'Smaller number',
    k_multi: 'Several missing numbers', k_between: 'Number in between', k_order: 'Putting in order',
    tip_trace: 'Practise writing the number on paper or in the air, following the shape slowly.',
    tip_count: 'Count objects at home (grapes, blocks) touching each one as you count.',
    tip_missing: 'Say the numbers out loud in a row and pause where one is missing.',
    tip_after: 'Count up together and stop: "what comes next?". Number lines help.',
    tip_before: 'Count backwards together from a small number, like a rocket launch.',
    tip_bigger: 'Compare two piles of objects: which one has more?',
    tip_smaller: 'Compare two piles of objects: which one has fewer?',
    tip_multi: 'Write a row of numbers on paper, cover two, and let your child fill them in.',
    tip_between: 'Use a number line: point at two numbers and ask what hides in the middle.',
    tip_order: 'Write numbers on cards, shuffle them and let your child put them in a row.',
  },
  es: {
    title: GAME_NAME, sub: 'Aventura ninja de mates: ¡corre, salta y aprende los números del 1 al 50!', start: '¡Jugar!',
    keys: 'Flechas / A D para moverte · Espacio para saltar · o usa los botones táctiles',
    map_title: 'Elige una misión', play: 'Jugar', locked: 'Bloqueado', nums: 'Números {a}–{b}',
    find: 'Busca', level: 'Nivel {n}', collect_hint: '¡Salta para recoger los números en orden!',
    not_yet: '¡Aún no! Busca el {n}', need_first: '¡Primero busca el {n}!', all_found: '¡Los encontraste todos! ¡Corre al portal!',
    great: '¡Muy bien!', try_again: '¡Inténtalo otra vez!', almost: '¡Casi! Sigue el número gris', keep_going: '¡Sigue! Repasa el resto del número',
    q_count: '¿Cuántos puntos hay?', q_missing: '¿Qué número falta?',
    q_bigger: '¿Cuál número es mayor?', q_smaller: '¿Cuál número es menor?',
    q_after: '¿Qué número va después del {n}?', q_before: '¿Qué número va antes del {n}?',
    q_between: '¿Qué número está entre el {n} y el {m}?', q_multi: 'Completa los números que faltan, en orden', q_order: 'Ordena los números, de menor a mayor',
    q_trace: 'Repasa el número gris con el dedo o el ratón', zero_hint: '¡Sin puntos significa cero!',
    hint_count: '¡Cuéntalos uno por uno!', clear: 'Borrar', skip: 'Saltar',
    bonus: '¡Pregunta bonus!', round: 'Ronda {a} de {b}', challenge: 'Reto de números',
    level_clear: '¡Misión cumplida!', coins: 'Monedas', next: 'Siguiente nivel', replay: 'Jugar otra vez', map: 'Mapa',
    pause: 'Pausa', resume: 'Seguir', sound: 'Sonido', oops: '¡Ups! Inténtalo otra vez',
    finished: '¡Has terminado Numja!', finished_sub: '¡Eres un maestro ninja de los números!', checkpoint: '¡Punto de control!',
    plus3: '¡+3 monedas!', rotate: 'Gira el dispositivo para jugar en grande', rotate_play: 'Gira el dispositivo para jugar',
    timeup: '¡Se acabó el tiempo!', timeup_sub: '¡Sin problema, los ninjas siguen practicando! Inténtalo otra vez.', retry: 'Reintentar',
    time_bonus: 'Bonus de tiempo', hit: '-5s',
    got_flower: '¡Flor shuriken! ¡Lanza estrellas!', got_star: '¡Superestrella! ¡Nada te detiene!', power_lost: '¡Flor perdida!', throw_hint: 'Lanzar', listen: 'Escuchar otra vez',
    world: 'Mundo {n}', world1: 'Tierras Ninja', world2: 'Reino de Lava', world_locked: '¡Vence al jefe del Mundo 1 para desbloquearlo!',
    world_clear: '¡Mundo superado!', world2_unlocked: '¡Nuevo mundo desbloqueado: el Reino de Lava!', to_world2: 'Al Mundo 2',
    grownups: 'Adultos',
    boss_name_chicken: 'Pollo de Fuego', boss_name_fried: 'Pollo Frito Crujiente',
    boss_hint_chicken: '¡Esquiva el fuego! Coge huevos y lánzalos, o responde cuando te golpee.',
    boss_hint_fried: '¡Esquiva las patatas calientes! Coge huevos y lánzalos, o responde cuando te golpee.',
    boss_q: '¡Pregunta del jefe!', boss_hit: '¡Jefe golpeado!', boss_ouch: '¡Ay! ¡El jefe está más débil!', boss_miss: '¡Ups! Pierdes un corazón',
    boss_win: '¡Jefe derrotado!', boss_lost: '¡Oh no!', boss_lost_sub: 'El jefe es duro. Respira y vuelve a intentarlo, ¡tú puedes!',
    got_eggs: '¡Huevos! ¡Lánzalos al jefe!', boss_left: 'Jefe', hearts: 'Vidas',
    p_gate_title: 'Solo para adultos', p_gate_q: 'Para entrar, resuelve: {a} + {b} =', p_gate_go: 'Entrar', p_gate_bad: 'No es correcto, inténtalo otra vez',
    p_title: 'Rincón de adultos', p_sub: 'Cómo va tu hijo o hija. Esta información solo se guarda en este dispositivo.',
    p_questions: 'Preguntas respondidas', p_accuracy: 'Acierto a la primera', p_avg: 'Tiempo medio', p_last: 'Última partida', p_never: 'Aún no hay datos', p_no_data: 'Juega unos niveles y vuelve para ver el informe.',
    p_by_type: 'Por tipo de pregunta', p_by_range: 'Por rango de números', p_col_type: 'Tipo', p_col_range: 'Números', p_col_n: 'Respondidas', p_col_acc: 'A la primera', p_col_time: 'Tiempo medio', p_col_status: 'Estado',
    p_good: 'Va muy bien', p_ok: 'Mejorando', p_practice: 'Necesita práctica', p_few: 'Pocos datos',
    p_focus: 'Números para practicar', p_focus_none: 'Todavía no destaca ningún número en particular.', p_tips: 'Qué practicar', p_tips_none: 'Ahora mismo nada necesita práctica extra. ¡Sigue jugando!',
    p_print: 'Imprimir', p_csv: 'Descargar CSV', p_reset: 'Borrar datos', p_reset_ask: '¿Borrar todos los datos de aprendizaje de este dispositivo? No se puede deshacer.', p_close: 'Cerrar',
    p_secs: 's', p_note: 'Los tiempos incluyen el momento en que se lee la pregunta en voz alta.',
    k_trace: 'Escritura (repasar) números', k_count: 'Contar puntos', k_missing: 'Número que falta', k_after: 'Qué va después', k_before: 'Qué va antes', k_bigger: 'Número mayor', k_smaller: 'Número menor',
    k_multi: 'Varios números que faltan', k_between: 'Número del medio', k_order: 'Ordenar números',
    tip_trace: 'Practicad escribiendo el número en papel o en el aire, siguiendo la forma despacio.',
    tip_count: 'Contad objetos en casa (uvas, bloques) tocando cada uno al contar.',
    tip_missing: 'Decid los números en voz alta en fila y haced una pausa donde falte uno.',
    tip_after: 'Contad juntos y parad: "¿cuál sigue?". Una recta numérica ayuda.',
    tip_before: 'Contad hacia atrás desde un número pequeño, como el despegue de un cohete.',
    tip_bigger: 'Comparad dos montones de objetos: ¿cuál tiene más?',
    tip_smaller: 'Comparad dos montones de objetos: ¿cuál tiene menos?',
    tip_multi: 'Escribid una fila de números en papel, tapad dos y que los complete.',
    tip_between: 'Usad una recta numérica: señalad dos números y preguntad cuál se esconde en medio.',
    tip_order: 'Escribid números en tarjetas, mezcladlas y que las ponga en fila.',
  },
};
