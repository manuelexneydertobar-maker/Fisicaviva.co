/* ============ UTILS ============ */
function play(name){ /* no-op if no sounds provided */ }

/* ============ NAV ============ */
const burger = document.getElementById('burgerBtn');
const navLinks = document.getElementById('navLinks');
if(burger && navLinks){
  burger.addEventListener('click', ()=> navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click', ()=>navLinks.classList.remove('open')));
}

/* ============ SCROLL REVEAL ============ */
const revealEls = document.querySelectorAll('.reveal');
if(revealEls.length){
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, {threshold:0.15});
  revealEls.forEach(el=>io.observe(el));
}

/* ============ ANIMATED STAT COUNTERS ============ */
document.querySelectorAll('.stat .num[data-count]').forEach(el=>{
  const target = el.dataset.count;
  const numeric = parseFloat(target.replace(/[^\d.]/g,''));
  if(isNaN(numeric)) return;
  const suffix = target.replace(/^[\d.\s]+/,'');
  const prefix = '';
  let started = false;
  const io2 = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting && !started){
        started = true;
        const dur = 900, start = performance.now();
        function tick(now){
          const p = Math.min(1,(now-start)/dur);
          const eased = 1 - Math.pow(1-p,3);
          const val = Math.round(numeric*eased);
          el.textContent = prefix + val.toLocaleString('es-CO') + (suffix.match(/^\d/)?('') :suffix);
          if(p<1) requestAnimationFrame(tick); else el.textContent = target;
        }
        requestAnimationFrame(tick);
        io2.unobserve(el);
      }
    });
  }, {threshold:0.4});
  io2.observe(el);
});

/* ============ MODULE PROGRESS BARS ANIMATE IN ============ */
document.querySelectorAll('.progress-fill[data-width]').forEach(el=>{
  const io3 = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ el.style.width = el.dataset.width; io3.unobserve(el); }
    });
  }, {threshold:0.3});
  io3.observe(el);
});

/* ============ FLOATING VECTOR PARTICLES (hero background) ============ */
const particleHost = document.getElementById('bgParticles');
if(particleHost){
  const symbols = ['→','↗','F','↑','⟶','a','↘'];
  for(let i=0;i<14;i++){
    const p = document.createElement('span');
    p.className = 'float-particle';
    p.textContent = symbols[Math.floor(Math.random()*symbols.length)];
    p.style.left = Math.random()*100+'%';
    p.style.animationDuration = (10+Math.random()*10)+'s';
    p.style.animationDelay = (Math.random()*10)+'s';
    p.style.fontSize = (0.8+Math.random()*1.2)+'rem';
    particleHost.appendChild(p);
  }
}

/* ============ CONFETTI (canvas burst for milestones) ============ */
function confettiBurst(){
  let canvas = document.getElementById('confettiCanvas');
  if(!canvas){
    canvas = document.createElement('canvas');
    canvas.id = 'confettiCanvas';
    document.body.appendChild(canvas);
  }
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const colors = ['#E4572E','#2F7A6B','#F2B705','#1E2A44'];
  const pieces = Array.from({length:80}, ()=>({
    x: Math.random()*canvas.width,
    y: -20 - Math.random()*canvas.height*0.3,
    r: 4+Math.random()*5,
    c: colors[Math.floor(Math.random()*colors.length)],
    vy: 2+Math.random()*3,
    vx: -2+Math.random()*4,
    rot: Math.random()*360,
    vr: -6+Math.random()*12
  }));
  let frame = 0;
  function anim(){
    frame++;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    pieces.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr;
      ctx.save();
      ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r/2,-p.r/2,p.r,p.r*0.6);
      ctx.restore();
    });
    if(frame<130) requestAnimationFrame(anim); else ctx.clearRect(0,0,canvas.width,canvas.height);
  }
  anim();
}

/* ============ PROGRESS STATE ============ */
const progress = { modulesDone: 1, quizBest: null, detBestStreak: 0, dclUsed: false };
function renderProgress(){
  const a = document.getElementById('progModules');
  const b = document.getElementById('progQuiz');
  const c = document.getElementById('progDet');
  const d = document.getElementById('progDcl');
  if(a) a.textContent = progress.modulesDone + ' / 6';
  if(b) b.textContent = progress.quizBest === null ? '—' : progress.quizBest + ' / 5';
  if(c) c.textContent = progress.detBestStreak;
  if(d) d.textContent = progress.dclUsed ? 'Usado ✓' : 'No usado';
}
renderProgress();

