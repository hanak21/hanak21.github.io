const bgMusic = new Audio("harpforest.mp3");
bgMusic.loop = true;
bgMusic.volume = 0.4;

function startMusic() {
  bgMusic.play().catch(() => {});
}