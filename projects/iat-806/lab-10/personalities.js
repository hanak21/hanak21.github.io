class Personality {
  constructor(color, fleeSpeed) {
    this.color = color;
    this.fleeSpeed = fleeSpeed;
  }


  chase(creature, target) {}

  flee(creature, target) {
    let angle = atan2(creature.y - target.y, creature.x - target.x);
    creature.x += cos(angle) * this.fleeSpeed;
    creature.y += sin(angle) * this.fleeSpeed;
  }
}

class Brave extends Personality {
  constructor() {
    super([255, 200, 0], 2); // yellow, flees slowly
  }

  // comes at you fast
  chase(creature, target) {
    creature.x = lerp(creature.x, target.x, 0.05);
    creature.y = lerp(creature.y, target.y, 0.05);
  }
}

class Timid extends Personality {
  constructor() {
    super([140, 190, 255], 5); // blue, flees fast
  }

  // comes at you slowly
  chase(creature, target) {
    creature.x = lerp(creature.x, target.x, 0.015);
    creature.y = lerp(creature.y, target.y, 0.015);
  }
}

// IDEA 3 (a new personality): Shy is curious but keeps its distance.
// It walks toward you only while it is more than 70 pixels away, so it
// ends up hovering in a ring around the target instead of touching it.
// Fleeing is unchanged, so it inherits flee() from Personality.
class Shy extends Personality {
  constructor() {
    super([255, 150, 200], 4); // pink, flees fairly fast
  }

  chase(creature, target) {
    if (dist(creature.x, creature.y, target.x, target.y) > 70) {
      creature.x = lerp(creature.x, target.x, 0.03);
      creature.y = lerp(creature.y, target.y, 0.03);
    }
  }
}

function randomPersonality() {
  return random([new Brave(), new Timid(), new Shy()]);
}