/* ============ SIM 1: VECTOR ADDER ============ */
const m1 = document.getElementById('m1'), a1 = document.getElementById('a1');
const m2 = document.getElementById('m2'), a2 = document.getElementById('a2');
const svg = document.getElementById('vecSvg');
const NS = 'http://www.w3.org/2000/svg';
const CX = 150, CY = 150, SCALE = 1.1;

function drawArrow(x1,y1,x2,y2,color,dashed){
  const line = document.createElementNS(NS,'line');
  line.setAttribute('x1',x1); line.setAttribute('y1',y1);
  line.setAttribute('x2',x2); line.setAttribute('y2',y2);
  line.setAttribute('stroke',color); line.setAttribute('stroke-width','3');
  if(dashed) line.setAttribute('stroke-dasharray','6 4');
  line.setAttribute('marker-end','url(#vArrow'+color.replace('#','')+')');
  return line;
}
function ensureMarker(targetSvg, color){
  if(targetSvg.querySelector('#vArrow'+color.replace('#',''))) return;
  let defs = targetSvg.querySelector('defs');
  if(!defs){ defs = document.createElementNS(NS,'defs'); targetSvg.appendChild(defs); }
  const marker = document.createElementNS(NS,'marker');
  marker.setAttribute('id','vArrow'+color.replace('#',''));
  marker.setAttribute('markerWidth','8'); marker.setAttribute('markerHeight','8');
  marker.setAttribute('refX','6'); marker.setAttribute('refY','3'); marker.setAttribute('orient','auto');
  const path = document.createElementNS(NS,'path');
  path.setAttribute('d','M0,0 L6,3 L0,6 Z'); path.setAttribute('fill',color);
  marker.appendChild(path); defs.appendChild(marker);
}
if(svg){
  function updateVectorSim(){
    const M1 = parseFloat(m1.value), A1 = parseFloat(a1.value)*Math.PI/180;
    const M2 = parseFloat(m2.value), A2 = parseFloat(a2.value)*Math.PI/180;
    const x1 = M1*Math.cos(A1), y1 = M1*Math.sin(A1);
    const x2 = M2*Math.cos(A2), y2 = M2*Math.sin(A2);
    const rx = x1+x2, ry = y1+y2;
    const mag = Math.sqrt(rx*rx+ry*ry);
    let ang = Math.atan2(ry,rx)*180/Math.PI; if(ang<0) ang+=360;

    svg.innerHTML = '';
    ['#E4572E','#2F7A6B','#1E2A44'].forEach(c=>ensureMarker(svg,c));
    const axisX = document.createElementNS(NS,'line');
    axisX.setAttribute('x1',10); axisX.setAttribute('y1',CY); axisX.setAttribute('x2',290); axisX.setAttribute('y2',CY);
    axisX.setAttribute('stroke','#1E2A44'); axisX.setAttribute('opacity','0.15');
    const axisY = document.createElementNS(NS,'line');
    axisY.setAttribute('x1',CX); axisY.setAttribute('y1',10); axisY.setAttribute('x2',CX); axisY.setAttribute('y2',290);
    axisY.setAttribute('stroke','#1E2A44'); axisY.setAttribute('opacity','0.15');
    svg.appendChild(axisX); svg.appendChild(axisY);

    svg.appendChild(drawArrow(CX,CY, CX+x1*SCALE, CY-y1*SCALE, '#E4572E', false));
    svg.appendChild(drawArrow(CX+x1*SCALE,CY-y1*SCALE, CX+x1*SCALE+x2*SCALE, CY-y1*SCALE-y2*SCALE, '#2F7A6B', false));
    svg.appendChild(drawArrow(CX,CY, CX+rx*SCALE, CY-ry*SCALE, '#1E2A44', true));

    document.getElementById('m1out').textContent = M1+' N';
    document.getElementById('a1out').textContent = a1.value+'°';
    document.getElementById('m2out').textContent = M2+' N';
    document.getElementById('a2out').textContent = a2.value+'°';
    document.getElementById('resMag').textContent = mag.toFixed(1)+' N';
    document.getElementById('resAng').textContent = ang.toFixed(1)+'°';
  }
  [m1,a1,m2,a2].forEach(el=>el.addEventListener('input', updateVectorSim));
  updateVectorSim();
}

