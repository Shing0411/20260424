let colors = ["#2d6a4f", "#40916c", "#52b788", "#74c69d", "#95d5b2"];
let backSeaweeds = [], frontSeaweeds = [];
let fishGroup = [], bubbles = [], popParticles = [];
let popSound, iframe;

function preload() {
  soundFormats('mp3');
  popSound = loadSound('pop.mp3'); 
}

function setup() {
  // 建立畫布
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.position(0, 0);
  cnv.style('z-index', '10');          // 畫布在最上層
  cnv.style('pointer-events', 'none'); // 允許點擊穿透到 iframe

  // 建立底層 iframe
  iframe = createElement('iframe');
  iframe.attribute('src', 'https://www.et.tku.edu.tw');
  iframe.position(0, 0);
  iframe.size(windowWidth, windowHeight);
  iframe.style('border', 'none');
  iframe.style('z-index', '1');

  // 初始化生物
  for (let i = 0; i < 15; i++) {
    let s = { x: random(width), rid: random(1000), h: random(height*0.4, height*0.7), w: random(15, 35), clr: color(random(colors)), clickAmp: 0 };
    if (i % 2 === 0) backSeaweeds.push(s); else frontSeaweeds.push(s);
  }
  for (let i = 0; i < 8; i++) fishGroup.push(createFish());
  for (let i = 0; i < 15; i++) bubbles.push(createBubble(random(height)));

  // 【核心修正】：全域點擊監聽
  // 即使 canvas 設定了 pointer-events: none，window 依然能抓到點擊
  window.addEventListener('mousedown', (e) => {
    handleGlobalClick(e.clientX, e.clientY);
  });
}

function draw() {
  clear(); // 確保透明度疊加正確
  background(202, 240, 248, 51); // 0.2 透明度的 #caf0f8

  drawSeaweedGroup(backSeaweeds);
  handleBubbles();

  for (let f of fishGroup) {
    updateNaturalFish(f);
    drawNaturalFish(f);
  }

  drawSeaweedGroup(frontSeaweeds);
  handlePopParticles();
}

// 處理「穿透點擊」後的互動邏輯
function handleGlobalClick(mx, my) {
  // 確保音訊環境啟動 (現代瀏覽器規範)
  userStartAudio();

  // 1. 檢查氣泡點擊
  for (let i = bubbles.length - 1; i >= 0; i--) {
    let b = bubbles[i];
    let d = dist(mx, my, b.x, b.y);
    if (d < b.size + 10) { // 加一點點寬容度
      createPop(b.x, b.y);
      bubbles[i] = createBubble();
      return; // 點到水泡就不觸發其他的
    }
  }

  // 2. 檢查魚的驚嚇
  for (let f of fishGroup) {
    let d = dist(mx, my, f.pos.x, f.pos.y);
    if (d < 100) {
      let escapeDir = p5.Vector.sub(f.pos, createVector(mx, my));
      escapeDir.setMag(15);
      f.vel = escapeDir;
      f.scareTimer = 40;
    }
  }

  // 3. 檢查海葵擺動
  let allSeaweeds = [...backSeaweeds, ...frontSeaweeds];
  for (let s of allSeaweeds) {
    let d = dist(mx, my, s.x, height - s.h/2);
    if (d < 120) s.clickAmp = 150;
  }
}

// --- 氣泡功能 (含自動爆裂與聲音) ---
function handleBubbles() {
  for (let i = bubbles.length - 1; i >= 0; i--) {
    let b = bubbles[i];
    b.y -= b.speed;
    b.x += sin(frameCount * 0.05 + b.noiseOff) * 0.5;

    // 自動爆裂
    if (b.startY - b.y > b.maxRiseDistance) {
      createPop(b.x, b.y);
      bubbles[i] = createBubble();
      continue;
    }

    noStroke(); fill(255, 255, 255, 100);
    ellipse(b.x, b.y, b.size);
    fill(255, 255, 255, 200);
    ellipse(b.x - b.size*0.2, b.y - b.size*0.2, b.size * 0.2);
    if (b.y < -b.size) bubbles[i] = createBubble();
  }
}

