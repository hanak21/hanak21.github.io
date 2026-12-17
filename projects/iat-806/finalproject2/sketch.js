let classifier;
let started = false;
let x, y;
let gameOver = false;
let lastMove = 0;
let label = "listening...";
let obstacles;
let fireflyImg;
let lastCommand = "";
let lastCommandTime = 0;
let frogImg;
let won = false;
let dots;
let sparkleSound;

const STEP = 40;
const R = 10;
const START_X = 60;
const START_Y = 460;


let powerUpImg;
const SHIELD_MS = 5000;

let powerUps = [];
let powerUpAppearAt = [0, 0];
let powerUpHideAt = [0, 0];
const POWERUP_SPOTS = [[300, 180], [340, 380]];
const POWERUP_EVERY = 7000;
const POWERUP_LASTS = 5000;


const WALLS = [
  [0, 0, 560, 40], [600, 0, 40, 40], [0, 0, 40, 480], [600, 40, 40, 440],
  [0, 440, 40, 40], [80, 440, 560, 40],
  [160, 40, 40, 40], [400, 40, 40, 40], [80, 80, 40, 120], [200, 80, 120, 40],
  [240, 80, 40, 80], [360, 80, 40, 40], [440, 80, 80, 40], [520, 80, 40, 80],
  [360, 120, 40, 40], [120, 160, 160, 40], [320, 160, 40, 40], [360, 160, 120, 40],
  [40, 240, 200, 40], [280, 240, 40, 40], [360, 240, 40, 40], [440, 240, 160, 40],
  [80, 320, 40, 80], [160, 320, 160, 40], [360, 320, 200, 40], [160, 360, 40, 40],
  [280, 360, 40, 80], [320, 400, 200, 40],
];

const BUTTON = { x: 240, y: 280, w: 160, h: 50 };

function preload() {
  classifier = ml5.soundClassifier("SpeechCommands18w", { probabilityThreshold: 0.7 });
  fireflyImg = loadImage("firefly.jpg");
  frogImg = loadImage("frog.jpg");
  sparkleSound = new Audio("sparkle.mp3");
  powerUpImg = loadImage("powerup.png");
}

function setup() {
createCanvas(640, 480).parent("game");
  resetGame();
  lastWord = "";
  obstacles = new ObstacleManager([[140, 120], [380, 220], [300, 300]], 30);
  dots = new FlickerDots(WALLS, 60);
  started = true;
 powerUps = POWERUP_SPOTS.map(([px, py]) => new PowerUp(px, py, 30));
resetPowerUps();

classifier.classifyStart(gotResult);
powerUpAppearAt = millis() + 2000;
}

function resetGame() {
  x = START_X;
  y = START_Y;
  gameOver = false;
  lastMove = millis();
  lastCommand = "";
  won = false;
shieldUntil = 0;
if (powerUps.length) resetPowerUps();
}

function mousePressed() {
 if (gameOver || won) {
  const inButton =
    mouseX > BUTTON.x && mouseX < BUTTON.x + BUTTON.w &&
    mouseY > BUTTON.y && mouseY < BUTTON.y + BUTTON.h;
  if (inButton) resetGame();
  return;
}
  if (started) return;
  started = true;
  classifier.classifyStart(gotResult);
  label = "listening...";
}

function gotResult(results) {
  const word = results[0].label;
  label = word;

  if (gameOver) return;

  let dx = 0, dy = 0;
  if (word === "up") dy = -STEP;
  else if (word === "down") dy = STEP;
  else if (word === "left") dx = -STEP;
  else if (word === "right") dx = STEP;
  else return;


  if (word === lastCommand && millis() - lastCommandTime < 1000) return;
  lastCommand = word;
  lastCommandTime = millis();

  x = constrain(x + dx, R, width - R);
  y = constrain(y + dy, R, height - R);
  playSparkle();

if (touchesWall(x, y) || (!isShielded() && obstacles.hits(x, y, R))) {
  gameOver = true;
} else if (y < 40) {
  won = true;
}
}