/* ============ SIM 2: F = m·a ============ */
const Fin = document.getElementById('Fin'), Min = document.getElementById('Min');
const mover = document.getElementById('mover');
const playBtn = document.getElementById('playBtn'), resetBtn = document.getElementById('resetBtn');
let running = false, pos = 6;

if(Fin && Min){
  function updateFma(){
    const F = parseFloat(Fin.value), M = parseFloat(Min.value);
    const acc = F/M;
    document.getElementById('Fout').textContent = F+' N';
    document.getElementById('Mout').textContent = M+' kg';
    document.getElementById('accOut').textContent = acc.toFixed(2)+' m/s²';
    document.getElementById('feqOut').textContent = F+' = '+M+' × '+acc.toFixed(2);
    return acc;
  }
  [Fin,Min].forEach(el=>el.addEventListener('input', updateFma));
  updateFma();

  function step(){
    if(!running) return;
    const acc = updateFma();
    pos += 1 + acc*0.15;
    const trackWidth = mover.parentElement.clientWidth - 40;
    if(pos > trackWidth){ pos = 6; play('whoosh'); }
    mover.style.left = pos+'px';
    requestAnimationFrame(step);
  }
  playBtn.addEventListener('click', ()=>{
    running = !running;
    play('click');
    playBtn.textContent = running ? '❚❚ Pausar' : '▶ Iniciar';
    playBtn.classList.toggle('active', running);
    if(running) step();
  });
  resetBtn.addEventListener('click', ()=>{
    play('click');
    running = false; pos = 6; mover.style.left='6px';
    playBtn.textContent = '▶ Iniciar'; playBtn.classList.remove('active');
  });
}

/* ============ DCL BUILDER ============ */
const forceList = document.getElementById('forceList');
const dclSvg = document.getElementById('dclSvg');
const dclVerdict = document.getElementById('dclVerdict');
let forces = [];
let fIdCounter = 0;
const forceColors = {Peso:'#E4572E', Normal:'#2F7A6B', Aplicada:'#F2B705', 'Fricción':'#8B92A3', 'Tensión':'#1E2A44'};

if(dclSvg){
  document.querySelectorAll('.chip').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      play('click');
      progress.dclUsed = true; renderProgress();
      fIdCounter++;
      forces.push({id:fIdCounter, name:btn.dataset.force, mag:20, angle:parseFloat(btn.dataset.angle)});
      renderForceList();
      renderDcl();
    });
  });

  function renderForceList(){
    forceList.innerHTML = '';
    forces.forEach(f=>{
      const row = document.createElement('div');
      row.className='force-item';
      row.innerHTML = `<span style="color:${forceColors[f.name]}">■</span> ${f.name}
        <input type="range" min="0" max="100" value="${f.mag}" data-id="${f.id}" class="fmag">
        <span>${f.mag}N · ${f.angle}°</span>
        <button class="rm" data-id="${f.id}" aria-label="Quitar fuerza">×</button>`;
      forceList.appendChild(row);
    });
    forceList.querySelectorAll('.fmag').forEach(inp=>{
      inp.addEventListener('input', e=>{
        const f = forces.find(x=>x.id==e.target.dataset.id);
        f.mag = parseFloat(e.target.value);
        renderForceList(); renderDcl();
      });
    });
    forceList.querySelectorAll('.rm').forEach(btn=>{
      btn.addEventListener('click', e=>{
        play('click');
        forces = forces.filter(x=>x.id!=e.target.dataset.id);
        renderForceList(); renderDcl();
      });
    });
  }

  function renderDcl(){
    dclSvg.innerHTML = '';
    const cx=150, cy=150, scale=1.1;
    ['#E4572E','#2F7A6B','#F2B705','#8B92A3','#1E2A44'].forEach(c=>ensureMarker(dclSvg,c));
    const box = document.createElementNS(NS,'rect');
    box.setAttribute('x',cx-22); box.setAttribute('y',cy-22); box.setAttribute('width',44); box.setAttribute('height',44);
    box.setAttribute('fill','#FDFBF5'); box.setAttribute('stroke','#1E2A44'); box.setAttribute('stroke-width','2');
    dclSvg.appendChild(box);

    let sumX=0, sumY=0;
    forces.forEach(f=>{
      const rad = f.angle*Math.PI/180;
      const x2 = cx + f.mag*scale*Math.cos(rad);
      const y2 = cy - f.mag*scale*Math.sin(rad);
      sumX += f.mag*Math.cos(rad); sumY += f.mag*Math.sin(rad);
      dclSvg.appendChild(drawArrow(cx,cy,x2,y2,forceColors[f.name],false));
    });

    if(forces.length){
      const netMag = Math.sqrt(sumX*sumX+sumY*sumY);
      const nx = cx + sumX*scale, ny = cy - sumY*scale;
      if(netMag>0.5) dclSvg.appendChild(drawArrow(cx,cy,nx,ny,'#1E2A44',true));

      if(netMag < 2){
        dclVerdict.className='dcl-verdict eq';
        dclVerdict.textContent = 'Fuerza neta ≈ 0 N → el cuerpo está en equilibrio (1ª Ley de Newton).';
      } else {
        dclVerdict.className='dcl-verdict acc';
        dclVerdict.textContent = `Fuerza neta = ${netMag.toFixed(1)} N → el cuerpo acelera (2ª Ley: a = Fneta / m).`;
      }
    } else {
      dclVerdict.className='dcl-verdict eq';
      dclVerdict.textContent = 'Agrega al menos una fuerza para comenzar.';
    }
  }
  renderDcl();
}

