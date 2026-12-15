const player = document.getElementById("player");
const gameArea = document.getElementById("gameArea");
const scoreText = document.getElementById("score");
const livesText = document.getElementById("livesCount");
const levelText = document.getElementById("level");
const laserBar = document.getElementById("laserBar");
const pauseScreen = document.getElementById("pauseScreen");
const gameOverScreen = document.getElementById("gameOver");
const startScreen = document.getElementById("startScreen");
const secretModal = document.getElementById("secretModal");
const secretText = document.getElementById("secretText");
const finalScoreText = document.getElementById("finalScore");
const planetDiv = document.getElementById("planet");

let score = 0;
let currentLevel = 1;
let lives = 3;
let laserEnergy = 100;
let laserRegenRate = 0.5;
let isGameOver = false;
let isPlaying = false;
let isPaused = false;
let speed = 3;
let gameLoopId;
let lastTime = 0, loopRunning = false, invulnUntil = -1, combo = 0;
let highScore = Number(localStorage.getItem("spaceHigh")) || 0;

// ---- Tuning ----
const FRAME_MS = 16.667;
const MAX_SPEED = 7;             // cap on base fall speed (px per frame at 60 fps)
const ALIEN_SPEED_BONUS = 1.5;   // aliens fall this much faster than the base speed
const DEBUG = new URLSearchParams(location.search).has("debug");   // open index.html?debug
let godMode = false;
let gameTime = 0;                // ms of un-paused play, used by the wave scheduler
let nextWaveAt = 0, spawnQueue = [], lastWave = "";

function speedForLevel(level) {
    return Math.min(MAX_SPEED, 3 + (level - 1) * 0.35);
}

