# Numja — the ninja number adventure

**A Mario-style platformer that helps kids aged 6–7 practise the numbers 1 to 100.**
Run, jump and stomp through three ninja worlds (fifteen levels and three bosses), collect number bubbles in order, then trace, count, compare and fill in the missing numbers. Based on the kind of number activities found in Kumon / *1º de Primaria* (Grade 1) worksheets. A built-in **grown-ups page** shows parents how long each kind of question took and where more practice is needed.

English · [Español](#español)

![Title screen (Spanish)](docs/screenshots/00-title-es.png)

## Highlights

- **Platformer first, worksheet second.** Short, friendly levels with coins, `?` blocks and enemies. Every level ends with a number challenge at the torii gate / castle.
- **Practises the same skills as the worksheets:** writing (tracing) numbers, counting dots, finding the missing number, what comes before or after, and bigger or smaller. **World 2** adds harder patterns: several missing numbers in a row, the number *in between*, and *putting numbers in order*.
- **Two worlds.** **World 1 · Ninja Lands** (numbers 1–15) and **World 2 · Lava Realm** (16–20, then counting up to 50 in tens). World 2 unlocks when **all five World 1 missions** are cleared (any level in an open world can be replayed freely).
- **Easy / Normal / Hard** difficulty on the world map (saved on this device). Hard uses harder questions and tougher bosses; Easy adds **+30 seconds** per level.
- **Two bosses.** The **Fire Chicken** (end of World 1) shoots fireballs, and the **Crispy Fried Chicken** (end of World 2) lobs hot potatoes. Every time a boss hits you, you answer a question: a right answer hurts the boss, a wrong one costs you a heart (you have 3). Three hurts defeat the boss, and you can also grab **eggs** from the baskets and throw them at it. If you lose all hearts you simply try the boss again.
- **A grown-ups page** (the "Grown-ups" button, behind a quick adult sum) with average time per question type, accuracy by type and by number range, the numbers that need practice, tips for home, and print / CSV export / reset.
- **No lives in the levels, no game over.** Touching an enemy knocks you back and costs **5 seconds**. If the clock runs out, a friendly "Time's up!" screen lets you try again. (The clock stops during boss fights.)
- **Power-ups** from `?` blocks (varies by level): **shuriken flower** (throw stars), **super star** (~8 s invincibility), **spring shoes**, **coin magnet**, **hourglass** (+15 s), **shield** (blocks one hit), **fart box / jetpack** (~10 s of steerable flight: ↑ climbs, ↓ dives, let go to hover), **ninja buddy** (auto stars), **hammer** (~10 s — smash floating **brick** blocks from the side or below; `?` blocks still ask questions), and in World 2 **piggy car** (faster, rams enemies; **X** toggles headlights instead of throwing). Only **one power-up is active at a time**: a new pickup replaces the old one (the hourglass is instant, so it replaces nothing). Pip’s look changes while each power is active (flower, tint, bubble, car, and so on); timed powers **blink in the last ~2 seconds** before they run out.
- **Stuck on a question?** Every quiz (block, gate challenge, or boss) has a **Skip** button and **S** on the keyboard. Skipping gives you a fresh question and does not count that round toward challenge stars; skips are noted in the grown-ups log.
- **Wrong numbers never trap you.** Decoy bubbles are smaller to touch and are harmless while you are in the air (for example jumping over a hole).
- **Questions are read aloud** in English or Spanish. Press the speaker button, or **R**, to hear them again.
- **Different every run.** The level layout stays the same so kids can learn it, but the questions, `?` block contents and decoy number bubbles change every time. A run avoids repeating the previous run's questions.
- **English and Spanish**, switchable at any time. Works with **keyboard and touch**.
- No installs, accounts or tracking. Progress (unlocked levels, stars, coins) is saved only in the browser.

## Screenshots

| World map | A level |
|---|---|
| ![World map](docs/screenshots/01-world-map.png) | ![Bamboo Grove level](docs/screenshots/02-level.png) |

| Power-ups (flower and star) | "What comes after…?" |
|---|---|
| ![Power-ups](docs/screenshots/03-powerups.png) | ![Question](docs/screenshots/04-question.png) |

| Trace the number | "Which number is missing?" |
|---|---|
| ![Tracing](docs/screenshots/05-trace.png) | ![Missing number](docs/screenshots/06-missing.png) |

| Time's up (try again) | Mission clear |
|---|---|
| ![Time's up](docs/screenshots/07-timeup.png) | ![Mission clear](docs/screenshots/08-result.png) |

### World 2 and the bosses

| World 2 · Lava Realm | A lava level (tens) |
|---|---|
| ![World 2 map](docs/screenshots/11-world2-map.png) | ![Lava level](docs/screenshots/15-lava-level.png) |

| Fire Chicken | Boss question |
|---|---|
| ![Fire Chicken](docs/screenshots/12-boss-chicken.png) | ![Boss question](docs/screenshots/13-boss-question.png) |

| Crispy Fried Chicken (hot potatoes) | Lost all hearts: try again |
|---|---|
| ![Fried chicken boss](docs/screenshots/14-boss-fried.png) | ![Boss lost](docs/screenshots/20-boss-lost.png) |

| Several missing numbers | Put the numbers in order |
|---|---|
| ![Several missing](docs/screenshots/16-multi-missing.png) | ![Put in order](docs/screenshots/17-put-in-order.png) |

| Two-digit numbers: lift your finger between digits | Grown-ups page |
|---|---|
| ![Two-digit trace](docs/screenshots/19-trace-two-digits.png) | ![Grown-ups page](docs/screenshots/18-parent-report.png) |

## How to run

You need [Node.js](https://nodejs.org) 18 or newer. There is nothing to install: the game has no dependencies.

```sh
cd numja
npm start
```

Then open **http://localhost:3000** in a browser. The terminal also prints a "Same Wi-Fi" address, so you can play on a phone or tablet on the same network.

Change the port with the `PORT` variable:

```powershell
$env:PORT = 8080; npm start      # Windows PowerShell
```

```sh
PORT=8080 npm start              # macOS / Linux
```

**Don't want Node?** Any static file server works as long as it serves this folder, for example `python -m http.server 8000` and then open http://localhost:8000.

> **Why not just double-click `index.html`?** The game uses ES modules, and browsers block those on `file://` pages. It has to be served over `http://`.

**Putting it online:** the game is plain static files (`index.html`, `*.js`, `style.css`, `assets/`, `kits/`). Upload the folder to Netlify, GitHub Pages, Vercel or any web host. No build step is needed. You don't need to upload `server.mjs`, `package.json` or `docs/`. (Do upload `sw.js` and `manifest.webmanifest`: they make the game installable.)

**Install it as an app (PWA):** open the *https* address of the game, then on iPhone / iPad use Safari's Share button → **Add to Home Screen**; on Android use Chrome's **Install app**. It then opens full screen, works offline, and is played in landscape. Android locks landscape by itself; iPhone and iPad can't be locked by a web page, so the game shows a "turn your device sideways" screen (and pauses) while the device is upright. Installing needs https (or `localhost`), so it won't install from the plain `http://<ip>:3000` Wi-Fi address.

## How to play

### Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | ← → or **A** **D** | on-screen left / right buttons |
| Jump (with the **jetpack**: fly up) | **Space**, ↑ or **W** | jump button |
| Fly down (**jetpack** only) | ↓ or **S** | ▼ button (appears above jump while the jetpack is on) |
| Throw a shuriken (flower / ninja buddy) or an egg (boss); in the **piggy car**, **X** toggles headlights | **X**, **J** or **Shift** | throw button (lights in car) |
| Difficulty on the map | — | Easy / Normal / Hard chips under the world tabs |
| Pause | **Esc** or **P** | pause button (top right) |
| Hear the question again | **R** | speaker button |
| Skip / new question (no star for that round) | **S** | "Skip" button |
| Answer a multiple-choice question | **1**–**6** or click / tap | tap |
| Clear a tracing | **C** | "Clear" button |
| Switch world on the map | ↑ / ↓ or **Tab** | world tabs at the top |
| Mute / unmute | mute button (top) | mute button |

### A level, step by step

1. Collect the **number bubbles in the order shown** in the top-left panel ("Find: 1 2 3 4 5"). Wrong or decoy bubbles don't count.
2. Hit the **`?` blocks** from below, and answer the little question. A correct answer gives **+3 coins** and a **power-up** pops out of the block.
3. Stomp the enemies (oni, kappa, bats; in the Lava Realm also fire imps, magma slimes and flaming skulls) for a coin each. Spiked balls and the fire bubbles that leap out of the lava can't be stomped, so jump over them. Touching an enemy costs 5 seconds. In World 2, falling into the lava sends you back to the last checkpoint.
4. Reach the **gate / castle** to start the **number challenge**: tracing, counting, missing numbers, bigger or smaller, before or after (and in World 2 also several missing numbers, in between, and putting numbers in order).
5. Beat the clock to finish the level. **Time left over becomes bonus coins**, and you earn up to **3 stars** (fewer mistakes means more stars).
6. The last level of each world ends with a **boss fight** (see below).

### The fifteen levels

| # | Level | Numbers | Time | Enemies |
|---|---|---|---|---|
| **World 1 · Ninja Lands** | | | | |
| 1 | Bamboo Grove | 1–5 | 3:00 (+30 s on Easy) | oni |
| 2 | Pagoda Village | 6–10 | 3:10 | oni, kappa |
| 3 | Mount Fuji | 1–10 (includes **0** dot questions) | 3:50 | oni, kappa, bats |
| 4 | Sakura Night | 11–15 | 3:20 | kappa, bats, spiked balls |
| 5 | Ninja Castle | 1–15 | 4:00 | all of them, then the **Fire Chicken** |
| **World 2 · Lava Realm** | | | | |
| 6 | Ember Cave | 16–20 | 3:20 | fire imps, magma slimes |
| 7 | Magma Bridge | 21–25 | 3:30 | + flaming skulls |
| 8 | Tens Forest | 10, 20, 30, 40, 50 (counting in tens) | 3:30 | slimes, skulls, fire bubbles |
| 9 | Volcano Core | 26–35 | 4:10 | all four |
| 10 | Demon Castle | 41–50 | 4:20 | all four, then the **Crispy Fried Chicken** |
| **World 3 · Sky Kingdom** | | | | |
| 11 | Cloud Meadow | 51–55 | 3:20 | puffs, hawks |
| 12 | Rainbow Bridge | 55, 60, 65, 70, 75 (counting in fives) | 3:30 | puffs, hawks |
| 13 | Wind Canyon | 60, 70, 80, 90, 100 (counting in tens) | 3:40 | + zappers |
| 14 | Thunder Peaks | 76–85 | 4:10 | puffs, hawks, zappers |
| 15 | Storm Citadel | 91–100 | 4:20 | all three, then the **Thunderbird** |

Within a world, **any mission can be selected** from the map (stars show clears; a blue “!” marks a suggested next mission). World 2 opens after **all five World 1 missions** are cleared, and World 3 after all five World 2 missions.

**World 3 · Sky Kingdom** is a world of floating islands, cloud staircases, rainbow arcs and sky bridges (layouts adapted from the clouds-and-treetops stages of Super Mario Bros 3-3, 5-3 and 6-3 in TheVGLC). The pits are wide, so use the jetpack and spring shoes; falling just puts you back at the last cloud checkpoint (no heart lost). Numbers go up to **100**, and add/subtract questions stay within 100.

World 3 has two traps and a secret:

- **Rainbow bridges** (levels 12-15, more of them as you go on) open, **flicker** as a warning, then fade away for a while and come back. Cross while they are solid; if one closes under you, you fall back to the last cloud checkpoint and lose 5 seconds.
- **Secret rainbow slide** (one in every World 3 level): a **target block** waits at the end of the first block stretch. The `?` block just before it always gives the shuriken flower; hit the target with a star and a **rainbow door** appears. Inside, the pig slides along a **rolling rainbow** (gentle hills and dips, flat under each group of dots) by itself (left / right steer a little, jump hops) collecting coins that ride the rainbow between the groups (none hang over the dots). Touching a group of **evil dots** asks "how many?" with **20 seconds** to answer (1-20 dots). A right answer turns them all nice and smiling (+1 coin each); a wrong or late answer leaves them angry and the pig bounces back (a few coins fall out), so it can try again. The level clock is paused on the slide, and wrong counts never cost stars.
- Test hooks: `sendAction({type:'slide'})`, `{type:'secret'}`, `{type:'leave'}`, `{type:'bridgeclock', t}`.

### Game feel ("juice")

- The pig runs about 15% faster than before. Every action answers back: a pitched **coin ladder** (a chain of coins within ~1.3 s climbs a scale; every 5th is worth +1), star **sparkles** and rings, **screen shake** and a tiny **hit-stop** on stomps, hits, smashed bricks and boss hurts, landing dust with **squash and stretch**, footsteps, speed lines at full run, glowing coins and number bubbles, **chain stomps** that pay extra, a coin counter that pops and counts up, and a result screen that reveals the stars one by one and counts the coins.
- **Calm mode** (pause menu, or the grown-ups page) turns the shake, hit-stop, red vignette and big flashes down or off.
- Test hooks / internals: `FX` (shake, stop, vig), `addShake`, `hitStop`, `sparkle`, `puff`, `ring`, `coinFx`, `landFx`; the self-tests cover shake, hit-stop, calm mode, the coin combo and squash.

### The boss fights

- The boss arena has two ledges with **egg baskets** (each pickup gives **1 egg**, up to 3; baskets refill after a few seconds). Bosses **move and patrol**; Fried Chicken can hop toward you. The level clock is **paused**, so questions are never rushed.
- The **Fire Chicken** shoots fireballs along the ground (jump over them) or at head height (walk under them). The **Crispy Fried Chicken** lobs bouncing hot potatoes at you. The boss rears back just before it attacks.
- The **Thunderbird** (end of World 3) marks a spot with a flashing warning, then calls **lightning down the whole column** (step out of it!), and throws aimed feathers. Thrown back at it, a bolt becomes a lightning orb.
- When a boss attack (or the boss itself) touches you, a **boss question** appears. A right answer hurts the boss. A wrong answer costs **1 of your 3 hearts** and shows the right answer.
- You can also throw an **egg** (**X**) at the boss: each egg that hits counts as one hurt.
- **3–5 hurts** (answers and eggs together) defeat the boss depending on difficulty. If all hearts are gone, you retry the boss arena. Clearing all World 1 missions unlocks World 2; beating the Fried Chicken finishes the game.

### Question types

Counting dots · missing number · what comes after / before · bigger / smaller · **addition / subtraction** (from World 1 level 3 onward) · tracing a number (with the finger or mouse). **World 2** adds: several missing numbers in a row (tap the tiles in order), the number *between* two others, putting numbers *in order* (smallest first), and **adding three numbers**.

**Two-digit numbers:** trace one digit, lift your finger, then trace the next. The ink stays on screen and keeps adding up until the whole number is covered.

### The grown-ups page

Press **Grown-ups** on the title card or the map and solve the quick sum. The page shows:

- questions answered, % right on the first try, average time and last played;
- **by question type** (writing, counting, missing number, several missing, what comes after / before, in between, bigger / smaller, putting in order): number answered, first-try accuracy, **average time** and a status (*going great / getting there / needs practice*). A type also counts as needing practice if it is much slower than usual and not yet solid;
- **by number range** (1–5, 6–10, 11–15, 16–20, 21–30, 31–40, 41–50);
- the **individual numbers to practise**, plus **tips for home** for the question types that need work;
- **Print**, **Download CSV** and **Reset data** buttons.

Everything is stored only in this browser (`localStorage`, the last 800 answers). It never leaves the device.

## Developer notes

Plain JavaScript (ES modules) and Canvas 2D. There is no framework and no build step. Graphics are drawn in code (pixel-art sprites are generated at start-up) and music and sound effects are synthesised with the Web Audio API.

```
numja/
├─ index.html        title card and canvas
├─ style.css
├─ client.js         game loop, scenes, physics, HUD, input, audio, speech
├─ levels.js         the 10 levels, the boss arena and the procedural level builder
├─ quiz.js           question generators (count, missing, between, multi, order, ...)
├─ parent.js         the grown-ups page (progress report)
├─ art.js            procedural pixel art: ninja pig, enemies, bosses, themes, items
├─ i18n.js           all texts (English / Spanish) and the game name
├─ kits/SafeAudioKit.js
├─ assets/           icon and cover
├─ server.mjs        zero-dependency static server used by `npm start`
└─ docs/screenshots/
```

- **Rename the game:** change `GAME_NAME` in `i18n.js` and the `<title>` in `index.html`.
- **Add a language:** add a block to `STR` in `i18n.js`, extend `numWord` (number names 0–99) and add a button in `index.html`. Text boxes auto-fit to the text length.
- **Change a level:** edit `LEVELS` in `levels.js` (numbers, time, enemies, challenge types, `boss`, `blockKinds`).
- **Reset your own progress:** clear the site's data in the browser, or use "Reset data" on the grown-ups page (it only clears the learning log).

URL parameters for testing, for example `http://localhost:3000/?level=3&seed=5`:

| Parameter | Effect |
|---|---|
| `autostart` | skip the title card |
| `level=N` | jump straight into level N |
| `seed=N` | fixed run seed (same questions every time) |
| `speed=N` | run the game N times faster |
| `debug` | debug mode (no speech or sound) |

In the browser console, `window.__numja.runSelfTests()` runs layout, quiz and i18n checks; `window.__numja.sendAction({ type: '...' })` can jump to levels, bosses, set `difficulty`, `eggs`, `clear` progress, and more (see `doAction` in `client.js`).

## Troubleshooting

- **Blank page or "Failed to load module":** you opened `index.html` directly. Use `npm start` instead.
- **No sound:** browsers only allow audio after the first click, tap or key press. Press **Play** first, and check the mute button.
- **No voice:** reading aloud uses the browser's built-in voices. If your system has no English or Spanish voice installed, the questions are shown but not spoken.
- **Port already in use:** run it on another port with `PORT=8080`.

## Credits

Made with [OpenGame](https://github.com/nexu-io/opengame) (an AI game studio driven by a coding agent). Inspired by Kumon-style number worksheets for 6–7 year olds.

---

# Español

**Numja** (ahora con tres mundos, hasta el 100) es un juego de plataformas al estilo Mario para que niños y niñas de 6–7 años practiquen los **números del 1 al 50** (nivel 1º de Primaria / estilo Kumon).

![Pantalla de misión en español](docs/screenshots/09-es-hud.png)

- Corre, salta y aplasta enemigos en **dos mundos ninja** (diez niveles), recoge las burbujas con los números **en orden** y supera el reto final: **repasar** números, **contar** puntos, encontrar el número que **falta**, qué número va **antes o después**, y cuál es **mayor o menor**. El **Mundo 2 (Reino de Lava)** añade patrones más difíciles: **varios números que faltan**, el número **del medio** y **ordenar** números.
- **Dos jefes:** el **Pollo de Fuego** (fin del Mundo 1) y el **Pollo Frito Crujiente** (fin del Mundo 2, lanza patatas calientes). Cuando el jefe te golpea, respondes una pregunta: si aciertas, el jefe se debilita; si fallas, pierdes **1 de tus 3 corazones**. Con **3 golpes** (respuestas o **huevos** lanzados con **X**) el jefe cae. Al vencer al primero se desbloquea el Mundo 2.
- **Rincón de adultos** (botón "Adultos", tras una suma sencilla): tiempo medio por tipo de pregunta, aciertos por tipo y por rango de números, y qué conviene reforzar, con opción de imprimir, descargar CSV o borrar los datos. Todo se guarda solo en este dispositivo.
- **Fácil / Normal / Difícil** en el mapa (se guarda en el dispositivo). Difícil: preguntas más duras y jefes con más vida; Fácil: **+30 segundos** por nivel.
- **Sin vidas en los niveles:** tocar a un enemigo resta 5 segundos. Si se acaba el tiempo, puedes intentarlo otra vez.
- **Potenciadores** (varían por nivel): flor shuriken, superestrella, zapatos de resorte, imán, reloj de arena (+15 s), escudo, caja de pedos (flotar), amigo ninja (lanza estrellas) y en el Mundo 2 el **coche cerdito** (más rápido, embiste enemigos; **X** = luces).
- **Mundo 2** se desbloquea al superar **las 5 misiones del Mundo 1**; dentro de un mundo puedes elegir cualquier misión libremente.
- Las cestas de huevos dan **1 huevo** (máx. 3), no 3 de golpe.
- Las **preguntas se leen en voz alta** en español o inglés (botón del altavoz o tecla **R**).
- Cada partida cambia las preguntas, los bloques `?` y los números señuelo.
- Se juega con **teclado o pantalla táctil** y se puede cambiar de idioma en cualquier momento (**EN / ES** arriba a la derecha).

![Repasa el número](docs/screenshots/10-es-trace.png)

## Cómo ejecutarlo

Necesitas [Node.js](https://nodejs.org) 18 o superior. No hay que instalar nada.

```sh
cd numja
npm start
```

Abre **http://localhost:3000** en el navegador. En la terminal aparece también una dirección "Same Wi-Fi" para jugar desde un móvil o tablet conectado a la misma red.

Para usar otro puerto en Windows PowerShell: `$env:PORT = 8080; npm start`.

## Controles

| Acción | Teclado |
|---|---|
| Moverse | ← → o **A** **D** |
| Saltar | **Espacio**, ↑ o **W** |
| Lanzar shuriken (con la flor) | **X**, **J** o **Shift** |
| Pausa | **Esc** o **P** |
| Escuchar la pregunta otra vez | **R** |
| Responder | **1**, **2**, **3** o clic / toque |
| Borrar el trazo | **C** |