function createPop(x, y) {
  // 播放聲音
  if (popSound && popSound.isLoaded()) {
    popSound.play();
  }
  // 產生白色 0.5 透明度粒子
  for (let i = 0; i < 8; i++) {
    popParticles.push({ x: x, y: y, vx: random(-3, 3), vy: random(-3, 3), life: 127.5 });
  }
}

function handlePopParticles() {
  for (let i = popParticles.length - 1; i >= 0; i--) {
    let p = popParticles[i];
    p.x += p.vx; p.y += p.vy; p.life -= 8;
    stroke(255, 255, 255, p.life); strokeWeight(3);
    point(p.x, p.y);
    if (p.life <= 0) popParticles.splice(i, 1);
  }
}

// --- 魚群自然游動與繪製 (維持) ---
function createFish() {
  return { pos: createVector(random(width), random(height*0.3, height*0.8)), vel: createVector(random(1, 2), 0), acc: createVector(0, 0), maxSpeed: random(1.5, 3), size: random(15, 25), noiseOff: random(1000), scareTimer: 0 };
}

function updateNaturalFish(f) {
  let angle = map(noise(f.noiseOff + frameCount * 0.01), 0, 1, -PI/4, PI/4);
  let force = p5.Vector.fromAngle(angle).setMag(0.1);
  f.acc.add(force); f.vel.add(f.acc);
  let limit = (f.scareTimer > 0) ? 12 : f.maxSpeed;
  if (f.scareTimer > 0) f.scareTimer--;
  f.vel.limit(limit); f.pos.add(f.vel); f.acc.mult(0);
  if (f.pos.x > width + 50) f.pos.x = -50; if (f.pos.x < -50) f.pos.x = width + 50;
  if (f.pos.y < 0) f.pos.y = height; if (f.pos.y > height) f.pos.y = 0;
}

function drawNaturalFish(f) {
  push(); translate(f.pos.x, f.pos.y); rotate(f.vel.heading());
  let stretch = map(f.vel.mag(), 0, 12, 1, 1.6);
  noStroke(); fill(160, 180, 200, 200); ellipse(0, 0, f.size * 2 * stretch, f.size);
  fill(0); ellipse(f.size*0.5, -f.size*0.1, 3, 3);
  let tailWag = sin(frameCount * 0.2 * f.vel.mag()) * 10;
  fill(255, 120, 0); push(); rotate(radians(tailWag)); triangle(-f.size, 0, -f.size-f.size/2, -f.size/2, -f.size-f.size/2, f.size/2); pop();
  pop();
}

// --- 海葵群組繪製 (維持) ---
function drawSeaweedGroup(group) {
  push(); translate(0, height);
  for (let s of group) {
    s.clickAmp = lerp(s.clickAmp, 0, 0.03);
    drawSeaweedBody(s);
  }
  pop();
}

function drawSeaweedBody(s) {
  let segments = 30; let spacing = s.h / segments;
  fill(s.clr); noStroke();
  beginShape();
  for (let i = 0; i <= segments; i++) {
    let y = -(i * spacing);
    let n = noise(frameCount * 0.01 + s.rid, i * 0.08);
    let sway = (map(n, 0, 1, -15, 15) + map(n, 0, 1, -s.clickAmp, s.clickAmp)) * (i / segments);
    vertex(s.x + sway + map(i, 0, segments, s.w, 1)/2, y);
  }
  for (let i = segments; i >= 0; i--) {
    let y = -(i * spacing);
    let n = noise(frameCount * 0.01 + s.rid, i * 0.08);
    let sway = (map(n, 0, 1, -15, 15) + map(n, 0, 1, -s.clickAmp, s.clickAmp)) * (i / segments);
    vertex(s.x + sway - map(i, 0, segments, s.w, 1)/2, y);
  }
  endShape(CLOSE);
}

function createBubble(startY) {
  let y = startY || height + 20;
  return { x: random(width), y: y, startY: y, maxRiseDistance: random(height*0.5, height*0.9), size: random(10, 25), speed: random(1, 2), noiseOff: random(1000) };
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  iframe.size(windowWidth, windowHeight);
}