const spaceFacts = [
    "A day on Venus is longer than a year on Venus.",
    "Space is completely silent.",
    "One million Earths could fit inside the Sun.",
    "The sunset on Mars appears blue.",
    "There are more stars in the universe than grains of sand on Earth.",
    "Neutron stars can spin at a rate of 600 rotations per second.",
    "The footprints on the Moon will be there for 100 million years.",
    "If two pieces of the same type of metal touch in space, they will bond and be permanently stuck together.",
    "The Moon is drifting away from Earth at a rate of 3.8 cm per year.",
    "There is a planet called 55 Cancri e that may be made of diamond.",
    "A light-year is the distance light travels in one year: about 6 trillion miles.",
    "The center of the Milky Way smells like raspberries and tastes like rum.",
    "Saturn is the only planet that could float in water.",
    "The Great Red Spot on Jupiter is a storm that has been raging for over 300 years.",
    "Olympus Mons on Mars is the tallest mountain in the solar system, 3 times taller than Everest.",
    "Pluto is smaller than the United States.",
    "There are more trees on Earth than stars in the Milky Way.",
    "The hottest planet is Venus, not Mercury.",
    "A full NASA space suit costs $12,000,000.",
    "The universe is estimated to be 13.8 billion years old.",
    "Black holes are not holes, but incredibly dense matter.",
    "Halley's Comet will pass Earth again in 2061.",
    "Enceladus, a moon of Saturn, reflects 90% of the Sun's light.",
    "The Whirlpool Galaxy was the first celestial object identified as being spiral.",
    "The Sun is a star at the center of our solar system.",
    "There are eight planets in our solar system: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune.",
    "Jupiter is the largest planet, about 11 times wider than Earth.",
    "Saturn is famous for its spectacular ring system made of ice and rock.",
    "Mercury is the closest planet to the Sun.",
    "Earth is the only planet known to support life.",
    "Mars is called the 'Red Planet' because of its reddish appearance caused by iron oxide.",
    "Venus rotates in the opposite direction to most planets.",
    "Neptune has the strongest winds in the solar system, reaching up to 1,200 miles per hour.",
    "Uranus is tilted on its side, making its seasons extremely long.",
    "The asteroid belt lies between Mars and Jupiter.",
    "Dwarf planets, like Pluto, are smaller than regular planets but still orbit the Sun.",
    "The moon is Earth's only natural satellite.",
    "The planet Mercury has no moons.",
    "Saturn's moon Titan has lakes of liquid methane and ethane.",
    "Stars are huge balls of burning gases, mostly hydrogen and helium.",
    "Our Sun is a medium-sized star called a yellow dwarf.",
    "The closest star to Earth, other than the Sun, is Proxima Centauri.",
    "Stars come in different colors depending on their temperature: blue, white, yellow, orange, and red.",
    "The universe contains billions of galaxies, each holding billions of stars.",
    "The Milky Way galaxy is the galaxy that contains our solar system.",
    "Some stars are much larger than the Sun; these are called supergiants.",
    "When stars run out of fuel, they can explode in a supernova.",
    "Black holes are formed when massive stars collapse under their own gravity.",
    "Light from the Sun takes about 8 minutes and 20 seconds to reach Earth.",
    "The closest galaxy to the Milky Way is the Andromeda Galaxy.",
    "There are stars that are so far away that their light takes millions of years to reach us.",
    "Neutron stars are incredibly dense remnants of supernova explosions.",
    "The brightest star in the night sky is Sirius.",
    "Some stars have planets orbiting them, called exoplanets.",
    "The oldest stars in the universe are over 13 billion years old.",
    "The universe is expanding, meaning galaxies are moving away from each other.",
    "The Hubble Space Telescope has helped us see distant galaxies in stunning detail.",
    "Stars can form in giant clouds of gas and dust called nebulae.",
    "The color of a star can tell us how hot it is.",
    "A solar eclipse happens when the Moon passes between the Sun and Earth.",
    "A lunar eclipse occurs when the Earth casts a shadow on the Moon.",
    "Meteor showers happen when Earth passes through debris left by comets.",
    "Comets are icy objects that develop tails when they get close to the Sun.",
    "The Northern Lights (Aurora Borealis) occur when particles from the Sun interact with Earth's atmosphere.",
    "The speed of light is about 186,282 miles per second.",
    "Space is a vacuum, meaning it has no air or atmosphere.",
    "The vacuum of space allows objects to move without air resistance.",
    "The Voyager spacecraft have traveled beyond our solar system.",
    "The Milky Way is moving through space at about 1.3 million miles per hour.",
    "Black holes can trap light, making them invisible.",
    "Wormholes are theoretical passages through space-time that could connect distant parts of the universe.",
    "The planet Mercury has a very thin atmosphere called an exosphere.",
    "Spacecraft can land on planets and moons to explore their surfaces.",
    "The James Webb Space Telescope will help us see even further into space.",
    "Space debris, like old satellites and rocket parts, orbits Earth.",
    "A day on Mercury lasts 176 Earth days.",
    "The Moon's gravity causes Earth's tides.",
    "The Sun's energy is generated by nuclear fusion in its core.",
    "The first human to walk on the Moon was Neil Armstrong in 1969.",
    "The Apollo 11 mission marked the first successful moon landing.",
    "Astronauts wear space suits that provide oxygen and protect them from the vacuum of space.",
    "The International Space Station orbits Earth about every 90 minutes.",
    "Astronauts on the ISS experience about 16 sunrises and sunsets each day.",
    "Space food is specially prepared to be lightweight and nutritious.",
    "The longest space mission by a NASA astronaut lasted over a year.",
    "Spacewalks are called extravehicular activities (EVAs).",
    "Robots and rovers help explore planets like Mars.",
    "The Mars rovers, like Curiosity and Perseverance, have been exploring the planet's surface.",
    "Space agencies plan to send humans to Mars in the future.",
    "The first satellite launched into space was Sputnik 1 in 1957.",
    "Space tourism is becoming a reality with private companies offering trips to space.",
    "The first space hotel is being planned for the future.",
    "Astronauts have to exercise regularly in space to stay healthy.",
    "Space stations have laboratories for conducting scientific experiments.",
    "Spacecraft use thrusters to change direction and speed.",
    "The Hubble Space Telescope has been in orbit since 1990.",
    "Space missions require precise calculations and planning.",
    "Space is dangerous, with hazards like radiation and micrometeoroids.",
    "The Sun makes up 99.86% of the mass in the solar system.",
    "The closest known black hole to Earth (Gaia BH1) is about 1,560 light-years away.",
    "Space smells like burnt steak, according to astronauts.",
    "The coldest known natural place in the universe is the Boomerang Nebula, at about 1 Kelvin (-272°C).",
    "There are planets with water, ice, and even lakes of liquid methane.",
    "The Earth's atmosphere protects us from most space debris.",
    "The largest asteroid, Ceres, is also classified as a dwarf planet.",
    "Some scientists believe there might be other universes beyond ours.",
    "The universe is constantly expanding, and this expansion is speeding up.",
    "The Milky Way and Andromeda galaxies will collide in about 4.5 billion years.",
    "The Sun will eventually become a white dwarf after burning out all its fuel.",
    "Space suits weigh about 280 pounds on Earth but feel weightless in space.",
    "The planet Uranus has a faint ring system."
];