function touchesWall(cx, cy) {
  for (const [wx, wy, ww, wh] of WALLS) {
    if (cx + R > wx && cx - R < wx + ww && cy + R > wy && cy - R < wy + wh) {
      return true;
    }
  }
  return false;
}

function draw() {
  background(0,191,255);
  noStroke();


  fill(0,49,83);
  for (const [wx, wy, ww, wh] of WALLS) rect(wx, wy, ww, wh);
  dots.show();
  drawFlag();

if (!gameOver && !won) {
  obstacles.update();
  updatePowerUps();
  if (!isShielded() && obstacles.hits(x, y, R)) gameOver = true;
}
obstacles.show();
powerUps.forEach((p) => p.show()); 


  imageMode(CENTER);
image(fireflyImg, x, y, 30, 30);

if (isShielded()) {
  noFill();
  stroke(120, 220, 255, 220);
  strokeWeight(3);
  circle(x, y, 44);
  noStroke();
}

  fill(255);
  textSize(14);
  textAlign(LEFT, BASELINE);
  text(label, 50, 462);

if (gameOver) drawOverlay("GAME OVER", "Start Again");
if (won) drawOverlay("Congratulations,\nyou win!", "Play Again");
if (!gameOver && !won) {
  obstacles.update();


  if (millis() > powerUpAppearAt) {
    powerUp.appear();
    powerUpHideAt = millis() + POWERUP_LASTS;
    powerUpAppearAt = millis() + POWERUP_EVERY;
  }


  if (powerUp.visible && millis() > powerUpHideAt) powerUp.disappear();


  if (powerUp.hits(x, y, R)) {
    powerUp.disappear();
    shieldUntil = millis() + SHIELD_MS;
  }

  if (!isShielded() && obstacles.hits(x, y, R)) gameOver = true;
}
obstacles.show();
powerUp.show();


}

function drawOverlay(title, buttonText) {
  fill(0, 180);
  rect(0, 0, width, height);

  fill(255);
  textAlign(CENTER, CENTER);
  textSize(44);
  text(title, width / 2, 190);

  const hover =
    mouseX > BUTTON.x && mouseX < BUTTON.x + BUTTON.w &&
    mouseY > BUTTON.y && mouseY < BUTTON.y + BUTTON.h;
  fill(hover ? color(255, 220, 80) : color(255, 200, 0));
  rect(BUTTON.x, BUTTON.y, BUTTON.w, BUTTON.h, 8);

  fill(0);
  textSize(24);
  text(buttonText, BUTTON.x + BUTTON.w / 2, BUTTON.y + BUTTON.h / 2);
}

function playSparkle() {
  sparkleSound.currentTime = 0; // restart so rapid moves still play
  sparkleSound.play().catch(() => {});
}

function drawFlag() {
  stroke(240, 230, 200);
  strokeWeight(3);
  line(568, 38, 568, 4);
  noStroke();
  fill(255, 60, 60);
  triangle(568, 4, 594, 12, 568, 20);
  fill(255, 215, 0);
  circle(568, 4, 6);
}

function isShielded() {
  return millis() < shieldUntil;
}

function resetPowerUps() {
  powerUps.forEach((p) => p.disappear());
  powerUpAppearAt = [millis() + 2000, millis() + 5500];
  powerUpHideAt = [0, 0];
}

function updatePowerUps() {
  for (let i = 0; i < powerUps.length; i++) {
    const p = powerUps[i];

    if (millis() > powerUpAppearAt[i]) {
      p.appear();
      powerUpHideAt[i] = millis() + POWERUP_LASTS;
      powerUpAppearAt[i] = millis() + POWERUP_EVERY;
    }
    if (p.visible && millis() > powerUpHideAt[i]) p.disappear();

    if (p.hits(x, y, R)) {
      p.disappear();
      shieldUntil = millis() + SHIELD_MS;
    }
  }
}