/* ============ DETECTIVE DE NEWTON ============ */
const detCases = [
  {text:'Un pasajero de pie en un bus sale despedido hacia adelante cuando el conductor frena de golpe.', law:1, exp:'El cuerpo del pasajero tiende a seguir en movimiento: eso es inercia, Primera Ley.'},
  {text:'Un cohete expulsa gases hacia abajo a gran velocidad y, como reacción, es impulsado hacia arriba.', law:3, exp:'Cada fuerza genera una fuerza igual y opuesta: gases hacia abajo, cohete hacia arriba.'},
  {text:'Empujas un carrito de supermercado vacío y luego uno lleno con la misma fuerza: el lleno acelera menos.', law:2, exp:'Misma fuerza, más masa → menor aceleración. Eso es F = m·a.'},
  {text:'Al apoyar la mano sobre una pared y empujar, sientes que la pared te empuja de vuelta con la misma fuerza.', law:3, exp:'Tu mano empuja la pared; la pared empuja tu mano con igual magnitud y dirección opuesta.'},
  {text:'Una moneda sobre un mantel permanece quieta cuando jalas el mantel muy rápido.', law:1, exp:'La moneda resiste el cambio en su estado de reposo: inercia otra vez.'},
  {text:'Un patinador necesita aplicar más fuerza para lograr la misma aceleración si lleva puesta una mochila pesada.', law:2, exp:'A mayor masa, se requiere mayor fuerza para conseguir la misma aceleración.'},
  {text:'Una nave en el espacio profundo, sin motores encendidos, sigue moviéndose en línea recta indefinidamente.', law:1, exp:'Sin fuerza neta actuando, el movimiento rectilíneo uniforme continúa: inercia.'},
  {text:'Al nadar, empujas el agua hacia atrás con tus brazos y el agua te impulsa hacia adelante.', law:3, exp:'El agua reacciona a tu empuje con una fuerza igual y de sentido contrario.'}
];
let detIndex = 0, detScore = 0, detStreak = 0, detBest = 0, detAnswered = false;
const detScenarioEl = document.getElementById('detScenario');