const funnyFacts = [
    "ALT UNIVERSE: Gravity here runs on Tuesdays only; on Fridays everything just politely floats.",
    "ALT UNIVERSE: The local Sun is actually a giant heat lamp left on by a cosmic landlord.",
    "ALT UNIVERSE: All asteroids in this sector are legally required to have strawberry frosting and sprinkles.",
    "ALT UNIVERSE: Scientists confirmed the Moon here is 100% extra-sharp cheddar.",
    "ALT UNIVERSE: Light travels at 186,282 miles per second, unless it gets stuck behind a space duck.",
    "ALT UNIVERSE: Black holes don't crush matter here—they just misplace your left socks.",
    "ALT UNIVERSE: The local alien fleet communicates exclusively through aggressive kazoo solos.",
    "ALT UNIVERSE: Space toasters evolve naturally from abandoned Wi-Fi routers.",
    "ALT UNIVERSE: A giant cosmic cat bats stray comets across the Pizza Galaxy every 400 years.",
    "ALT UNIVERSE: Physicists here measure entire galaxies using a single standardized banana.",
    "ALT UNIVERSE: Wormholes are actually cosmic dryer vents connecting different laundry rooms.",
    "ALT UNIVERSE: The Sound of Silence here is interrupted every 90 minutes by a microwave beep."
];

const STAGES = [
    { score: 0, class: "planet-mercury", name: "MERCURY ORBIT" },
    { score: 1500, class: "planet-venus", name: "APPROACHING VENUS" },
    { score: 3000, class: "planet-earth", name: "EARTH FLYBY" },
    { score: 4500, class: "planet-moon", name: "LUNAR LANDING" },
    { score: 6000, class: "planet-mars", name: "MARS COLONY" },
    { score: 7500, class: "moon-phobos", name: "PHOBOS OUTPOST" },
    { score: 9000, class: "planet-jupiter", name: "JUPITER GIANT" },
    { score: 10500, class: "moon-io", name: "IO VOLCANOES" },
    { score: 12000, class: "moon-europa", name: "EUROPA ICE" },
    { score: 13500, class: "planet-saturn", name: "SATURN RINGS" },
    { score: 15000, class: "moon-titan", name: "TITAN HAZE" },
    { score: 16500, class: "planet-uranus", name: "URANUS ICE" },
    { score: 18000, class: "planet-neptune", name: "NEPTUNE WINDS" },
    { score: 19500, class: "moon-triton", name: "TRITON GEYSERS" },
    { score: 21000, class: "planet-pluto", name: "PLUTO OUTPOST" },
    { score: 22500, class: "moon-charon", name: "CHARON SHADOW" },
    { score: 24000, class: "planet-nebula", name: "LEAVING SOLAR SYSTEM" },
    // Deep Cosmos (After Level 34 / score >= 34000)
    { score: 34000, class: "planet-rogue", name: "ROGUE PLANET" },
    { score: 35500, class: "planet-binary", name: "BINARY STAR SYSTEM" },
    { score: 37000, class: "planet-neutron", name: "NEUTRON STAR PULSAR" },
    { score: 38500, class: "planet-blackhole", name: "BLACK HOLE HORIZON" },
    { score: 40000, class: "planet-tripping", name: "INTO THE BLACK HOLE...", mode: "mode-tripping", sound: "warp" },
    { score: 41500, class: "planet-wormhole", name: "THROUGH THE WORMHOLE!", mode: "mode-wormhole", sound: "warp" },
    { score: 43000, class: "alt-duck", name: "ALT UNIVERSE: SPACE DUCK!", mode: "mode-funny", sound: "boing" },
    { score: 44500, class: "alt-pizza", name: "PIZZA GALAXY", mode: "mode-funny" },
    { score: 46000, class: "alt-cat", name: "COSMIC CAT OVERLORD", mode: "mode-funny" },
    { score: 47500, class: "alt-banana", name: "BANANA FOR SCALE NEBULA", mode: "mode-funny" },
    { score: 49000, class: "alt-toiletpaper", name: "THE SILLY INFINITE BEYOND", mode: "mode-funny" }
];

