const STATES = {
  wandering: "wandering",
  chasing: "chasing",
  fleeing: "fleeing",
  // IDEA 1 (a new state): creatures that just escaped get dizzy for a moment
  dizzy: "dizzy",
};

let creatures = [];
let enemy;

// IDEA 2 (react to something else): a piece of food you can drop with "f".
// null means no food on the canvas yet.
let food = null;

function setup() {
  let canvas = createCanvas(600, 400);
  canvas.parent("sketch-holder"); // put the canvas inside <div id="sketch-holder">

  enemy = new Ball();
  for (let i = 0; i < 20; i++) {
    creatures.push(
      new Creature(random(width), random(height), randomPersonality()),
    );
  }
}

function draw() {
  background(240);

  // IDEA 2: draw the food before the creatures so they can crawl over it
  if (food !== null) {
    noStroke();
    fill(80, 190, 90); // green
    circle(food.x, food.y, 18);
    fill(40, 120, 50);
    circle(food.x - 4, food.y - 3, 6); // a little highlight so it reads as food
  }

  // IDEA 2: every creature picks its own target. The food wins only when
  // it is closer than the mouse, so hungry ones break off and go eat.
  let mouse = { x: mouseX, y: mouseY };

  for (let c of creatures) {
    let target = mouse;
    if (
      food !== null &&
      dist(c.x, c.y, food.x, food.y) < dist(c.x, c.y, mouse.x, mouse.y)
    ) {
      target = food;
    }
    c.update(target);
    c.show(target);
  }


  noStroke();
  fill(0);
  textSize(12);
  text(
    "move the mouse near them · click to scare them · press f to drop food",
    10,
    20,
  );
}

function mousePressed() {
  for (let c of creatures) {
    if (dist(c.x, c.y, mouseX, mouseY) < 150) {
      c.state = STATES.fleeing;
    }
  }
}

// IDEA 2: pressing "f" drops food wherever the mouse is.
// Dropping again moves the same food, so the canvas doesn't fill up.
function keyPressed() {
  if (key === "f") {
    food = { x: mouseX, y: mouseY };
  }
}

class Creature {
  constructor(x, y, personality) {
    this.x = x;
    this.y = y;
    this.personality = personality; 
    this.state = STATES.wandering;
  }

  update(target) {
    let d = dist(this.x, this.y, target.x, target.y);

    switch (this.state) {
      case STATES.wandering:
        this.wander();
        if (d < 100) {
          this.state = STATES.chasing;
        }
        break;

      case STATES.chasing:
        this.personality.chase(this, target); // ask the personality
        if (d > 150) {
          this.state = STATES.wandering;
        }
        break;

      case STATES.fleeing:
        this.personality.flee(this, target); 
        // IDEA 1: instead of calming down right away, a scared creature
        // ends up dizzy once it is safely far away.
        if (d > 200) {
          this.state = STATES.dizzy;
        }
        break;

      // IDEA 1: dizzy creatures stumble in random directions and slowly
      // sober up. Each frame there is a small chance they shake it off
      // and go back to wandering.
      case STATES.dizzy:
        this.x += random(-4, 4);
        this.y += random(-4, 4);
        if (random() < 0.02) {
          this.state = STATES.wandering;
        }
        break;
    }

  
    this.x = constrain(this.x, 15, width - 15);
    this.y = constrain(this.y, 15, height - 15);
  }


  wander() {
    this.x += random(-2, 2);
    this.y += random(-2, 2);
  }

  show(target) {
    stroke(0);
    strokeWeight(1);
    if (this.state === STATES.fleeing) {
      fill(255, 90, 90);
      // IDEA 1: dizzy creatures get their own pale-green look so you can
      // tell "scared" apart from "still spinning". Green also keeps them
      // easy to tell from the pink Shy personality.
    } else if (this.state === STATES.dizzy) {
      fill(170, 225, 165);
    } else {
      fill(this.personality.color);
    }
    circle(this.x, this.y, 30);

    // the eye looks at the target
    let angle = atan2(target.y - this.y, target.x - this.x);
    fill(255);
    circle(this.x + cos(angle) * 6, this.y + sin(angle) * 6, 12);
    fill(0);
    circle(this.x + cos(angle) * 8, this.y + sin(angle) * 8, 5);
  }
}


class Ball {
  constructor() {
    this.x = width / 2;
    this.y = height / 2;
  }

  move() {
    this.x += random(-5, 5);
    this.y += random(-5, 5);
    this.x = constrain(this.x, 0, width);
    this.y = constrain(this.y, 0, height);
  }

  show() {
    noStroke();
    fill("red");
    circle(this.x, this.y, 25);
  }
}