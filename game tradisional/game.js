window.addEventListener("DOMContentLoaded", () => {
  const p1 = document.getElementById("p1");
  const p2 = document.getElementById("p2");
  const winnerText = document.getElementById("winner");
  const restartBtn = document.getElementById("restart");
  const track = document.querySelector(".track");

  const popup = document.getElementById("winnerPopup");
  const popupText = document.getElementById("popupText");
  const popupRestart = document.getElementById("popupRestart");

  const countdownEl = document.getElementById("countdown");
  const startBtn = document.getElementById("startGame");
  const toggleSoundBtn = document.getElementById("toggleSound");

  const scoreP1El = document.getElementById("scoreP1");
  const scoreP2El = document.getElementById("scoreP2");

  let pos1 = 0, pos2 = 0;
  let gameOver = false;
  let gameStarted = false;
  let cooldownP1 = false, cooldownP2 = false;
  const cooldownTime = 300;
  let scoreP1 = 0, scoreP2 = 0;
  let countdownActive = false;
  
  const moveSound = new Audio("sounds/jump.wav");
  const winSound = new Audio("sounds/win.wav");
  const countdownSound = new Audio("sounds/beep.wav");
  const goSound = new Audio("sounds/go.wav");
  const bgMusic = new Audio("sounds/bg.mp3");
  bgMusic.loop = true;
  bgMusic.volume = 0.5;

  function playSound(audio) {
    if (!audio) return;
    try { audio.currentTime = 0; } catch {}
    const p = audio.play();
    if (p && p.catch) p.catch(() => {});
  }

  function getTrackLimit() {
    const padding = 10;
    const playerWidth = p1.offsetWidth || 40;
    return Math.max(0, track.clientWidth - playerWidth - padding);
  }

  function movePlayer(player, pos) {
    player.style.left = pos + "px";
    player.classList.add("jump");
    playSound(moveSound);
    setTimeout(() => player.classList.remove("jump"), 300);
  }
  const canvas = document.getElementById("effectsCanvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let balloons = [];
  let animationId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function createConfetti(count = 300) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -50 - Math.random() * 200,
        size: Math.random() * 8 + 4,
        color: `hsl(${Math.random() * 360}, 100%, 50%)`,
        speedY: Math.random() * 1.5 + 0.5,
        speedX: Math.random() * 2 - 1,
        rotation: Math.random() * 360,
        rotationSpeed: Math.random() * 10 - 5,
      });
    }
  }

  function createBalloons(count = 20) {
    for (let i = 0; i < count; i++) {
      const size = 25 + Math.random() * 25;
      balloons.push({
        x: Math.random() * canvas.width,
        y: canvas.height + Math.random() * 200,
        size: size,
        color: `hsl(${Math.random() * 360}, 80%, 60%)`,
        speedY: Math.random() * 1.5 + 0.5,
      });
    }
  }

  function drawConfetti(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    ctx.restore();
  }

  function drawBalloon(b) {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.size / 2, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(b.x, b.y + b.size / 2);
    ctx.lineTo(b.x, b.y + b.size / 2 + 25);
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function animateEffects() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotationSpeed;
      drawConfetti(p);
    });
    particles = particles.filter((p) => p.y < canvas.height + 20);

    balloons.forEach((b) => {
      b.y -= b.speedY;
      drawBalloon(b);
    });
    balloons = balloons.filter((b) => b.y + b.size > -50);

    animationId = requestAnimationFrame(animateEffects);
  }

  function startCelebration() {
    createConfetti();
    createBalloons();
    if (!animationId) animateEffects();
  }

  function stopCelebration() {
    cancelAnimationFrame(animationId);
    animationId = null;
    particles = [];
    balloons = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function showPopup(winner) {
    popupText.textContent = `🎉 ${winner} Menang! 🎉`;
    popup.style.display = "flex";
    playSound(winSound);
    startCelebration();
  }

  function updateLeaderboard() {
    scoreP1El.textContent = scoreP1;
    scoreP2El.textContent = scoreP2;
  }

  function checkWinner() {
    const limit = getTrackLimit();
    if (pos1 >= limit) {
      winnerText.textContent = "🎉 Pemain 1 Menang!";
      gameOver = true;
      p1.classList.add("celebrate");
      scoreP1++;
      updateLeaderboard();
      showPopup("Pemain 1");
    } else if (pos2 >= limit) {
      winnerText.textContent = "🎉 Pemain 2 Menang!";
      gameOver = true;
      p2.classList.add("celebrate");
      scoreP2++;
      updateLeaderboard();
      showPopup("Pemain 2");
    }
  }

  function startCountdown() {
    if (countdownActive) return;
    countdownActive = true;
    let count = 3;
    countdownEl.style.display = "block";
    countdownEl.textContent = count;

    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        countdownEl.textContent = count;
        playSound(countdownSound);
      } else if (count === 0) {
        countdownEl.textContent = "GO!";
        playSound(goSound);
        setTimeout(() => { gameStarted = true; }, 300);
      } else {
        clearInterval(interval);
        countdownEl.style.display = "none";
        countdownActive = false;
      }
    }, 1000);
  }

  document.addEventListener("keydown", (e) => {
    if (!gameStarted || gameOver) return;
    const key = e.key.toLowerCase();
    const limit = getTrackLimit();

    if (key === "s" && !cooldownP1) {
      pos1 += 20;
      if (pos1 > limit) pos1 = limit;
      movePlayer(p1, pos1);
      checkWinner();
      cooldownP1 = true;
      setTimeout(() => cooldownP1 = false, cooldownTime);
    }
    if (key === "a" && !cooldownP1) {
      pos1 -= 20;
      if (pos1 < 0) pos1 = 0;
      movePlayer(p1, pos1);
      cooldownP1 = true;
      setTimeout(() => cooldownP1 = false, cooldownTime);
    }

    if (key === "l" && !cooldownP2) {
      pos2 += 20;
      if (pos2 > limit) pos2 = limit;
      movePlayer(p2, pos2);
      checkWinner();
      cooldownP2 = true;
      setTimeout(() => cooldownP2 = false, cooldownTime);
    }
    if (key === "k" && !cooldownP2) {
      pos2 -= 20;
      if (pos2 < 0) pos2 = 0;
      movePlayer(p2, pos2);
      cooldownP2 = true;
      setTimeout(() => cooldownP2 = false, cooldownTime);
    }
  });

  function resetGame() {
    pos1 = 0; pos2 = 0;
    p1.style.left = "0px";
    p2.style.left = "0px";
    winnerText.textContent = "";
    gameOver = false;
    gameStarted = false;
    cooldownP1 = cooldownP2 = false;
    p1.classList.remove("celebrate");
    p2.classList.remove("celebrate");
    popup.style.display = "none";
    stopCelebration();
    startCountdown();
  }

  restartBtn.addEventListener("click", resetGame);
  popupRestart.addEventListener("click", resetGame);

  let obstacleCreated = false;

  startBtn.addEventListener("click", () => {
    startBtn.style.display = "none";
    playSound(bgMusic);
    startCountdown();
    if (!obstacleCreated) {
      createObstacle();
      obstacleCreated = true;
    }
  });

  toggleSoundBtn.addEventListener("click", () => {
    bgMusic.muted = !bgMusic.muted;
    toggleSoundBtn.textContent = bgMusic.muted ? "🔇" : "🔊";
  });

  updateLeaderboard();
  function createObstacle() {
    const track = document.querySelector('.track');
    const trackWidth = track.clientWidth;
    const obstacleCount = 3;
    const minSpeed = 4000;
    const maxSpeed = 7000;

    for (let i = 0; i < obstacleCount; i++) {
      spawnObstacle();
    }
    setInterval(() => {
      spawnObstacle();
    }, 2000);

    function spawnObstacle() {
      let obstacle = document.createElement('div');
      obstacle.className = 'obstacle';
      const minX = 40;
      const maxX = trackWidth - 100;
      const posX = Math.floor(Math.random() * (maxX - minX)) + minX;
      obstacle.style.left = posX + "px";

      const jalurAyam = [70, 130, 190, 250];
      const posY = jalurAyam[Math.floor(Math.random() * jalurAyam.length)];
      obstacle.style.top = posY + "px";

  
      const speed = Math.floor(Math.random() * (maxSpeed - minSpeed)) + minSpeed;
      obstacle.style.setProperty('--speed', speed + 'ms');
      if (Math.random() < 0.5) {
        obstacle.classList.add('down');
        obstacle.style.top = '-60px';
      } else {
        obstacle.classList.add('up');
        obstacle.style.top = '180px';
      }

      track.appendChild(obstacle);

      const interval = setInterval(() => {
        checkCollision(obstacle, document.getElementById('p1'));
        checkCollision(obstacle, document.getElementById('p2'));
      }, 50);
      
      obstacle.addEventListener('animationend', () => {
        clearInterval(interval);
        obstacle.remove();
      });
    }
  }


  function checkCollision(obstacle, player) {
    const obsRect = obstacle.getBoundingClientRect();
    const plyRect = player.getBoundingClientRect();
    const shrink = 0.2; 
    const shrinkX = plyRect.width * shrink;
    const shrinkY = plyRect.height * shrink;
    const plyBox = {
      left: plyRect.left + shrinkX,
      right: plyRect.right - shrinkX,
      top: plyRect.top + shrinkY,
      bottom: plyRect.bottom - shrinkY
    };

    if (
      obsRect.left < plyBox.right &&
      obsRect.right > plyBox.left &&
      obsRect.top < plyBox.bottom &&
      obsRect.bottom > plyBox.top
    ) {
    
      player.style.left = '0px';
      if (player.id === 'p1') pos1 = 0;
      if (player.id === 'p2') pos2 = 0;
      player.style.transition = 'none';
      player.style.transform = 'scale(1.2) rotate(-10deg)';
      setTimeout(() => {
        player.style.transform = '';
        player.style.transition = '';
      }, 300);
    }
  }
});