// Audio Context
const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContext();

function playSound(type) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.3);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
    } else if (type === 'powerup') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.linearRampToValueAtTime(800, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
    } else if (type === 'secret') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.linearRampToValueAtTime(600, now + 0.2);
        osc.frequency.linearRampToValueAtTime(1000, now + 0.4);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.6);
    } else if (type === 'laser') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
    } else if (type === 'explosion') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.exponentialRampToValueAtTime(10, now + 0.3);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
    } else if (type === 'warp') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 0.45);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.85);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);
        osc.start(now);
        osc.stop(now + 0.9);
    } else if (type === 'boing') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.32);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.5);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
        osc.start(now);
        osc.stop(now + 0.55);
    }
}

let keys = {};
document.addEventListener("keydown", e => {
    keys[e.key] = true;
    if (e.code === "Space") { e.preventDefault(); fireLaser(); }
    if (e.key === "Escape" || e.key === "p" || e.key === "P") togglePause();
    if (DEBUG && isPlaying && !isPaused) {
        if (e.key === "]") { score += 1500; showZoneNotification("DEBUG +1500"); }
        if (e.key === "}") { score += 10000; showZoneNotification("DEBUG +10000"); }
        if (e.key === "g" || e.key === "G") {
            godMode = !godMode;
            showZoneNotification("GOD MODE " + (godMode ? "ON" : "OFF"));
        }
    }
});
window.addEventListener("blur", () => {
    keys = {};
    if (isPlaying && !isPaused && secretModal.classList.contains("hidden")) togglePause();
});
document.addEventListener("keyup", e => keys[e.key] = false);

// Touch controls
gameArea.addEventListener("touchmove", e => {
    if (e.target.id === "mobileFireBtn") return;
    e.preventDefault();
    const rect = gameArea.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left - 25;
    player.style.left = Math.max(0, Math.min(x, gameArea.clientWidth - 50)) + "px";
}, { passive: false });

const fireBtn = document.getElementById("mobileFireBtn");
if (fireBtn) {
    fireBtn.addEventListener("touchstart", e => { e.preventDefault(); fireLaser(); });
    fireBtn.addEventListener("click", fireLaser);
}

function movePlayer(dt) {
    let left = parseFloat(window.getComputedStyle(player).left);
    const gameWidth = gameArea.clientWidth;

    if (keys["ArrowLeft"] && left > 0) {
        left = Math.max(0, left - 12 * dt);
        player.style.left = left + "px";
    }
    if (keys["ArrowRight"] && left < (gameWidth - 50)) {
        left = Math.min(gameWidth - 50, left + 12 * dt);
        player.style.left = left + "px";
    }
}

// ---------- Entities & waves ----------
function createEntity(opts = {}) {
    if (!isPlaying || isPaused) return;

    const type = opts.type || "asteroid";
    const entity = document.createElement("div");
    entity.classList.add("entity", type);
    entity.dataset.type = type;

    const maxX = gameArea.clientWidth - 50;
    const x = opts.x !== undefined ? opts.x : Math.random() * maxX;
    entity.style.top = "-50px";
    entity.style.left = Math.max(0, Math.min(maxX, x)) + "px";

    if (type === "asteroid") {
        entity.style.transform = `rotate(${Math.random() * 360}deg)`;
        entity.dataset.rotationSpeed = (Math.random() - 0.5) * 10;
    } else {
        entity.dataset.rotationSpeed = 0;
    }

    // Wave pieces pass drift: 0 so formations and gaps keep their shape.
    entity.dataset.drift = opts.drift !== undefined ? opts.drift : (Math.random() < 0.5 ? -1 : 1);
    entity.dataset.speedMod = type === "alien" ? ALIEN_SPEED_BONUS : 0;

    gameArea.appendChild(entity);
}

const rnd = (a, b) => a + Math.random() * (b - a);
const fieldWidth = () => gameArea.clientWidth - 50;   // max "left" for a 50px sprite
// Delay (ms) that corresponds to a vertical distance in px at the current fall speed
const pxToMs = (px, extraSpeed = 0) => px / ((speed + extraSpeed) / FRAME_MS);