if(detScenarioEl){
  function loadDetCase(){
    detAnswered = false;
    detScenarioEl.style.opacity = 0;
    setTimeout(()=>{
      detScenarioEl.textContent = detCases[detIndex].text;
      detScenarioEl.style.opacity = 1;
    }, 150);
    document.getElementById('detCounter').textContent = `Caso ${detIndex+1} / ${detCases.length}`;
    document.getElementById('detFeedback').className = 'det-feedback';
    document.getElementById('detNext').style.display = 'none';
    document.querySelectorAll('.det-btn').forEach(b=>b.disabled=false);
  }
  document.querySelectorAll('.det-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      if(detAnswered) return;
      detAnswered = true;
      const chosen = parseInt(btn.dataset.law);
      const correct = detCases[detIndex].law;
      const fb = document.getElementById('detFeedback');
      const card = document.querySelector('.detective-card');
      document.querySelectorAll('.det-btn').forEach(b=>b.disabled=true);
      if(chosen===correct){
        detScore++; detStreak++; detBest = Math.max(detBest, detStreak);
        fb.className = 'det-feedback show correct';
        fb.textContent = '✓ Correcto — ' + detCases[detIndex].exp;
        card.classList.add('pop'); setTimeout(()=>card.classList.remove('pop'),400);
        if(detStreak>0 && detStreak%3===0){ play('streak'); confettiBurst(); } else { play('correct'); }
      } else {
        detStreak = 0;
        fb.className = 'det-feedback show wrong';
        fb.textContent = '✕ No exactamente — ' + detCases[detIndex].exp;
        card.classList.add('shake'); setTimeout(()=>card.classList.remove('shake'),500);
        play('wrong');
      }
      document.getElementById('detScore').textContent = detScore;
      document.getElementById('detStreak').textContent = detStreak;
      progress.detBestStreak = detBest; renderProgress();
      if(detIndex < detCases.length-1){
        document.getElementById('detNext').style.display='inline-flex';
      } else {
        play('complete'); confettiBurst();
        document.getElementById('detRestart').style.display='inline-flex';
      }
    });
  });
  document.getElementById('detNext').addEventListener('click', ()=>{ play('click'); detIndex++; loadDetCase(); });
  document.getElementById('detRestart').addEventListener('click', ()=>{
    play('click');
    detIndex=0; detScore=0; detStreak=0;
    document.getElementById('detScore').textContent=0;
    document.getElementById('detStreak').textContent=0;
    document.getElementById('detRestart').style.display='none';
    loadDetCase();
  });
  loadDetCase();
}

/* ============ QUIZ ============ */
const quizData = [
  {topic:'Leyes de Newton', q:'¿Cuál es la fórmula de la Segunda Ley de Newton?', opts:['F = m·v','F = m·a','F = m / a','F = a / m'], correct:1},
  {topic:'Vectores', q:'Un vector queda completamente definido por:', opts:['Solo su magnitud','Solo su dirección','Su magnitud y su dirección','El color con que se dibuja'], correct:2},
  {topic:'Leyes de Newton', q:'Según la Primera Ley, un objeto en reposo permanece en reposo a menos que:', opts:['Pase suficiente tiempo','Actúe sobre él una fuerza neta','Cambie de temperatura','Se le pinte de otro color'], correct:1},
  {topic:'Leyes de Newton', q:'La Tercera Ley de Newton establece que las fuerzas de acción y reacción:', opts:['Tienen igual magnitud pero actúan en cuerpos distintos','Siempre se cancelan entre sí','Actúan sobre el mismo cuerpo','Solo existen en el espacio exterior'], correct:0},
  {topic:'Vectores', q:'Al sumar dos vectores perpendiculares de 3 N y 4 N, ¿cuál es la magnitud del vector resultante?', opts:['7 N','1 N','5 N','12 N'], correct:2},
];
let qIndex = 0, qCorrectCount = 0;
const quizCard = document.getElementById('quizCard');

