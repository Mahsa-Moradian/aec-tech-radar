// Career snake: a short, optional game on the start page.
// The snake eats BIM skills and is promoted from modeler to BIM data manager.
// Its look starts as chunky retro pixels and gets softer with every promotion.
// Each stage is faster, adds obstacles, and skills disappear if you are too slow.
// Nothing is sent anywhere; only the best result is kept in this browser.
(() => {
  const dlg = document.getElementById('snakeDlg');
  if (!dlg) return;
  const T = (en, it) => document.documentElement.lang === 'it' ? it : en;
  const $g = s => dlg.querySelector(s);
  const cv = $g('#snakeCv'), ctx = cv.getContext('2d');
  // Phone (touch screen, small viewport): smaller board, slower, walls wrap, longer timer, blocks from stage 3, one continue.
  // Desktop difficulty stays as it was.
  const isPhone = () => matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 600;
  let PH = isPhone();
  let N = PH ? 11 : 14;                           // grid cells per side
  const PER = 3;                                  // skills per stage
  const OBST_D = [0, 3, 5, 7, 9], OBST_P = [0, 0, 3, 4, 5];   // obstacles per stage (desktop, phone)
  const OB = st => (PH ? OBST_P : OBST_D)[st];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const DISC = {
    arc: {en:'Architecture', it:'Architettura', foods:['Walls and rooms','Families','Sheets']},
    str: {en:'Structure', it:'Strutture', foods:['Analytical model','Rebar','Families']},
    mep: {en:'MEP', it:'Impianti', foods:['Duct and pipe systems','Pipe sizing','Families']}
  };
  const STAGES = [
    {name: d => T(`${DISC[d].en} modeler`, `Modellatore ${DISC[d].it}`), foods: d => DISC[d].foods},
    {name: () => 'BIM specialist', foods: () => ['IFC 4.3','BCF issues','Shared parameters']},
    {name: () => 'BIM coordinator', foods: () => ['Clash detection',T('Solibri rules','Regole Solibri'),'IDS checks']},
    {name: () => 'BIM manager', foods: () => ['ISO 19650','CDE (ACDat)','UNI 11337']},
    {name: () => 'BIM data manager', foods: () => ['Python','SQL','Power BI']}
  ];
  const HAZ = () => [T('Deadline','Scadenza'), T('Clash','Interferenza'), T('Scope change','Cambio di richieste'), T('Missing data','Dati mancanti'), T('Late RFI','RFI in ritardo')];

  // colours: stage 0 is a two-tone retro screen, the last stage uses the site palette
  const mix = (a, b, t) => a.map((x,i) => Math.round(x + (b[i]-x)*t));
  const rgb = (a, al) => al == null ? `rgb(${a[0]},${a[1]},${a[2]})` : `rgba(${a[0]},${a[1]},${a[2]},${al})`;
  const isDark = () => matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light';
  // Board and pieces: snake = square bricks, skill = round (a cross at stage 1), blocks = striped octagons.
  // Dark mode: dark navy board, snake #E1F0F7, skill #E8447A, amber blocks. Each piece has at least 3:1 contrast with the board.
  function palette(st){
    const d = isDark() || PH, t = st / 4;   // phone: dark navy board in light and dark mode
    if (d) return {bg: 'rgb(11,31,42)', bgA: [11,31,42], fg: [225,240,247], fg2: [176,206,220], grid: 'rgba(225,240,247,.07)', dots: 'rgba(225,240,247,.08)', food: [232,68,122], hz: [242,183,5], stripe: 'rgba(11,31,42,.85)', dark: true};
    const bgA = mix([196,215,164], [255,255,255], t);
    return {bg: rgb(bgA), bgA, fg: mix([36,59,31], [6,34,46], t), fg2: mix([62,92,54], [43,82,100], t), grid: `rgba(36,59,31,${0.18*(1-t)})`, dots: `rgba(6,34,46,${0.05 + 0.02*st})`, food: [192,16,79], hz: [122,74,0], stripe: 'rgba(242,183,5,.95)', dark: false};
  }

  let disc = 'arc', snake, prev, dir, nextDir, food, obstacles = [], stage, eaten, total, score, tick, foodLeft, foodMax;
  let running = false, paused = false, ended = false, won = false, counting = 0, raf = null, last = 0, acc = 0;
  let queue = [], parts = [], floats = [], shakeT = 0, flashT = 0, flashMsg = '', deadT = 0;
  const best = () => { try { return JSON.parse(localStorage.getItem('aecSnake2') || 'null'); } catch(e) { return null; } };
  const say = m => { $g('#snakeLive').textContent = m; };
  const key = (x,y) => x + ',' + y;

  function reachable(from, to, blocked){
    const q = [from], seen = new Set([key(from.x, from.y)]);
    while (q.length){ const p = q.shift(); if (p.x === to.x && p.y === to.y) return true;
      for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const x = p.x+dx, y = p.y+dy, k = key(x,y);
        if (x < 0 || y < 0 || x >= N || y >= N || seen.has(k) || blocked.has(k)) continue; seen.add(k); q.push({x,y}); } }
    return false;
  }
  function freeCells(minDist){
    const h = snake[0], used = new Set(snake.map(p => key(p.x,p.y)).concat(obstacles.map(o => key(o.x,o.y))));
    const out = [];
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++){
      if (used.has(key(x,y))) continue;
      if (minDist && Math.abs(x - h.x) + Math.abs(y - h.y) < minDist) continue;
      // keep the cell straight ahead of the head free
      if (minDist && x === h.x + dir.x && y === h.y + dir.y) continue;
      out.push({x,y});
    }
    return out;
  }
  function placeFood(){
    const body = new Set(snake.slice(0, -1).map(p => key(p.x,p.y)).concat(obstacles.map(o => key(o.x,o.y))));
    let c = freeCells(3).filter(p => reachable(snake[0], p, body));
    if (!c.length) c = freeCells(1).filter(p => reachable(snake[0], p, body));
    if (!c.length) c = freeCells(0);
    let p = c[Math.floor(Math.random()*c.length)];
    // first skill of the game: straight ahead, no turn needed
    if (stage === 0 && total === 0 && eaten === 0){ const h = snake[0], q = {x: h.x + dir.x*4, y: h.y + dir.y*4}; if (q.x >= 0 && q.y >= 0 && q.x < N && q.y < N) p = q; }
    food = {...p, name: STAGES[stage].foods(disc)[eaten % PER]};
    foodMax = foodLeft = (reduce ? 12 : stage === 0 ? 11 : Math.max(4.2, 8 - stage*0.9)) * (PH ? 1.5 : 1);   // seconds before the skill moves away (phone: 50% longer)
  }
  function placeObstacles(){
    obstacles = [];
    const names = HAZ();
    for (let tries = 0; tries < 200 && obstacles.length < OB(stage); tries++){
      const c = freeCells(4).filter(p => p.x > 0 && p.y > 0 && p.x < N-1 && p.y < N-1);
      const p = c[Math.floor(Math.random()*c.length)]; if (!p) break;
      if (food && p.x === food.x && p.y === food.y) continue;
      obstacles.push({...p, name: names[obstacles.length % names.length]});
      const blocked = new Set(obstacles.map(o => key(o.x,o.y)).concat(snake.slice(1).map(s => key(s.x,s.y))));
      if (food && !reachable(snake[0], food, blocked)) obstacles.pop();
    }
  }
  function speed(){ if (PH) return Math.min(5.5, 3 + 2.5*(stage*PER + eaten)/(STAGES.length*PER - 1));   // phone: 3 to 5.5 cells per second
    if (stage === 0) return reduce ? 4 : 4.5 + eaten*0.4; return reduce ? 5 + stage*0.4 : 6 + stage*0.8 + eaten*0.25; }   // cells per second
  function hud(){
    $g('#snakeStage').textContent = STAGES[stage].name(disc);
    $g('#snakeDots').innerHTML = Array.from({length:PER}, (_,i) => `<i class="${i < eaten || won ? 'on' : ''}"></i>`).join('');
    $g('#snakeNext').textContent = food && !ended ? T(`Next: ${food.name}`, `Prossima: ${food.name}`) : '';
    $g('#snakeScore').textContent = score || 0;
    const hz = $g('#snakeHearts'); if (hz){ hz.innerHTML = [0,1,2].map(i => i < hearts ? '<b>♥</b>' : '<i>♥</i>').join(''); hz.setAttribute('aria-label', T(`${hearts} of 3 hearts`, `${hearts} cuori su 3`)); hz.setAttribute('role','img'); }
    const b = best(); $g('#snakeBestS').textContent = b && b.score ? T(`Best ${b.score}`, `Record ${b.score}`) : '';
    $g('#snakeHaz').textContent = OB(stage) > 0 && !ended ? T(`Avoid obstacles: ${HAZ().slice(0, Math.min(OB(stage), 5)).join(', ')}`, `Evita gli ostacoli: ${HAZ().slice(0, Math.min(OB(stage), 5)).join(', ')}`) : T('Eat the skill before it disappears.', 'Mangia la competenza prima che sparisca.');
    $g('#snakeSteps').innerHTML = STAGES.map((s,i) => `<li class="${i < stage || won ? 'done' : i === stage ? 'cur' : ''}">${s.name(disc)}</li>`).join('') + (won ? '<li class="done">🏆</li>' : '');
    cv.setAttribute('aria-label', T(`Game board. Stage ${stage + 1} of 5: ${STAGES[stage].name(disc)}. Score ${score || 0}.`, `Campo di gioco. Fase ${stage + 1} di 5: ${STAGES[stage].name(disc)}. Punti ${score || 0}.`));
  }

  let cont = 0, hearts = 3;   // phone: one continue after the first crash or after losing all hearts; 3 hearts
  function setDevice(){ PH = isPhone(); N = PH ? 11 : 14; dlg.classList.toggle('ph', PH);
    // phone: Pause sits in the top row next to the score, away from the arrows
    const pb = $g('#snakePause'), home = $g('#snakeCtl p'), top = $g('.snakehud');
    if (PH && pb.parentElement !== top) top.appendChild(pb); else if (!PH && pb.parentElement !== home) home.appendChild(pb);
    $g('#snakeHearts').hidden = !PH; }
  function placeSnake(){ const c = Math.floor(N/2); snake = [{x:c-2,y:c},{x:c-3,y:c},{x:c-4,y:c}]; prev = snake.map(p => ({...p})); dir = {x:1,y:0}; nextDir = dir; queue = []; }
  function start(){
    setDevice(); cont = PH ? 1 : 0; hearts = 3;
    const c = Math.floor(N/2);
    snake = [{x:c-2,y:c},{x:c-3,y:c},{x:c-4,y:c}]; prev = snake.map(p => ({...p}));
    dir = {x:1,y:0}; nextDir = dir; stage = 0; eaten = 0; total = 0; score = 0; obstacles = [];
    ended = false; won = false; paused = false; parts = []; floats = []; flashMsg = '';
    $g('#snakeTrophy').hidden = true; dlg.classList.remove('dead'); $g('#snakeCont').hidden = true;
    placeFood(); hud(); show('play'); $g('#snakePause').textContent = T('Pause','Pausa');
    tick = 1000/speed(); acc = 0; last = performance.now();
    counting = reduce ? 0 : 3; running = !counting;
    if (counting) countdown(); else say(T(`Go! Stage 1: ${STAGES[0].name(disc)}.`, `Via! Fase 1: ${STAGES[0].name(disc)}.`));
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    cv.focus();
  }
  function resume(){
    cont = 0; if (hearts <= 0) hearts = 1; ended = false; won = false; paused = false; parts = []; floats = []; flashMsg = ''; dlg.classList.remove('dead'); $g('#snakeCont').hidden = true;
    placeSnake(); placeFood(); placeObstacles(); hud(); show('play'); $g('#snakePause').textContent = T('Pause','Pausa');
    tick = 1000/speed(); acc = 0; last = performance.now();
    counting = reduce ? 0 : 3; running = !counting;
    if (counting) countdown(); else say(T('Continue: same stage and score.', 'Continua: stessa fase e stesso punteggio.'));
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); cv.focus();
  }
  function countdown(){
    say(T('Get ready', 'Preparati'));
    const stepC = () => { if (!dlg.open || ended) return; if (counting > 0){ flash(String(counting)); counting--; setTimeout(stepC, 900); } else { flash(T('Go!','Via!')); running = true; last = performance.now(); acc = 0; say(T(`Go! Stage 1: ${STAGES[0].name(disc)}.`, `Via! Fase 1: ${STAGES[0].name(disc)}.`)); } };
    stepC();
  }
  function burst(x, y, col, n){ if (reduce) return; for (let i = 0; i < n; i++){ const a = Math.random()*Math.PI*2, v = 1.5 + Math.random()*3; parts.push({x, y, vx: Math.cos(a)*v, vy: Math.sin(a)*v, life: 1, col}); } }
  function step(){
    if (queue.length) nextDir = queue.shift();
    dir = nextDir;
    prev = snake.map(p => ({...p}));
    const h = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};
    if (PH){ h.x = (h.x + N) % N; h.y = (h.y + N) % N; }   // phone: at a wall the snake comes out on the other side
    const willEat = food && h.x === food.x && h.y === food.y;
    const bodyHit = snake.some((p,i) => (willEat || i < snake.length - 1) && p.x === h.x && p.y === h.y);
    const obs = obstacles.find(o => o.x === h.x && o.y === h.y);
    if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || bodyHit || obs) return over(false, obs ? obs.name : (bodyHit ? T('your own tail','la tua coda') : T('the wall','il muro')));
    snake.unshift(h);
    if (willEat){
      eaten++; total++;
      const pts = 10*(stage + 1) + Math.round(10*(stage + 1)*Math.max(0, foodLeft)/foodMax);   // 10 x stage, plus up to 10 x stage for speed: 900 at most
      score += pts; floats.push({x: food.x, y: food.y, t: performance.now(), txt: '+' + pts});
      burst(food.x, food.y, palette(stage).food, 14);
      prev.unshift({...prev[0]});
      if (eaten >= PER){
        if (stage === STAGES.length - 1) { hud(); return over(true); }
        stage++; eaten = 0;
        placeFood(); placeObstacles(); hud();
        shakeT = performance.now();
        say(OB(stage) ? T(`Promoted to ${STAGES[stage].name(disc)}! Faster, with ${OB(stage)} obstacles.`, `Promozione: ${STAGES[stage].name(disc)}! Più veloce, con ${OB(stage)} ostacoli.`) : T(`Promoted to ${STAGES[stage].name(disc)}! Faster.`, `Promozione: ${STAGES[stage].name(disc)}! Più veloce.`));
        flash(T(`Promoted: ${STAGES[stage].name(disc)}`, `Promozione: ${STAGES[stage].name(disc)}`));
      } else {
        const ate = food.name; placeFood(); hud();
        say(T(`Learned ${ate}. ${eaten} of ${PER}.`, `Imparato: ${ate}. ${eaten} su ${PER}.`));
      }
      tick = 1000/speed();
    } else snake.pop();
  }
  function over(win, cause){
    running = false; ended = true; won = !!win;
    const b = best();
    let rec = false;
    if (!b || !b.score || score > b.score) { try { localStorage.setItem('aecSnake2', JSON.stringify({score, stage: win ? 5 : stage, total})); rec = !!b; } catch(e) {} }
    hud();
    $g('#snakeEndTitle').textContent = win ? T('You are a BIM data manager!', 'Sei un BIM data manager!') : T(`Level reached: ${STAGES[stage].name(disc)}`, `Livello raggiunto: ${STAGES[stage].name(disc)}`);
    $g('#snakeEndText').textContent = (win
      ? T(`${score} points, 15 skills, from modeler to data manager. In real life this path takes years, not a minute: see which skills matter most for you now.`, `${score} punti, 15 competenze, da modellatore a data manager. Nella realtà questo percorso richiede anni, non un minuto: guarda quali competenze contano di più per te adesso.`)
      : cause === 'hearts' ? T(`No hearts left: too many skills were missed. ${score} points, stage ${stage + 1} of 5.`, `Niente più cuori: troppe competenze perse. ${score} punti, fase ${stage + 1} di 5.`)
      : T(`You hit ${cause}. ${score} points, stage ${stage + 1} of 5.`, `Hai colpito: ${cause}. ${score} punti, fase ${stage + 1} di 5.`)) + (rec ? T(' New personal best!', ' Nuovo record personale!') : '');
    $g('#snakeKeyHint').textContent = PH ? '' : T('Press Space or Enter to play again.', 'Premi Spazio o Invio per giocare ancora.');
    const canCont = !win && cont > 0;
    $g('#snakeCont').hidden = !canCont; $g('#snakeAgain').classList.toggle('alt', canCont);   // only one solid button
    if (canCont) $g('#snakeEndText').textContent += ' ' + (cause === 'hearts' ? T('You can continue once, with the same stage and score and 1 heart back.', 'Puoi continuare una volta, con la stessa fase, lo stesso punteggio e 1 cuore in più.') : T('You can continue once, with the same stage and score.', 'Puoi continuare una volta, con la stessa fase e lo stesso punteggio.'));
    show('end');
    if (win){ $g('#snakeTrophy').hidden = false; $g('#snakeTrophyName').textContent = 'BIM data manager'; }
    else { deadT = performance.now(); if (!reduce){ dlg.classList.remove('dead'); void dlg.offsetWidth; dlg.classList.add('dead'); } }
    say($g('#snakeEndTitle').textContent + '. ' + $g('#snakeEndText').textContent);
    if (win && !reduce) confetti();
    $g(win ? '#snakeRoad' : canCont ? '#snakeCont' : '#snakeAgain').focus();
  }
  function show(which){
    dlg.dataset.mode = which;
    ['intro','play','end'].forEach(k => { $g('#snake-' + k).hidden = k !== which; });
    $g('#snakeCtl').hidden = which !== 'play';
  }
  function flash(m){ flashMsg = m; flashT = performance.now(); }

  function loop(now){
    raf = requestAnimationFrame(loop);
    const dt = Math.min(now - last, 100);
    if (running && !paused){
      acc += dt;
      foodLeft -= dt/1000;
      if (foodLeft <= 0){
        if (PH){   // phone: a missed skill costs one heart and no points
          hearts--; floats.push({x: food.x, y: food.y, t: now, txt: '−1 ♥', bad: true});
          if (hearts <= 0){ hearts = 0; hud(); over(false, 'hearts'); }
          else { placeFood(); hud(); say(T(`Too slow. ${food.name} moved. ${hearts} hearts left.`, `Troppo lento. ${food.name} si è spostata. Restano ${hearts} cuori.`)); }
        } else {
          score = Math.max(0, score - 5); floats.push({x: food.x, y: food.y, t: now, txt: T('Too slow −5','Troppo lento −5'), bad: true});
          placeFood(); hud(); say(T(`Too slow. ${food.name} moved.`, `Troppo lento. ${food.name} si è spostata.`));
        }
      }
      while (acc >= tick && running){ acc -= tick; step(); }
    }
    last = now;
    draw(running && !paused ? Math.min(acc/tick, 1) : 1, now);
    const bar = $g('#snakeTimer'); if (bar && foodMax) bar.style.transform = `scaleX(${Math.max(0, foodLeft/foodMax)})`;
  }

  // drawing: stage 0 = hard pixels, stage 4 = a smooth glowing tube
  function rr(x, y, w, h, r){ ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.fill(); }
  function draw(t, now){
    now = now || performance.now();
    const dpr = window.devicePixelRatio || 1, size = cv.clientWidth || 320;
    if (cv.width !== Math.round(size*dpr)) { cv.width = cv.height = Math.round(size*dpr); }
    const s = stage || 0, C = size/N, P = palette(s);
    let sx = 0, sy = 0;
    const sh = now - shakeT; if (!reduce && sh < 260){ const k = (1 - sh/260)*4; sx = (Math.random()-.5)*k; sy = (Math.random()-.5)*k; }
    ctx.setTransform(dpr,0,0,dpr,dpr*sx,dpr*sy);
    ctx.fillStyle = P.bg; ctx.fillRect(-6,-6,size+12,size+12);
    // board: stage 0 is a pixel grid, later stages a studded brick baseplate
    if (s === 0){ ctx.fillStyle = P.grid; for (let i = 1; i < N; i++){ ctx.fillRect(i*C, 0, 1, size); ctx.fillRect(0, i*C, size, 1); } }
    else { ctx.fillStyle = P.dots; for (let x = 0; x < N; x++) for (let y = 0; y < N; y++){ ctx.beginPath(); ctx.arc(x*C + C/2, y*C + C/2, C*0.2, 0, Math.PI*2); ctx.fill(); } }
    if (!snake) return;
    // a brick: flat pixels at stage 0, then bevel, studs, shine and glow as the career grows
    const brick = (cx, cy, col, opt) => {
      opt = opt || {};
      const x = cx*C, y = cy*C;
      if (s === 0){ const k = (C - 1)/3; ctx.fillStyle = rgb(col); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) ctx.fillRect(x + 0.5 + a*k, y + 0.5 + b*k, k - 0.6, k - 0.6); return; }
      const g = Math.max(1, C*0.05), w = C - 2*g;
      if (s === 4 && opt.glow && !reduce){ ctx.save(); ctx.shadowColor = rgb(col); ctx.shadowBlur = 8; ctx.fillStyle = rgb(col); ctx.fillRect(x + g, y + g, w, w); ctx.restore(); }
      ctx.fillStyle = rgb(col); ctx.fillRect(x + g, y + g, w, w);
      const b = Math.max(1.5, C*0.08);
      ctx.fillStyle = rgb(mix(col, [255,255,255], 0.35)); ctx.fillRect(x + g, y + g, w, b); ctx.fillRect(x + g, y + g, b, w);
      ctx.fillStyle = rgb(mix(col, [0,0,0], 0.3)); ctx.fillRect(x + g, y + g + w - b, w, b); ctx.fillRect(x + g + w - b, y + g, b, w);
      if (s >= 2 && !opt.flat){
        const r = C*0.2, X = x + C/2, Y = y + C/2;
        ctx.fillStyle = rgb(mix(col, [0,0,0], 0.25)); ctx.beginPath(); ctx.arc(X + C*0.04, Y + C*0.05, r, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = rgb(mix(col, [255,255,255], s >= 3 ? 0.18 : 0.1)); ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI*2); ctx.fill();
        if (s >= 3){ ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(X - r*0.35, Y - r*0.35, r*0.32, 0, Math.PI*2); ctx.fill(); }
      }
    };
    // obstacles: striped octagons (a different shape from the square snake bricks and the round skill)
    const oct = (x, y, inset) => { const k = C*0.3, a0 = x + inset, b0 = y + inset, w = C - 2*inset; ctx.beginPath();
      ctx.moveTo(a0 + k, b0); ctx.lineTo(a0 + w - k, b0); ctx.lineTo(a0 + w, b0 + k); ctx.lineTo(a0 + w, b0 + w - k); ctx.lineTo(a0 + w - k, b0 + w); ctx.lineTo(a0 + k, b0 + w); ctx.lineTo(a0, b0 + w - k); ctx.lineTo(a0, b0 + k); ctx.closePath(); };
    obstacles.forEach(o => {
      const x = o.x*C, y = o.y*C, g = Math.max(1, C*0.06);
      ctx.save(); oct(x, y, g); ctx.fillStyle = rgb(P.hz); ctx.fill(); ctx.clip();
      ctx.strokeStyle = P.stripe; ctx.lineWidth = Math.max(2, C*0.11);
      for (let k = -C; k < C*2; k += C*0.32){ ctx.beginPath(); ctx.moveTo(x + k, y); ctx.lineTo(x + k - C, y + C); ctx.stroke(); }
      ctx.restore();
      ctx.save(); oct(x, y, g); ctx.lineWidth = Math.max(1.5, C*0.06); ctx.strokeStyle = P.dark ? 'rgba(255,226,140,.9)' : 'rgba(60,36,0,.9)'; ctx.stroke(); ctx.restore();
    });
    const pts = snake.map(p => ({x:p.x, y:p.y}));
    // food: one bright brick with a countdown ring
    if (food && !ended){
      const cx = food.x*C + C/2, cy = food.y*C + C/2, left = Math.max(0, foodLeft/foodMax);
      const blink = left < 0.3 && !reduce && Math.floor(now/120) % 2;
      if (!blink){
        if (s === 0){ ctx.fillStyle = rgb(P.food); const k = C/4; [[1,0],[0,1],[2,1],[1,2],[1,1]].forEach(([a,b]) => ctx.fillRect(food.x*C + k*0.5 + a*k, food.y*C + k*0.5 + b*k, k, k)); }
        else { ctx.save(); if (s === 4 && !reduce){ ctx.shadowColor = rgb(P.food); ctx.shadowBlur = 8; } ctx.fillStyle = rgb(P.food); ctx.beginPath(); ctx.arc(cx, cy, C*0.4, 0, Math.PI*2); ctx.fill(); ctx.restore();
          ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(cx - C*0.12, cy - C*0.12, C*0.11, 0, Math.PI*2); ctx.fill(); }
      }
      ctx.save(); ctx.strokeStyle = left < 0.3 ? '#e0393e' : rgb(P.food); ctx.globalAlpha = 0.85; ctx.lineWidth = s === 0 ? 2 : 3;
      ctx.beginPath(); ctx.arc(cx, cy, C*0.54, -Math.PI/2, -Math.PI/2 + Math.PI*2*left); ctx.stroke();   // timer ring
      ctx.restore();
    }
    // snake: one brick per cell; later stages alternate two shades like stacked bricks
    const fg = P.fg;
    for (let i = pts.length - 1; i >= 0; i--){
      const p = pts[i];
      const col = i === 0 || s === 0 ? fg : (i % 2 ? P.fg2 : fg);
      brick(p.x, p.y, col, {glow: i === 0});
    }
    // direction cue: a chevron in the cell the snake moves into next (red if that cell is a crash)
    if (!ended && snake){
      const nd = queue.length ? queue[queue.length-1] : nextDir, hh = snake[0];
      const nx = hh.x + nd.x, ny = hh.y + nd.y;
      const wx = PH ? (nx + N) % N : nx, wy = PH ? (ny + N) % N : ny;
      const bad = (!PH && (nx < 0 || ny < 0 || nx >= N || ny >= N)) || obstacles.some(o => o.x === wx && o.y === wy) || snake.slice(0, -1).some(p => p.x === wx && p.y === wy);
      const out = nx < 0 || ny < 0 || nx >= N || ny >= N, f = out ? 0.2 : 0.95;
      const hp = pts[0], cx = (hp.x + nd.x*f)*C + C/2, cy = (hp.y + nd.y*f)*C + C/2;
      const pulse = counting ? 0.6 + 0.4*Math.abs(Math.sin(now/220)) : 0.85;
      ctx.save(); ctx.globalAlpha = pulse; ctx.strokeStyle = bad ? '#e0393e' : rgb(fg); ctx.lineWidth = Math.max(3, C*0.16); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const w = C*0.28;
      [0, 1].forEach(k => { const bx = cx + nd.x*(k*C*0.24 - C*0.12), by = cy + nd.y*(k*C*0.24 - C*0.12);
        ctx.beginPath(); ctx.moveTo(bx - nd.x*w + nd.y*w, by - nd.y*w - nd.x*w); ctx.lineTo(bx, by); ctx.lineTo(bx - nd.x*w - nd.y*w, by - nd.y*w + nd.x*w); ctx.stroke(); });
      ctx.restore();
    }
    // eyes
    const h = pts[0], ex = h.x*C + C/2, ey = h.y*C + C/2, o = C*0.18;
    const ox = dir.y !== 0 ? o : 0, oy = dir.x !== 0 ? o : 0, fx = dir.x*C*0.12, fy = dir.y*C*0.12;
    if (ended && !won){ ctx.strokeStyle = P.dark ? '#0b1f2a' : s === 0 ? 'rgb(196,215,164)' : '#fff'; ctx.lineWidth = 2; [[-1],[1]].forEach(([k]) => { const X = ex + k*ox + fx, Y = ey + k*oy + fy, d = C*0.08; ctx.beginPath(); ctx.moveTo(X-d, Y-d); ctx.lineTo(X+d, Y+d); ctx.moveTo(X+d, Y-d); ctx.lineTo(X-d, Y+d); ctx.stroke(); }); }
    else if (s === 0){ ctx.fillStyle = P.dark ? '#0b1f2a' : 'rgb(196,215,164)'; ctx.fillRect(ex - ox + fx - 1.5, ey - oy + fy - 1.5, 3, 3); ctx.fillRect(ex + ox + fx - 1.5, ey + oy + fy - 1.5, 3, 3); }
    else { const e = Math.max(3, C*0.17); [[-1],[1]].forEach(([k]) => { const X = ex + k*ox + fx, Y = ey + k*oy + fy; ctx.fillStyle = '#fff'; ctx.fillRect(X - e/2, Y - e/2, e, e); ctx.fillStyle = '#06222e'; ctx.fillRect(X - e/4 + dir.x*e/4, Y - e/4 + dir.y*e/4, e/2, e/2); }); }
    // particles and floating points
    parts = parts.filter(p => p.life > 0);
    parts.forEach(p => { p.x += p.vx/C*2; p.y += p.vy/C*2; p.vy += 0.15; p.life -= 0.035; ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = rgb(p.col); const z = s === 0 ? 4 : 3; s === 0 ? ctx.fillRect(p.x*C + C/2, p.y*C + C/2, z, z) : (ctx.beginPath(), ctx.arc(p.x*C + C/2, p.y*C + C/2, z, 0, Math.PI*2), ctx.fill()); });
    ctx.globalAlpha = 1;
    floats = floats.filter(f => now - f.t < 900);
    floats.forEach(f => { const a = 1 - (now - f.t)/900; ctx.globalAlpha = a; ctx.fillStyle = f.bad ? '#e0393e' : rgb(P.fg); ctx.font = `800 ${Math.round(C*0.55)}px ${s === 0 ? 'monospace' : 'Inter, sans-serif'}`; ctx.textAlign = 'center'; ctx.fillText(f.txt, f.x*C + C/2, f.y*C - (now - f.t)/900*C*1.2); });
    ctx.globalAlpha = 1;
    // death flash
    if (ended && !won && !reduce){ const a = Math.max(0, 0.35 - (now - deadT)/1200); if (a > 0){ ctx.fillStyle = `rgba(224,57,62,${a})`; ctx.fillRect(-6,-6,size+12,size+12); } }
    // banner (countdown, promotion)
    const age = now - flashT;
    if (flashMsg && age < 1100){
      const a = Math.max(0, 1 - age/1100), big = /^\d$|^Go!$|^Via!$/.test(flashMsg);
      ctx.save(); ctx.globalAlpha = a;
      const fs = big ? Math.round(size/5) : Math.max(13, Math.round(size/22));
      ctx.font = `800 ${fs}px ${s === 0 ? 'monospace' : 'Inter, sans-serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (big){ ctx.fillStyle = rgb(P.fg); ctx.fillText(flashMsg, size/2, size*0.25); }
      else { ctx.fillStyle = P.dark ? 'rgba(232,68,122,.95)' : s >= 3 ? 'rgba(6,34,46,.85)' : 'rgba(36,59,31,.9)'; const tw = ctx.measureText(flashMsg).width + 24; rr((size - tw)/2, size*0.42, tw, fs*2, s === 0 ? 0 : 10); ctx.fillStyle = '#fff'; ctx.fillText(flashMsg, size/2, size*0.42 + fs); }
      ctx.restore();
    }
  }
  function confetti(){
    const box = $g('.snakeboard');
    for (let i = 0; i < 60; i++){ const d = document.createElement('i'); d.className = 'cf'; d.style.left = Math.random()*100 + '%'; d.style.background = ['var(--accent)','var(--later)','#f2b705','#3aa76d','#ffe27a'][i%5]; d.style.animationDelay = (Math.random()*0.6) + 's'; d.style.animationDuration = (1.6 + Math.random()*1.2) + 's'; box.appendChild(d); setTimeout(() => d.remove(), 3400); }
  }

  // controls
  const DIRS = {ArrowUp:{x:0,y:-1}, ArrowDown:{x:0,y:1}, ArrowLeft:{x:-1,y:0}, ArrowRight:{x:1,y:0}, w:{x:0,y:-1}, s:{x:0,y:1}, a:{x:-1,y:0}, d:{x:1,y:0}};
  // turns are queued so quick double taps (e.g. up then left) both count
  function turn(d){ if (ended || paused || !d || !snake) return; const lastD = queue.length ? queue[queue.length-1] : nextDir; if ((d.x === -lastD.x && d.y === -lastD.y) || (d.x === lastD.x && d.y === lastD.y)) return; if (queue.length < 2) queue.push(d); }
  function togglePause(){ if (!running) return; paused = !paused; $g('#snakePause').textContent = paused ? T('Resume','Riprendi') : T('Pause','Pausa'); say(paused ? T('Paused','In pausa') : T('Playing','In gioco')); last = performance.now(); }
  dlg.addEventListener('keydown', e => {
    if (!$g('#snake-play').hidden){
      const d = DIRS[e.key] || DIRS[e.key.toLowerCase()];
      if (d){ e.preventDefault(); turn(d); return; }
      if (e.key.toLowerCase() === 'p' || (e.key === ' ' && e.target.tagName !== 'BUTTON')){ e.preventDefault(); togglePause(); }
    } else if (!$g('#snake-end').hidden && (e.key === ' ' || e.key === 'Enter') && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A'){ e.preventDefault(); queue = []; start(); }
  });
  let tx = null, ty = null;
  const swipeOk = e => dlg.dataset.mode === 'play' && !e.target.closest('button, a');
  dlg.addEventListener('pointerdown', e => { if (!swipeOk(e)) return; tx = e.clientX; ty = e.clientY; });
  dlg.addEventListener('pointermove', e => { if (tx === null) return; const dx = e.clientX - tx, dy = e.clientY - ty; if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return; turn(Math.abs(dx) > Math.abs(dy) ? {x: Math.sign(dx), y:0} : {x:0, y: Math.sign(dy)}); tx = e.clientX; ty = e.clientY; });
  dlg.addEventListener('pointerup', () => { tx = null; });
  dlg.addEventListener('pointercancel', () => { tx = null; });
  dlg.addEventListener('touchmove', e => { if (dlg.dataset.mode === 'play') e.preventDefault(); }, {passive:false});
  $g('#snakePad').addEventListener('pointerdown', e => { const b = e.target.closest('button[data-d]'); if (b){ e.preventDefault(); turn(DIRS[b.dataset.d]); } });
  $g('#snakePad').addEventListener('click', e => { const b = e.target.closest('button[data-d]'); if (b && e.detail === 0) turn(DIRS[b.dataset.d]); });
  $g('#snakePause').addEventListener('click', togglePause);
  dlg.addEventListener('click', e => { const b = e.target.closest('#snakeDisc button[data-disc]'); if (!b) return; disc = b.dataset.disc; queue = []; start(); });
  $g('#snakeAgain').addEventListener('click', () => { queue = []; start(); });
  $g('#snakeCont').addEventListener('click', () => { if (cont > 0) resume(); });
  $g('#snakeOther').addEventListener('click', () => { show('intro'); introText(); setTimeout(() => { const f = dlg.querySelector('#snakeDisc .sug') || dlg.querySelector('#snakeDisc button'); f && f.focus(); }, 20); });
  $g('#snakeRoad').addEventListener('click', () => { dlg.close(); location.hash = 'plan/roadmap'; });
  $g('#snakeClose').addEventListener('click', () => dlg.close());
  // leaving the page (back button, a link, a new #view) closes the game
  window.addEventListener('hashchange', () => { if (dlg.open) dlg.close(); });
  window.addEventListener('pagehide', () => { if (dlg.open) dlg.close(); });
  dlg.addEventListener('close', () => { running = false; ended = true; cancelAnimationFrame(raf); $g('#snakeTrophy').hidden = true; });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  function labels(){
    $g('#snakeClose').setAttribute('aria-label', T('Close the game','Chiudi il gioco'));
    $g('#snakeSteps').setAttribute('aria-label', T('Career stages','Fasi della carriera'));
    [['ArrowUp','Up','Su'],['ArrowLeft','Left','Sinistra'],['ArrowDown','Down','Giù'],['ArrowRight','Right','Destra']].forEach(([d,en,it]) => $g(`#snakePad [data-d=${d}]`).setAttribute('aria-label', T(en,it)));
    $g('#snakeScoreL').textContent = T('Score','Punti');
    $g('#snakeOther').textContent = T('Change discipline','Cambia disciplina');
    $g('#snakeCont').textContent = T('Continue (once)','Continua (una volta)');
    $g('#snakeTrophyCap').textContent = T('Promoted to','Promozione a');
  }
  function rules(){
    const r = PH ? [
      T('Swipe anywhere in the game, or tap the arrows.', 'Scorri in qualsiasi punto del gioco o tocca le frecce.'),
      T('Eat the pink skill before its ring runs out: faster means more points.', 'Mangia la competenza rosa prima che finisca il suo cerchio: più sei veloce, più punti prendi.'),
      T('A missed skill costs a heart (you have 3). Don’t hit your tail or the striped blocks.', 'Una competenza persa costa un cuore (ne hai 3). Non toccare la tua coda o i blocchi a strisce.')
    ] : [
      T('Steer with the arrow keys or W A S D.', 'Dirigi con i tasti freccia o W A S D.'),
      T('Eat the skill before its ring runs out: faster means more points.', 'Mangia la competenza prima che finisca il suo cerchio: più sei veloce, più punti prendi.'),
      T('Don’t hit the walls, your tail or the striped blocks.', 'Non toccare i bordi, la tua coda o i blocchi a strisce.')
    ];
    const pts = T('Points per skill: 10 × stage, plus a speed bonus of up to 10 × stage (more time left = more bonus). 900 points at most.', 'Punti per competenza: 10 × fase, più un bonus di velocità fino a 10 × fase (più tempo resta, più bonus). Al massimo 900 punti.');
    const more = PH ? [
      T('The snake starts after a 3-2-1 countdown, at 3 squares per second; each skill makes it a little faster (up to 5.5).', 'Il serpente parte dopo un conto alla rovescia 3-2-1, a 3 caselle al secondo; ogni competenza lo rende un po’ più veloce (fino a 5,5).'),
      T('3 skills = promotion. 5 stages, from modeler to BIM data manager. Striped blocks appear from stage 3.', '3 competenze = promozione. 5 fasi, da modellatore a BIM data manager. I blocchi a strisce compaiono dalla fase 3.'),
      pts,
      T('If a skill’s ring runs out, you lose a heart and no points, and the skill moves. No hearts left = game over.', 'Se il cerchio di una competenza finisce, perdi un cuore ma non punti, e la competenza si sposta. Senza cuori la partita finisce.'),
      T('At a wall you come out on the other side.', 'A un bordo esci dal lato opposto.'),
      T('After your first crash, or when you run out of hearts, you can continue once with the same stage and score (with 1 heart back if you had none).', 'Dopo il primo scontro, o quando finisci i cuori, puoi continuare una volta con la stessa fase e lo stesso punteggio (con 1 cuore in più se non ne avevi).'),
      T('The small arrows in front of the snake show where it goes; red means the next move is a crash.', 'Le piccole frecce davanti al serpente mostrano dove va; rosse significa che la prossima mossa è uno scontro.'),
      T('Pause any time with the Pause button at the top.', 'Metti in pausa quando vuoi con il pulsante Pausa in alto.')
    ] : [
      T('The snake starts after a 3-2-1 countdown.', 'Il serpente parte dopo un conto alla rovescia 3-2-1.'),
      T('3 skills = promotion. 5 stages, from modeler to BIM data manager; each one is faster. Striped blocks appear from stage 2.', '3 competenze = promozione. 5 fasi, da modellatore a BIM data manager; ognuna è più veloce. I blocchi a strisce compaiono dalla fase 2.'),
      pts,
      T('If a skill’s ring runs out, you lose 5 points and the skill moves.', 'Se il cerchio di una competenza finisce, perdi 5 punti e la competenza si sposta.'),
      T('The small arrows in front of the snake show where it goes; red means the next move is a crash.', 'Le piccole frecce davanti al serpente mostrano dove va; rosse significa che la prossima mossa è uno scontro.'),
      T('Pause any time with P, Space or the Pause button.', 'Metti in pausa quando vuoi con P, Spazio o il pulsante Pausa.')
    ];
    const el = $g('#snakeRules'); if (!el) return;
    el.innerHTML = `<ol class="snakerules">${r.map(x => `<li>${x}</li>`).join('')}</ol><details class="snakemore"><summary>${T('More rules','Altre regole')}</summary><ul>${more.map(x => `<li>${x}</li>`).join('')}</ul></details>`;
  }
  function introText(){
    setDevice(); labels(); rules(); snake = null; stage = 0; eaten = 0; food = null; ended = false; won = false; score = 0; obstacles = [];
    $g('#snakeTrophy').hidden = true; hud();
    const b = best();
    $g('#snakeBest').textContent = b && b.score ? T(`Your best: ${b.score} points${b.stage >= 5 ? ', BIM data manager reached' : ''}.`, `Il tuo record: ${b.score} punti${b.stage >= 5 ? ', BIM data manager raggiunto' : ''}.`) : T('Five stages, each faster. Can you reach BIM data manager?', 'Cinque fasi, ognuna più veloce. Riesci ad arrivare a BIM data manager?');
    const role = (document.getElementById('role') || {}).value || '';
    const m = /^mod-(arc|str|mep)$/.exec(role);
    dlg.querySelectorAll('#snakeDisc button').forEach(btn => btn.classList.toggle('sug', m ? btn.dataset.disc === m[1] : false));
    draw(1);
  }
  document.querySelectorAll('[data-open-snake]').forEach(b => b.addEventListener('click', () => {
    show('intro'); introText();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
    setTimeout(() => { const f = dlg.querySelector('#snakeDisc .sug') || dlg.querySelector('#snakeDisc button'); f && f.focus(); draw(1); }, 30);
  }));
})();