function queueSpawn(delayMs, opts) {
    spawnQueue.push({ at: gameTime + delayMs, opts });
}

// Each wave builder queues its spawns and returns the delay (ms) of its last spawn.

function waveScatter() {                       // loose random rocks (and ships later)
    const count = Math.min(8, 3 + Math.floor(currentLevel / 2));
    let t = 0;
    for (let i = 0; i < count; i++) {
        const type = currentLevel >= 3 && Math.random() < 0.25 ? "ship" : "asteroid";
        queueSpawn(t, { type, x: rnd(0, fieldWidth()) });
        if (i < count - 1) t += rnd(250, 450);
    }
    return t;
}

function waveStream() {                        // a column of rocks in one lane
    const x = rnd(0, fieldWidth());
    const count = 3 + Math.min(3, Math.floor(currentLevel / 3));
    const step = pxToMs(120);
    for (let i = 0; i < count; i++) {
        queueSpawn(i * step, { type: "asteroid", x: x + rnd(-15, 15), drift: 0 });
    }
    return (count - 1) * step;
}

function waveVee() {                           // V-formation, tip leads
    const W = fieldWidth();
    const spread = Math.min(90, W / 8);
    const cx = rnd(spread * 2, W - spread * 2);
    const type = currentLevel >= 4 ? "ship" : "asteroid";
    let last = 0;
    for (let i = -2; i <= 2; i++) {
        const t = Math.abs(i) * pxToMs(70);
        queueSpawn(t, { type, x: cx + i * spread, drift: 0 });
        last = Math.max(last, t);
    }
    return last;
}

function waveAlienRow() {                      // aliens sweeping across in a line
    const W = fieldWidth();
    const margin = 40;
    const maxCount = Math.max(3, Math.floor((W - margin * 2) / 120) + 1);   // keep gaps passable on narrow screens
    const count = Math.min(maxCount, 3 + Math.min(2, Math.floor(currentLevel / 4)));
    const rows = currentLevel >= 6 ? 2 : 1;
    const slot = (W - margin * 2) / (count - 1);
    let last = 0;
    for (let r = 0; r < rows; r++) {
        const t = r * pxToMs(160, ALIEN_SPEED_BONUS);
        for (let i = 0; i < count; i++) queueSpawn(t, { type: "alien", x: margin + i * slot });
        last = t;
    }
    return last;
}

function waveGapWall() {                       // full-width wall with one gap (or shoot through it)
    const W = fieldWidth();
    const gap = Math.max(170, 250 - currentLevel * 6);
    const gapX = rnd(30, Math.max(31, W - gap - 30));
    const step = 62;
    for (let x = 0; ; x += step) {
        const px = Math.min(x, W);
        if (!(px + 50 > gapX && px < gapX + gap)) {
            queueSpawn(0, { type: "asteroid", x: px, drift: 0 });
        }
        if (x >= W) break;
    }
    return 0;
}

function waveTunnel() {                        // winding corridor between two rock walls
    const W = fieldWidth();
    const half = 100;                          // corridor is ~200px wide
    const amp = Math.min(W * 0.28, 230);
    const phase = rnd(0, Math.PI * 2);
    const rows = 8 + Math.min(4, Math.floor(currentLevel / 3));
    const step = pxToMs(95);
    for (let i = 0; i < rows; i++) {
        const cx = W / 2 + 25 + Math.sin(i * 0.45 + phase) * amp;   // corridor centre
        queueSpawn(i * step, { type: "asteroid", x: cx - half - 50, drift: 0 });
        queueSpawn(i * step, { type: "asteroid", x: cx + half, drift: 0 });
    }
    return (rows - 1) * step;
}

const WAVES = [
    { name: "scatter",  minLevel: 1, build: waveScatter },
    { name: "stream",   minLevel: 1, build: waveStream },
    { name: "vee",      minLevel: 2, build: waveVee },
    { name: "alienRow", minLevel: 3, build: waveAlienRow },
    { name: "gapWall",  minLevel: 5, build: waveGapWall },
    { name: "tunnel",   minLevel: 7, build: waveTunnel }
];

