class Obstacle {
  constructor(x, y, size) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.visible = false;
    this.shownAt = 0;
  }

  appear() {
    this.visible = true;
    this.shownAt = millis();
  }

  disappear() {
    this.visible = false;
  }
  get currentSize() {
    const t = constrain((millis() - this.shownAt) / 300, 0, 1);
    return this.size * t;
  }

  get points() {
    const h = this.currentSize / 2;
    return [
      [this.x, this.y - h],
      [this.x - h, this.y + h],
      [this.x + h, this.y + h],
    ];
  }

show() {
  if (!this.visible) return;
  imageMode(CENTER);
  image(frogImg, this.x, this.y, this.currentSize, this.currentSize);
}


hits(cx, cy, r) {
  if (!this.visible || this.currentSize < 5) return false;
  return dist(cx, cy, this.x, this.y) < this.currentSize / 2 + r;
}

  pointInside(px, py, [a, b, c]) {
    const s = (p1, p2, p3) =>
      (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
    const d1 = s([px, py], a, b);
    const d2 = s([px, py], b, c);
    const d3 = s([px, py], c, a);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }

  distToSegment(px, py, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const lenSq = dx * dx + dy * dy;
    let t = lenSq === 0 ? 0 : ((px - a[0]) * dx + (py - a[1]) * dy) / lenSq;
    t = constrain(t, 0, 1);
    return dist(px, py, a[0] + t * dx, a[1] + t * dy);
  }
}

class ObstacleManager {
  constructor(spots, size, every = 7000, lasts = 2000) {
    this.obstacles = spots.map(([x, y]) => new Obstacle(x, y, size));
    this.every = every;   
    this.lasts = lasts;   
this.lastSpawn = millis();
  }

  reset() {
    this.obstacles.forEach((o) => o.disappear());
    this.lastSpawn = millis();
  }

  update() {
    const now = millis();
    for (const o of this.obstacles) {
      if (o.visible && now - o.shownAt > this.lasts) o.disappear();
    }
    if (now - this.lastSpawn > this.every) {
      const hidden = this.obstacles.filter((o) => !o.visible);
      if (hidden.length > 0) random(hidden).appear();
      this.lastSpawn = now;
    }
  }

  show() {
    this.obstacles.forEach((o) => o.show());
  }

  hits(cx, cy, r) {
    return this.obstacles.some((o) => o.hits(cx, cy, r));
  }
}

class FlickerDots {
  constructor(walls, count = 60) {
    const totalArea = walls.reduce((sum, [, , w, h]) => sum + w * h, 0);
    this.dots = [];

    for (let i = 0; i < count; i++) {
    
      let pick = random(totalArea);
      let wall = walls[0];
      for (const w of walls) {
        pick -= w[2] * w[3];
        if (pick <= 0) { wall = w; break; }
      }
      const [wx, wy, ww, wh] = wall;
      this.dots.push({
        x: random(wx + 4, wx + ww - 4),
        y: random(wy + 4, wy + wh - 4),
        size: random(2, 5),
        speed: random(0.5, 3),
        seed: random(1000),
      });
    }
  }

  show() {
    noStroke();
    const t = millis() / 1000;
    for (const d of this.dots) {

      const n = noise(d.seed, t * d.speed);
      const alpha = constrain(map(n, 0.35, 0.65, 0, 255), 0, 255);
      fill(255, 230, 0, alpha);
      circle(d.x, d.y, d.size);
    }
  }
}

class PowerUp {
  constructor(x, y, size) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.visible = false;
  }

  appear() { this.visible = true; }
  disappear() { this.visible = false; }

  show() {
    if (!this.visible) return;
    imageMode(CENTER);
    image(powerUpImg, this.x, this.y, this.size, this.size);
  }

  hits(cx, cy, r) {
    if (!this.visible) return false;
    return dist(cx, cy, this.x, this.y) < this.size / 2 + r;
  }
}