if(quizCard){
  function loadQuiz(){
    const item = quizData[qIndex];
    document.getElementById('quizProgress').textContent = `Pregunta ${qIndex+1} de ${quizData.length}`;
    document.getElementById('quizTopic').textContent = item.topic;
    document.getElementById('quizQ').textContent = item.q;
    const optsDiv = document.getElementById('quizOpts');
    optsDiv.innerHTML = '';
    const letters = ['A','B','C','D'];
    item.opts.forEach((opt,i)=>{
      const b = document.createElement('button');
      b.className='qopt';
      b.innerHTML = `<span class="letter">${letters[i]}</span> <span>${opt}</span>`;
      b.addEventListener('click', ()=>selectQuizOpt(i));
      optsDiv.appendChild(b);
    });
    document.getElementById('quizNext').classList.remove('show');
  }
  function selectQuizOpt(i){
    const item = quizData[qIndex];
    const btns = document.querySelectorAll('.qopt');
    btns.forEach(b=>b.disabled=true);
    btns[item.correct].classList.add('correct');
    if(i!==item.correct){ btns[i].classList.add('wrong'); play('wrong'); } else { qCorrectCount++; play('correct'); }
    document.getElementById('quizNext').classList.add('show');
  }
  document.getElementById('quizNext').addEventListener('click', ()=>{
    play('click');
    if(qIndex < quizData.length-1){ qIndex++; loadQuiz(); } else { showQuizResult(); }
  });
  function showQuizResult(){
    progress.quizBest = progress.quizBest===null ? qCorrectCount : Math.max(progress.quizBest, qCorrectCount);
    renderProgress();
    play('complete');
    if(qCorrectCount>=4) confettiBurst();
    const card = document.getElementById('quizCard');
    card.innerHTML = `
      <div class="quiz-top"><span>Resultado</span><span>${quizData.length} preguntas</span></div>
      <div class="quiz-q">Obtuviste ${qCorrectCount} de ${quizData.length} correctas</div>
      <p style="color:var(--ink-soft); margin-bottom:20px;">${qCorrectCount>=4 ? 'Excelente dominio de vectores y leyes de Newton.' : qCorrectCount>=3 ? 'Vas bien, repasa los módulos que fallaste.' : 'Vuelve a los módulos de arriba antes de reintentar.'}</p>
      <button class="btn btn-primary" id="quizRestart">↺ Reintentar evaluación</button>
    `;
    document.getElementById('quizRestart').addEventListener('click', ()=>{
      play('click');
      qIndex=0; qCorrectCount=0;
      card.innerHTML = `
        <div class="quiz-top"><span id="quizProgress">Pregunta 1 de 5</span><span id="quizTopic">Vectores</span></div>
        <div class="quiz-q" id="quizQ"></div>
        <div class="quiz-opts" id="quizOpts"></div>
        <button class="btn btn-primary quiz-next" id="quizNext">Siguiente →</button>`;
      document.getElementById('quizNext').addEventListener('click', ()=>{
        play('click');
        if(qIndex < quizData.length-1){ qIndex++; loadQuiz(); } else { showQuizResult(); }
      });
      loadQuiz();
    });
  }
  loadQuiz();
}

/* ============ GENERIC BUTTON CLICK SOUND ============ */
document.querySelectorAll('.btn, .nav-links a').forEach(el=>{
  el.addEventListener('click', ()=>play('click'));
});

/* ============ PROGRESS MODAL (localStorage) ============ */
const navProgressBtn = document.querySelector('.nav-progress-btn');
const progressModal = document.getElementById('progressModal');
const pmModules = document.getElementById('pmModules');
const pmQuiz = document.getElementById('pmQuiz');
const pmDet = document.getElementById('pmDet');
const pmDcl = document.getElementById('pmDcl');
const pmSave = document.getElementById('pmSave');
const pmReset = document.getElementById('pmReset');
const pmClose = document.getElementById('pmClose');

function loadProgressState(){
  const raw = localStorage.getItem('fv_progress');
  if(!raw) return null;
  try{ return JSON.parse(raw); }catch(e){ return null; }
}
function saveProgressState(state){ localStorage.setItem('fv_progress', JSON.stringify(state)); }

function openProgressModal(){
  const state = loadProgressState() || { modulesDone:1, quizBest:null, detBestStreak:0, dclUsed:false };
  if(pmModules) pmModules.value = state.modulesDone;
  if(pmQuiz) pmQuiz.value = state.quizBest === null ? '' : state.quizBest;
  if(pmDet) pmDet.value = state.detBestStreak;
  if(pmDcl) pmDcl.checked = !!state.dclUsed;
  if(progressModal){ progressModal.style.display='block'; progressModal.setAttribute('aria-hidden','false'); }
}

function closeProgressModal(){ if(progressModal){ progressModal.style.display='none'; progressModal.setAttribute('aria-hidden','true'); } }

if(navProgressBtn) navProgressBtn.addEventListener('click', openProgressModal);
if(pmClose) pmClose.addEventListener('click', closeProgressModal);
if(pmReset) pmReset.addEventListener('click', ()=>{
  localStorage.removeItem('fv_progress');
  renderProgress();
  closeProgressModal();
});
if(pmSave) pmSave.addEventListener('click', ()=>{
  const state = { modulesDone: Math.max(0, Math.min(6, parseInt(pmModules.value||0))),
    quizBest: pmQuiz.value === '' ? null : Math.max(0, Math.min(5, parseInt(pmQuiz.value||0))),
    detBestStreak: Math.max(0, parseInt(pmDet.value||0)),
    dclUsed: !!pmDcl.checked };
  saveProgressState(state);
  renderProgress(state);
  closeProgressModal();
});

/* Initialize progress from storage on load */
(function(){ const s = loadProgressState(); if(s) renderProgress(s); })();