function maybeQueuePickup(delayMs) {
    const drinkChance = lives <= 2 ? 0.5 : lives < 5 ? 0.25 : 0.1;
    const scrollChance = 0.3;
    const r = Math.random();
    let type = null;
    if (r < drinkChance) type = "energy-drink";
    else if (r < drinkChance + scrollChance) type = "scroll";
    if (type) queueSpawn(delayMs, { type, x: rnd(0, fieldWidth()), drift: 0 });
}

function startWave() {
    const unlocked = WAVES.filter(w => currentLevel >= w.minLevel);
    let pool = unlocked.filter(w => w.name !== lastWave);
    if (!pool.length) pool = unlocked;
    const wave = pool[Math.floor(Math.random() * pool.length)];
    lastWave = wave.name;

    const duration = wave.build();
    // Breather between waves is measured in pixels, so it feels the same at any speed
    const breather = pxToMs(Math.max(220, 420 - currentLevel * 12));
    maybeQueuePickup(duration + breather / 2);
    spawnQueue.sort((a, b) => a.at - b.at);
    nextWaveAt = gameTime + duration + breather;
}

function updateSpawner() {
    while (spawnQueue.length && spawnQueue[0].at <= gameTime) {
        createEntity(spawnQueue.shift().opts);
    }
    if (!spawnQueue.length && gameTime >= nextWaveAt) startWave();
}

function checkCollision(a, b) {
    let ar = a.getBoundingClientRect();
    let br = b.getBoundingClientRect();
    const padding = 10;
    return !(ar.right < br.left + padding ||
        ar.left > br.right - padding ||
        ar.bottom < br.top + padding ||
        ar.top > br.bottom - padding);
}

function fireLaser() {
    if (!isPlaying || isPaused || isGameOver) return;
    if (laserEnergy >= 20) {
        laserEnergy -= 20;
        updateLaserBar();
        playSound('laser');
        
        let laser = document.createElement("div");
        laser.classList.add("laser");
        laser.dataset.type = "laser";
        
        let playerLeft = parseFloat(window.getComputedStyle(player).left);
        laser.style.left = (playerLeft + 23) + "px"; // center of player
        laser.style.bottom = "70px"; // just above player
        
        gameArea.appendChild(laser);
    }
}

function updateLaserBar() {
    laserBar.style.width = laserEnergy + "%";
}

function shakeScreen() {
    gameArea.parentElement.classList.remove("shake");
    void gameArea.parentElement.offsetWidth; // trigger reflow
    gameArea.parentElement.classList.add("shake");
}

function spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
        const p = document.createElement("div");
        p.className = "particle";
        const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 50;
        p.style.left = x + "px"; p.style.top = y + "px"; p.style.background = color;
        p.style.setProperty("--dx", Math.cos(a) * d + "px");
        p.style.setProperty("--dy", Math.sin(a) * d + "px");
        gameArea.appendChild(p);
        setTimeout(() => p.remove(), 500);
    }
}
const hitColors = { asteroid: "#aaa", alien: "#ff2bd6", ship: "#ff8a3d" };
const altHitColors = { asteroid: "#ff85d0", alien: "#ffe45e", ship: "#7af5ff" };

function createExplosion(left, top) {
    let exp = document.createElement("div");
    exp.classList.add("explosion");
    exp.style.left = left;
    exp.style.top = top;
    gameArea.appendChild(exp);
    shakeScreen();
    setTimeout(() => exp.remove(), 300);
}

function startLoop() {
    if (loopRunning) return;
    loopRunning = true;
    lastTime = performance.now();
    gameLoopId = requestAnimationFrame(gameLoop);
}

function togglePause() {
    if (!isPlaying || isGameOver) return;
    if (!secretModal.classList.contains("hidden")) return;   // fact modal has its own button
    isPaused = !isPaused;
    if (isPaused) {
        pauseScreen.classList.remove("hidden");
    } else {
        pauseScreen.classList.add("hidden");
        startLoop();
    }
}

