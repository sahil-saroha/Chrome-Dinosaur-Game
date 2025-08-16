(function(){
  const stage = document.getElementById('stage');
  const dinoWrap = document.getElementById('dinoWrap');
  const hud = document.getElementById('hud');
  const overlay = document.getElementById('overlay');
  const finalScore = document.getElementById('finalScore');
  const restartBtn = document.getElementById('restartBtn');

  const groundHeight = 36;
  const gravity = 0.0019 * window.innerWidth;
  const jumpImpulse = -0.50 * window.innerWidth;
  let dino = { y: 0, vy: 0, width: 88, height: 72, grounded: true };
  let running = false;
  let obstacles = [];
  let lastObstacleTime = 0;
  let obstacleInterval = 1200;
  let speed = 0.35 * window.innerWidth;
  let score = 0;
  let highScore = Number(localStorage.getItem('dino_high') || 0);
  let lastFrame = performance.now();
  let difficultyTimer = 0;

  stage.focus();

  function createObstacle(){
    const o = document.createElement('div');
    o.className = 'obstacle';
    const type = Math.random() < 0.45 ? 'small' : (Math.random() < 0.6 ? 'tall' : '');
    if(type) o.classList.add(type);
    stage.appendChild(o);
    const startX = stage.clientWidth + 20;
    const height = o.clientHeight;
    const width = o.clientWidth;
    const obj = { el: o, x: startX, y: groundHeight, w: width, h: height, speedMod: 1 + Math.random()*0.1 };
    o.style.left = obj.x + 'px';
    obstacles.push(obj);
  }

  function resetGame(){
    obstacles.forEach(o=> o.el.remove());
    obstacles = [];
    score = 0;
    speed = 0.35 * window.innerWidth;
    obstacleInterval = 1200;
    lastObstacleTime = 0;
    dino.y = 0; dino.vy = 0; dino.grounded = true;
    running = true;
    overlay.classList.remove('show');
    hud.textContent = 'Score: 0';
    lastFrame = performance.now();
    requestAnimationFrame(loop);
  }

  function gameOver(){
    running = false;
    finalScore.textContent = `Score: ${Math.floor(score)}`;
    overlay.classList.add('show');
    if(score > highScore){
      highScore = Math.floor(score);
      localStorage.setItem('dino_high', highScore);
    }
  }

  function jump(){
    if(!running) { resetGame(); return; }
    if(dino.grounded){
      dino.vy = jumpImpulse;
      dino.grounded = false;
      dinoWrap.classList.remove('dino-run');
    }
  }

  document.addEventListener('keydown', e=>{
    if(e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      jump();
    }
    if(e.code === 'KeyR' && !running) resetGame();
  });

  stage.addEventListener('pointerdown', ()=>{ if(!running) resetGame(); else jump(); });
  restartBtn.addEventListener('click', ()=> resetGame());

  function loop(ts){
    const dt = Math.min(40, ts - lastFrame);
    lastFrame = ts;
    if(!running) return;

    difficultyTimer += dt;
    if(difficultyTimer > 3000){
      difficultyTimer = 0;
      speed *= 1.03;
      if(obstacleInterval > 650) obstacleInterval *= 0.97;
    }

    if(ts - lastObstacleTime > obstacleInterval){
      lastObstacleTime = ts;
      createObstacle();
    }

    for(let i = obstacles.length-1; i>=0; i--){
      const o = obstacles[i];
      o.x -= (speed * o.speedMod) * (dt/1000);
      if(o.el) o.el.style.left = o.x + 'px';
      if(o.x + o.w < -40){
        o.el.remove();
        obstacles.splice(i,1);
      }
    }

    dino.vy += gravity * dt;
    dino.y += dino.vy * (dt/16);
    if(dino.y > 0){
      dino.y = 0; dino.vy = 0; dino.grounded = true;
      dinoWrap.classList.add('dino-run');
    } else {
      dino.grounded = false;
    }
    dinoWrap.style.bottom = (groundHeight + dino.y) + 'px';

    const stageRect = stage.getBoundingClientRect();
    const dinoRect = dinoWrap.getBoundingClientRect();
    const dbox = {
      x: dinoRect.left - stageRect.left + 6,
      y: stage.clientHeight - (dinoRect.bottom - stageRect.top),
      w: dinoWrap.clientWidth * 0.78,
      h: dinoWrap.clientHeight * 0.7
    };

    for(let o of obstacles){
      const ob = { x:o.x, y:o.y, w:o.w, h:o.h };
      const coll = !(dbox.x + dbox.w < ob.x || dbox.x > ob.x + ob.w || dbox.y + dbox.h < ob.y || dbox.y > ob.y + ob.h);
      if(coll){ gameOver(); return; }
    }

    score += (dt/1000) * (speed*0.06);
    hud.textContent = `Score: ${Math.floor(score)}  •  Best: ${highScore}`;

    requestAnimationFrame(loop);
  }

  hud.textContent = 'Press Space / Up or Tap to start. Best: ' + highScore;
  stage.addEventListener('mouseenter', ()=> stage.focus());
  dinoWrap.style.left = '80px';
  dinoWrap.style.bottom = groundHeight + 'px';
})();