function gameLoop(now) {
    if (isGameOver || !isPlaying || isPaused) { loopRunning = false; return; }
    const dt = Math.max(0, Math.min((now - lastTime) / 16.667, 3));
    lastTime = now;

    movePlayer(dt);

    score += dt;
    scoreText.textContent = "SCORE: " + Math.floor(score);

    const newLevel = Math.floor(score / 1000) + 1;
    if (newLevel > currentLevel) {
        currentLevel = newLevel;
        levelText.textContent = "LEVEL: " + currentLevel;
        speed = speedForLevel(currentLevel);
        showZoneNotification("LEVEL " + currentLevel);

        const stars = document.getElementById("stars");
        if (stars) {
            stars.classList.add("hyperdrive");
            setTimeout(() => stars.classList.remove("hyperdrive"), 2000);
        }
    }

    gameTime += dt * FRAME_MS;
    updateSpawner();
    if (gameTime > invulnUntil) player.classList.remove("invuln");

    if (laserEnergy < 100) {
        laserEnergy = Math.min(100, laserEnergy + laserRegenRate * dt);
        updateLaserBar();
    }

    // Solar System & Deep Cosmos Tour Logic
    if (planetDiv) {
        let currentStage = STAGES[0];
        for (let i = STAGES.length - 1; i >= 0; i--) {
            if (score >= STAGES[i].score) {
                currentStage = STAGES[i];
                break;
            }
        }

        if (!planetDiv.classList.contains(currentStage.class)) {
            planetDiv.className = currentStage.class;
            gameArea.classList.remove("mode-tripping", "mode-wormhole", "mode-funny");
            if (currentStage.mode) gameArea.classList.add(currentStage.mode);
            if (currentStage.sound) playSound(currentStage.sound);
            if (currentStage.mode === "mode-tripping" || currentStage.mode === "mode-wormhole") {
                const stars = document.getElementById("stars");
                if (stars) {
                    stars.classList.add("hyperdrive");
                    setTimeout(() => stars.classList.remove("hyperdrive"), 2500);
                }
            }
            showZoneNotification(currentStage.name);
            planetDiv.style.bottom = "-300px";
            setTimeout(() => planetDiv.style.bottom = "-100px", 50);
        }
    }

    let lasers = document.querySelectorAll(".laser");
    lasers.forEach(l => {
        const bottom = parseFloat(l.style.bottom);
        l.style.bottom = (bottom + 15 * dt) + "px";
        if (bottom > gameArea.clientHeight) l.remove();
    });

    let entities = document.querySelectorAll(".entity");
    entities.forEach(e => {
        if (e.dataset.type === "laser") return; // skip processing laser in entity loop

        const type = e.dataset.type;
        const top = parseFloat(e.style.top) + (speed + Number(e.dataset.speedMod)) * dt;
        e.style.top = top + "px";

        let left = parseFloat(e.style.left);
        left += type === "alien" ? Math.sin(top / 30) * 5 * dt : Number(e.dataset.drift) * dt;
        left = Math.max(0, Math.min(left, gameArea.clientWidth - 50));
        e.style.left = left + "px";

        const rs = Number(e.dataset.rotationSpeed);
        if (rs !== 0) {
            const rot = parseFloat(e.style.transform.replace("rotate(", "")) || 0;
            e.style.transform = `rotate(${rot + rs * dt}deg)`;
        }

        // Check laser hits
        lasers.forEach(l => {
            if (!l.parentNode || !e.parentNode) return;
            if (checkCollision(l, e)) {
                if (e.dataset.type === "asteroid" || e.dataset.type === "alien" || e.dataset.type === "ship") {
                    createExplosion(e.style.left, e.style.top);
                    playSound('explosion');
                    combo++;
                    score += 50 * Math.min(combo, 5);
                    const palette = gameArea.classList.contains("mode-funny") ? altHitColors : hitColors;
                    spawnParticles(parseFloat(e.style.left) + 25, parseFloat(e.style.top) + 25, palette[e.dataset.type]);
                    e.remove();
                    l.remove();
                }
            }
        });

        // Player collision
        if (e.parentNode && checkCollision(e, player)) {
            if (type === "asteroid" || type === "alien" || type === "ship") {
                if (!godMode && gameTime > invulnUntil) {
                    invulnUntil = gameTime + 1500;
                    playSound("hit");
                    shakeScreen();
                    lives--;
                    combo = 0;
                    livesText.textContent = lives;
                    player.classList.add("invuln");
                    if (lives <= 0) endGame();
                }
            } else if (type === "energy-drink") {
                playSound("powerup");
                if (lives < 5) lives++; else score += 200;
                livesText.textContent = lives;
            } else if (type === "scroll") {
                playSound("secret");
                showSecret();
            }
            e.remove();
        }

        if (top > gameArea.clientHeight) e.remove();
    });

    gameLoopId = requestAnimationFrame(gameLoop);
}

function showZoneNotification(text) {
    const note = document.createElement("div");
    note.textContent = text;
    note.style.position = "absolute";
    note.style.top = "20%";
    note.style.width = "100%";
    note.style.textAlign = "center";
    note.style.color = "#00f3ff";
    note.style.fontFamily = "'Orbitron', sans-serif";
    note.style.fontSize = "24px";
    note.style.textShadow = "0 0 10px #00f3ff";
    note.style.opacity = "0";
    note.style.transition = "opacity 0.5s";
    note.style.zIndex = "50";

    gameArea.appendChild(note);

    // Fade in
    requestAnimationFrame(() => note.style.opacity = "1");

    // Fade out and remove
    setTimeout(() => {
        note.style.opacity = "0";
        setTimeout(() => note.remove(), 500);
    }, 2000);
}

let factBag = [];
let funnyBag = [];
const seen = new Set(
    JSON.parse(localStorage.getItem("factsSeen") || "[]")
        .filter(i => Number.isInteger(i) && i >= 0 && i < spaceFacts.length)
);

function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function showSecret() {
    isPaused = true;
    if (gameArea.classList.contains("mode-funny")) {
        if (!funnyBag.length) funnyBag = shuffle(funnyFacts.map((_, i) => i));
        const idx = funnyBag.pop();
        secretText.textContent = funnyFacts[idx];
    } else {
        if (!factBag.length) factBag = shuffle(spaceFacts.map((_, i) => i));
        const idx = factBag.pop();
        seen.add(idx);
        localStorage.setItem("factsSeen", JSON.stringify([...seen]));
        secretText.textContent = `${spaceFacts[idx]} (${seen.size}/${spaceFacts.length} discovered)`;
    }
    secretModal.classList.remove("hidden");
}

function closeSecret() {
    secretModal.classList.add("hidden");
    isPaused = false;
    startLoop();
}

function startGame() {
    startScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");
    secretModal.classList.add("hidden");
    pauseScreen.classList.add("hidden");
    isPlaying = true;
    isGameOver = false;
    isPaused = false;
    score = 0;
    currentLevel = 1;
    lives = 3;
    speed = speedForLevel(1);
    laserEnergy = 100;
    updateLaserBar();
    scoreText.textContent = "SCORE: 0";
    levelText.textContent = "LEVEL: 1";
    livesText.textContent = "3";

    player.style.left = (gameArea.clientWidth / 2 - 25) + "px";
    player.classList.remove("invuln");
    gameArea.classList.remove("mode-tripping", "mode-wormhole", "mode-funny");
    if (planetDiv) planetDiv.className = "";

    document.querySelectorAll(".entity, .laser, .particle").forEach(e => e.remove());

    if (audioCtx.state === 'suspended') audioCtx.resume();

    cancelAnimationFrame(gameLoopId);
    loopRunning = false;
    gameTime = 0;
    nextWaveAt = 600;          // short grace period before the first wave
    spawnQueue = [];
    lastWave = "";
    godMode = false;
    invulnUntil = -1;
    combo = 0;
    startLoop();
}

function endGame() {
    isGameOver = true;
    isPlaying = false;
    loopRunning = false;
    cancelAnimationFrame(gameLoopId);
    gameOverScreen.classList.remove("hidden");
    const finalScore = Math.floor(score);
    if (finalScore > highScore) {
        highScore = finalScore;
        localStorage.setItem("spaceHigh", highScore);
    }
    finalScoreText.textContent = `Score: ${finalScore}  |  Best: ${highScore}`;
}

function restartGame() {
    startGame();
}

function exitGame() {
    isGameOver = true;
    isPlaying = false;
    isPaused = false;
    loopRunning = false;
    cancelAnimationFrame(gameLoopId);
    gameOverScreen.classList.add("hidden");
    secretModal.classList.add("hidden");
    pauseScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");
    gameArea.classList.remove("mode-tripping", "mode-wormhole", "mode-funny");
    if (planetDiv) planetDiv.className = "";
    document.querySelectorAll(".entity, .laser, .particle").forEach(e => e.remove());
}

// Initial setup
player.style.left = "375px";
