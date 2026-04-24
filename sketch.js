let signals = [];
let iframe;
let currentStatus = "系統上線 // 解碼協議已啟動";
let appState = "WELCOME"; 

// === 音訊變數 ===
let bgm;
let explosionSound; 

// === 3D 繪圖與裝飾變數 ===
let pg3D; 
let welcomeAngle = 0;
let stars = [];
let bgParticles = [];
let ripples = []; 
let ufos = []; 

// === 🤖 AI 互動聊天系統變數 ===
let aiX, aiY, aiSize;
let isChatOpen = false;
let chatInput, chatBtn;
let chatHistory = [];

// === AI 與作業模式切換紀錄 ===
let wasIframeOpenBeforeChat = false;
let lastHomeworkUrl = "";

// 虛擬畫布基準大小
const BASE_W = 1200;
const BASE_H = 800;
let scaleVal = 1;

// ⚠️ 預載入音效檔案
// 請確認音檔名稱為：
// 1. Finale - John Williams.mp3
// 2. data_pulse.mp3
function preload() {
  soundFormats('mp3');

  bgm = loadSound(
    'Finale - John Williams.mp3',
    () => console.log('背景音樂載入成功'),
    () => {
      console.log('背景音樂載入失敗，請確認檔名是否為 Finale - John Williams.mp3');
      bgm = null;
    }
  );

  explosionSound = loadSound(
    'data_pulse.mp3',
    () => console.log('AI 音效載入成功'),
    () => {
      console.log('AI 音效載入失敗，請確認檔名是否為 data_pulse.mp3');
      explosionSound = null;
    }
  );
}

function setup() {
  document.body.style.margin = '0';
  document.body.style.overflow = 'hidden';

  createCanvas(windowWidth, windowHeight);
  pixelDensity(1); 

  if (bgm) bgm.setVolume(0.4); 
  if (explosionSound) explosionSound.setVolume(0.8);

  aiSize = 80;

  pg3D = createGraphics(BASE_W, BASE_H, WEBGL);
  pg3D.noFill();

  for (let i = 0; i < 300; i++) {
    stars.push({
      x: random(-BASE_W, BASE_W),
      y: random(-BASE_H, BASE_H),
      z: random(-BASE_W, BASE_W),
      pz: random(-BASE_W, BASE_W)
    });
  }
  
  for (let i = 0; i < 50; i++) {
    bgParticles.push(new BgParticle());
  }

  for (let i = 0; i < 3; i++) {
    ufos.push(new UFO());
  }

  // 初始化 Iframe
  iframe = createElement('iframe');
  iframe.style('border', '2px solid rgba(0, 255, 255, 0.5)');
  iframe.style('box-shadow', '0 0 30px rgba(0, 255, 255, 0.2)');
  iframe.style('background', '#000');
  iframe.style('display', 'none');
  iframe.style('z-index', '10'); 
  iframe.style('position', 'absolute');

  // 初始化 AI 聊天輸入框
  chatInput = createInput('');
  chatInput.style('display', 'none');
  chatInput.style('position', 'absolute');
  chatInput.style('z-index', '20');
  chatInput.style('background', 'rgba(0, 20, 40, 0.95)');
  chatInput.style('color', '#00FFFF');
  chatInput.style('border', '1px solid #00FFFF');
  chatInput.style('padding', '5px 10px');
  chatInput.style('font-size', '16px');
  chatInput.style('box-sizing', 'border-box');
  
  chatInput.elt.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
      e.preventDefault(); 
      handleChatSubmit();
    }
  });

  // 初始化 AI 傳送按鈕
  chatBtn = createButton('傳送');
  chatBtn.style('display', 'none');
  chatBtn.style('position', 'absolute');
  chatBtn.style('z-index', '20');
  chatBtn.style('background', '#00FFFF');
  chatBtn.style('color', '#000');
  chatBtn.style('border', 'none');
  chatBtn.style('font-weight', 'bold');
  chatBtn.style('cursor', 'pointer');
  chatBtn.mousePressed(handleChatSubmit);

  chatHistory.push({
    sender: "Oracle",
    text: "絕地大師您好！我是星際編碼助理 Oracle。請輸入關於 p5.js 的疑問，例如：for迴圈、vertex、class、iframe、顏色、音樂。"
  });

  calculateScale();

  let homeworkData = [
    { label: "SIG-01", title: "向量動能軌跡", link: "https://shing0411.github.io/20260223/" },
    { label: "SIG-02", title: "光譜頻率位移", link: "./Homework 2/index.html" },
    { label: "SIG-03", title: "賽博密碼矩陣", link: "./Homework 3/index.html" },
    { label: "SIG-04", title: "仿生生命協議", link: "./Homework 4/index.html" },
    { label: "SIG-05", title: "離子路徑導航", link: "./Homework 5/index.html" },
    { label: "SIG-06", title: "中子地雷清除", link: "./Homework 6/index.html" }
  ];

  for (let i = 0; i < homeworkData.length; i++) {
    let x = (i < 3) ? -BASE_W / 2 + 130 : BASE_W / 2 - 130; 
    let y = -BASE_H / 2 + 200 + (i % 3) * 200;
    signals.push(new SignalNode(x, y, homeworkData[i]));
  }
}

function draw() {
  background(2, 5, 18); 
  
  push();
  translate(width / 2, height / 2);
  scale(scaleVal); 

  if (appState === "WELCOME") {
    draw3DCore(); 
    image(pg3D, -BASE_W / 2, -BASE_H / 2); 
    drawWelcomeText();      
  } else {
    drawPlexusNetwork(); 

    for (let u of ufos) {
      u.update();
      u.display();
    }

    drawSpaceGrid();     
    drawRadarSweep();    
    drawDecoderFrame();   
    
    for (let s of signals) {
      s.update();
      s.display();
    }
    
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].update();
      ripples[i].display();

      if (ripples[i].alpha <= 0) {
        ripples.splice(i, 1);
      }
    }
    
    drawSystemLog();
    
    if (isIframeVisible()) {
      drawCloseHint();
    }
  }

  pop(); 

  // AI 視窗改成螢幕座標繪製，不再放進 scaleVal 裡
  if (isChatOpen) {
    drawChatWindow();
  }
  
  if (appState === "MAIN") {
    drawAIAssistant();
  }

  drawScanLines();
}

// --------------------------------------------------------
// 🤖 AI 聊天系統核心
// --------------------------------------------------------

function openAIChat() {
  wasIframeOpenBeforeChat = isIframeVisible();

  // AI 開啟時，先隱藏作業 iframe，避免 iframe 蓋住 AI 視窗
  if (iframe) {
    iframe.style('display', 'none');
  }

  isChatOpen = true;

  chatInput.style('display', 'block');
  chatBtn.style('display', 'block');
  updateChatDOM();

  chatInput.elt.focus();

  currentStatus = "AI 助理 Oracle：全息通訊協議已開啟";
}

function closeAIChat() {
  isChatOpen = false;

  chatInput.style('display', 'none');
  chatBtn.style('display', 'none');

  // 關閉 AI 後，回到原本的作業模式
  if (wasIframeOpenBeforeChat && iframe) {
    iframe.style('display', 'block');
    updateIframe();
    currentStatus = "已返回作業模式 // 可繼續觀看其他作業";
  } else {
    currentStatus = "系統就緒 // 待命模式";
  }
}

function handleChatSubmit() {
  if (!chatInput) return false;

  let msg = chatInput.value().trim();
  if (msg === '') return false;
  
  chatHistory.push({
    sender: "You",
    text: msg
  });

  chatInput.value(''); 

  let reply = getStarWarsAIResponse(msg);

  chatHistory.push({
    sender: "Oracle",
    text: reply
  });

  while (chatHistory.length > 6) {
    chatHistory.shift();
  }

  currentStatus = "AI 助理 Oracle：已完成回覆";

  return false;
}

function getStarWarsAIResponse(input) {
  let txt = input.toLowerCase();

  if (
    txt.includes("for") ||
    txt.includes("迴圈") ||
    txt.includes("陣列") ||
    txt.includes("array")
  ) {
    return "絕地武士說：使用 for 迴圈與陣列，就像複製人軍團一樣，能讓你一次召喚並控制成千上萬的物件！";
  }

  if (
    txt.includes("vertex") ||
    txt.includes("頂點") ||
    txt.includes("點") ||
    txt.includes("形狀")
  ) {
    return "vertex() 是繪製死星藍圖的關鍵！配合 beginShape()，你可以勾勒出宇宙中任何星際戰艦的輪廓。";
  }

  if (
    txt.includes("class") ||
    txt.includes("物件") ||
    txt.includes("導向")
  ) {
    return "Class（類別）就像製造鈦戰機的藍圖工廠。只要寫好一個 Class，你就能源源不絕地產生擁有獨立屬性的飛行中隊！";
  }

  if (
    txt.includes("iframe") ||
    txt.includes("網頁") ||
    txt.includes("連結")
  ) {
    return "iframe 就像千年鷹號的超空間跳躍引擎，可以把其他作業網頁直接嵌入到目前畫面中。";
  }

  if (
    txt.includes("color") ||
    txt.includes("顏色") ||
    txt.includes("fill")
  ) {
    return "要決定你的光劍顏色嗎？使用 fill(255, 0, 0) 代表紅色，fill(0, 255, 0) 代表綠色，fill(0, 255, 255) 則是科技感滿滿的青色！";
  }

  if (
    txt.includes("音樂") ||
    txt.includes("聲音") ||
    txt.includes("sound") ||
    txt.includes("loadsound")
  ) {
    return "在 p5.js 中可以使用 loadSound() 載入音效，但要記得引入 p5.sound 函式庫，而且檔名、空格、副檔名都要完全一樣。";
  }

  if (
    txt.includes("mouse") ||
    txt.includes("滑鼠") ||
    txt.includes("點擊")
  ) {
    return "滑鼠互動通常會使用 mousePressed()、mouseX、mouseY。你可以用 dist() 判斷滑鼠是否點到某個角色或按鈕。";
  }

  if (
    txt.includes("function") ||
    txt.includes("函式")
  ) {
    return "function 就像一個可以重複使用的任務指令。把常用的程式放進 function 裡，可以讓程式更乾淨、更好維護。";
  }

  return "這似乎超出了共和國資料庫範圍。不過你可以試著問我：for迴圈、class、vertex、iframe、音樂、滑鼠點擊或顏色設定。";
}

// --------------------------------------------------------
// 🤖 AI 視窗繪製：使用螢幕座標
// --------------------------------------------------------

function drawChatWindow() {
  push();

  // 使用螢幕座標，不使用虛擬座標
  let w = min(860, width * 0.72);
  let h = min(500, height * 0.72);

  let boxX = width / 2 - w / 2;
  let boxY = height / 2 - h / 2;

  // 外框
  rectMode(CORNER);
  fill(0, 15, 30, 245);
  stroke(0, 255, 255, 220);
  strokeWeight(2);
  rect(boxX, boxY, w, h, 10);

  // 標題
  fill(0, 255, 255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(20);
  textStyle(BOLD);
  text("=== 全息通訊頻道：Oracle AI ===", boxX + w / 2, boxY + 32);

  // 關閉 X
  let closeX = boxX + w - 40;
  let closeY = boxY + 40;

  let isHoverX = dist(mouseX, mouseY, closeX, closeY) < 28;

  fill(isHoverX ? 255 : 0, 50, 50);
  stroke(255, 50, 50);
  strokeWeight(2);
  ellipse(closeX, closeY, 40, 40);

  fill(isHoverX ? 0 : 255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(24);
  textStyle(BOLD);
  text("X", closeX, closeY);

  // 對話內容區
  let contentX = boxX + 35;
  let contentY = boxY + 75;
  let contentW = w - 70;
  let lineH = 62;

  textAlign(LEFT, TOP);
  textSize(16);
  textStyle(NORMAL);

  for (let i = 0; i < chatHistory.length; i++) {
    let msg = chatHistory[i];
    let y = contentY + i * lineH;

    // 避免文字跑到輸入框下面
    if (y > boxY + h - 115) {
      continue;
    }

    if (msg.sender === "Oracle") {
      fill(0, 255, 255);
      text("Oracle: " + msg.text, contentX, y, contentW, lineH);
    } else {
      fill(255, 210, 0);
      text("You: " + msg.text, contentX, y, contentW, lineH);
    }
  }

  pop();
}

function updateChatDOM() {
  if (!isChatOpen) return;
  
  let w = min(860, width * 0.72);
  let h = min(500, height * 0.72);

  let boxX = width / 2 - w / 2;
  let boxY = height / 2 - h / 2;

  let inputX = boxX + 80;
  let inputY = boxY + h - 62;

  let inputW = w - 250;
  let inputH = 40;

  let btnX = inputX + inputW + 15;
  let btnY = inputY;

  let btnW = 100;
  let btnH = 40;

  chatInput.position(inputX, inputY);
  chatInput.size(inputW, inputH);

  chatBtn.position(btnX, btnY);
  chatBtn.size(btnW, btnH);
}

// --------------------------------------------------------
// 🚀 特效與角色模組
// --------------------------------------------------------

class UFO {
  constructor() {
    this.x = random(-BASE_W / 2, BASE_W / 2);
    this.y = random(-BASE_H / 2, BASE_H / 2);
    this.size = random(30, 60);
    this.speedX = random(1.5, 3) * (random() > 0.5 ? 1 : -1);
    this.speedY = random(1, 2) * (random() > 0.5 ? 1 : -1);
    this.angle = random(TWO_PI);
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.angle += 0.02;

    if (abs(this.x) > BASE_W / 2) this.speedX *= -1;
    if (abs(this.y) > BASE_H / 2) this.speedY *= -1;
  }

  display() {
    push();
    translate(this.x, this.y);
    rotate(this.angle + frameCount * 0.01);

    noFill();
    stroke(frameCount % 60 < 30 ? 255 : 0, 255, 255, 180); 
    strokeWeight(1);

    let r = this.size;

    beginShape();
    vertex(-r, 0);
    vertex(-r * 0.6, -r * 0.2);
    vertex(0, -r * 0.3);
    vertex(r * 0.6, -r * 0.2);
    vertex(r, 0);
    vertex(r * 0.6, r * 0.2);
    vertex(0, r * 0.3);
    vertex(-r * 0.6, r * 0.2);
    endShape(CLOSE);

    beginShape();
    vertex(-r * 0.3, -r * 0.3);
    vertex(r * 0.3, -r * 0.3);
    vertex(r * 0.2, -r * 0.6);
    vertex(-r * 0.2, -r * 0.6);
    endShape(CLOSE);

    stroke(255, 0, 255, 150); 

    for (let a = 0; a < TWO_PI; a += PI / 8) {
      if (random() > 0.4) {
        let p1x = cos(a) * r * 0.5;
        let p1y = r * 0.3 + sin(a) * r * 0.1;
        let p2x = cos(a) * r * 0.6;
        let p2y = r * 0.3 + sin(a) * r * 0.15;
        line(p1x, p1y, p2x, p2y);
      }
    }

    pop();
  }
}

function drawAIAssistant() {
  aiX = width - aiSize / 2 - 30;
  aiY = height - aiSize / 2 - 30;

  let mX = (mouseX - width / 2) / scaleVal;
  let mY = (mouseY - height / 2) / scaleVal;
  let aiX_v = (aiX - width / 2) / scaleVal;
  let aiY_v = (aiY - height / 2) / scaleVal;
  let angleToMouse = atan2(mY - aiY_v, mX - aiX_v);

  push();

  translate(width / 2, height / 2); 
  scale(scaleVal); 
  translate(aiX_v, aiY_v);

  noFill();
  stroke(255, 0, 255, 150); 
  strokeWeight(2);
  rotate(frameCount * 0.02);
  drawHex(0, 0, 45);
  
  stroke(0, 255, 255, 200); 
  rotate(-frameCount * 0.04);
  drawHex(0, 0, 30);

  // 2D 畫布不能用 torus()，所以用 ellipse 取代
  if (isChatOpen) {
    stroke(255, frameCount % 60 < 30 ? 255 : 0, 255, 200); 
    strokeWeight(2 + sin(frameCount * 0.2) * 2);
    ellipse(0, 0, 80, 80);
    ellipse(0, 0, 95, 95);
  }

  rotate(-frameCount * -0.02 + angleToMouse); 
  fill(0, 255, 255);
  noStroke();
  ellipse(15, 0, 10, 10); 

  pop();

  if (appState === "MAIN") {
    fill(0, 255, 255, 150);
    textSize(10);
    textAlign(CENTER);
    text("Oracle_輔助終端", aiX, aiY + 65);
  }
}

function drawRadarSweep() {
  push();

  noFill();
  strokeWeight(1);

  stroke(0, 255, 255, 30);
  ellipse(0, 0, 600, 600);

  rotate(frameCount * 0.01);

  stroke(0, 255, 255, 80);
  arc(0, 0, 600, 600, 0, PI / 4);
  arc(0, 0, 550, 550, PI, PI + PI / 8);

  rotate(-frameCount * 0.02);

  stroke(255, 0, 255, 40); 
  for (let i = 0; i < TWO_PI; i += PI / 8) {
    arc(0, 0, 450, 450, i, i + PI / 16);
  }

  pop();
}

function drawPlexusNetwork() {
  for (let p of bgParticles) {
    p.update();
    p.display();
  }

  for (let i = 0; i < bgParticles.length; i++) {
    for (let j = i + 1; j < bgParticles.length; j++) {
      let d = dist(
        bgParticles[i].x,
        bgParticles[i].y,
        bgParticles[j].x,
        bgParticles[j].y
      );

      if (d < 120) {
        let alpha = map(d, 0, 120, 150, 0); 
        stroke(0, 255, 255, alpha);
        strokeWeight(1);
        line(bgParticles[i].x, bgParticles[i].y, bgParticles[j].x, bgParticles[j].y);
      }
    }
  }
}

class Ripple {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = 10;
    this.alpha = 255;
  }

  update() {
    this.r += 8;
    this.alpha -= 10;
  }

  display() {
    noFill();
    stroke(0, 255, 255, this.alpha);
    strokeWeight(2);
    ellipse(this.x, this.y, this.r);
  }
}

function drawHex(x, y, r) {
  beginShape();

  for (let a = 0; a < TWO_PI; a += TWO_PI / 6) {
    vertex(x + cos(a) * r, y + sin(a) * r);
  }

  endShape(CLOSE);
}

// --------------------------------------------------------
// 核心系統模組
// --------------------------------------------------------

function draw3DCore() {
  pg3D.clear();
  pg3D.push();

  pg3D.rotateX(PI / 6);
  pg3D.rotateY(welcomeAngle); 
  pg3D.stroke(0, 255, 255, 180);

  let detail = 12;
  let r = 180;

  for (let i = 0; i < detail; i++) {
    pg3D.beginShape(LINES);

    let lat1 = map(i, 0, detail, -HALF_PI, HALF_PI);
    let lat2 = map(i + 1, 0, detail, -HALF_PI, HALF_PI);

    for (let j = 0; j <= detail; j++) {
      let lon = map(j, 0, detail, 0, TWO_PI);

      pg3D.vertex(
        r * cos(lat1) * cos(lon),
        r * sin(lat1),
        r * cos(lat1) * sin(lon)
      );

      pg3D.vertex(
        r * cos(lat2) * cos(lon),
        r * sin(lat2),
        r * cos(lat2) * sin(lon)
      );
    }

    pg3D.endShape();
  }

  pg3D.rotateZ(frameCount * 0.01);
  pg3D.stroke(255, 0, 255, 120);
  pg3D.torus(250, 2);

  pg3D.rotateX(PI / 2);
  pg3D.stroke(0, 255, 255, 80);
  pg3D.torus(280, 1);

  pg3D.pop();

  welcomeAngle += 0.01;
}

function drawDecoderFrame() {
  push();

  noFill();
  stroke(0, 255, 255, 80);
  rectMode(CENTER);

  let w = 760;
  let h = 540;

  rect(0, 0, w, h);

  strokeWeight(3);
  stroke(0, 255, 255, 200);

  let s = 40;

  line(-w / 2, -h / 2, -w / 2 + s, -h / 2);
  line(-w / 2, -h / 2, -w / 2, -h / 2 + s);

  line(w / 2, h / 2, w / 2 - s, h / 2);
  line(w / 2, h / 2, w / 2, h / 2 - s); 

  pop();
}

class SignalNode {
  constructor(x, y, data) {
    this.x = x;
    this.y = y;
    this.label = data.label;
    this.title = data.title;
    this.url = data.link;
    this.r = 45;
    this.isHover = false;
    this.orbitAngle = random(TWO_PI);
  }

  update() {
    let mX = (mouseX - width / 2) / scaleVal;
    let mY = (mouseY - height / 2) / scaleVal;

    this.isHover = dist(mX, mY, this.x, this.y) < this.r;

    this.orbitAngle += this.isHover ? 0.08 : 0.02;
  }

  display() {
    push();

    translate(this.x, this.y);

    noFill();

    let or = this.r + 15;

    stroke(0, 255, 255, 50);
    ellipse(0, 0, or * 2);

    fill(this.isHover ? 255 : 0, 255, 255);
    noStroke();
    rect(
      cos(this.orbitAngle) * or - 2.5,
      sin(this.orbitAngle) * or - 2.5,
      5,
      5
    );

    noFill();
    stroke(this.isHover ? 255 : 0, 255, 255);
    strokeWeight(this.isHover ? 3 : 1);

    if (this.isHover) {
      stroke(0, 255, 255, 50);
      strokeWeight(10);
      drawHex(0, 0, this.r + 2);
    }

    stroke(this.isHover ? 255 : 0, 255, 255);
    strokeWeight(this.isHover ? 3 : 1);
    drawHex(0, 0, this.r);

    fill(0, 255, 255);
    noStroke();
    textAlign(CENTER, CENTER);
    text(this.label, 0, 0);

    if (this.isHover) {
      fill(255);
      textSize(14);
      text(this.title, 0, 75);

      stroke(0, 255, 255, 80);
      line(0, 0, -this.x * 0.4, -this.y * 0.4);
    }

    pop();
  }
}

function isIframeVisible() { 
  return iframe != null && iframe.style('display') === 'block'; 
}

function calculateScale() { 
  scaleVal = min(windowWidth / BASE_W, windowHeight / BASE_H); 

  if (isIframeVisible()) {
    updateIframe(); 
  }

  if (isChatOpen) {
    updateChatDOM();
  }
}

function updateIframe() { 
  if (!iframe) return;

  let ifW = 720 * scaleVal;
  let ifH = 500 * scaleVal; 

  iframe.size(ifW, ifH);
  iframe.position(
    windowWidth / 2 - ifW / 2,
    windowHeight / 2 - ifH / 2
  ); 
}

// --------------------------------------------------------
// 滑鼠點擊事件
// --------------------------------------------------------

function mousePressed() {
  let mX = (mouseX - width / 2) / scaleVal;
  let mY = (mouseY - height / 2) / scaleVal;

  ripples.push(new Ripple(mX, mY));

  // 歡迎畫面：點擊初始化
  if (appState === "WELCOME") {
    if (mY > 200 && mY < 300) { 
      appState = "MAIN"; 
      currentStatus = "系統上線 // 音訊協議已啟動"; 

      if (bgm && bgm.isLoaded()) {
        bgm.loop(); 
      }
    }

    return;
  }

  // AI 模式：優先判斷叉叉
  if (isChatOpen) {
    let w = min(860, width * 0.72);
    let h = min(500, height * 0.72);

    let boxX = width / 2 - w / 2;
    let boxY = height / 2 - h / 2;

    let closeX = boxX + w - 40;
    let closeY = boxY + 40;

    if (dist(mouseX, mouseY, closeX, closeY) < 30) { 
      closeAIChat();
      return; 
    }
  }

  // 點擊右下角 AI 助理
  let aiX_v = (aiX - width / 2) / scaleVal;
  let aiY_v = (aiY - height / 2) / scaleVal;

  if (dist(mX, mY, aiX_v, aiY_v) < aiSize / 2) {
    if (explosionSound && explosionSound.isLoaded()) {
      explosionSound.play(); 
    }

    openAIChat();

    return; 
  }

  // AI 開啟時，不允許點擊作業節點
  if (isChatOpen) {
    return; 
  }

  // 點擊作業節點
  for (let s of signals) {
    if (s.isHover) { 
      currentStatus = `正在載入資料：${s.title}`; 

      lastHomeworkUrl = s.url;

      iframe.attribute('src', lastHomeworkUrl); 
      iframe.style('display', 'block'); 
      updateIframe(); 

      if (bgm && bgm.isPlaying()) {
        bgm.pause(); 
      }

      return; 
    }
  }

  // 點擊 iframe 外圍，關閉作業視窗
  if (isIframeVisible() && (abs(mX) > 360 || abs(mY) > 260)) { 
    iframe.style('display', 'none'); 
    iframe.attribute('src', ''); 

    currentStatus = "系統就緒 // 待命模式"; 

    if (bgm && !bgm.isPlaying()) {
      bgm.loop(); 
    }
  }
}

class BgParticle {
  constructor() {
    this.x = random(-BASE_W / 2, BASE_W / 2);
    this.y = random(-BASE_H / 2, BASE_H / 2);
    this.s = random(1, 4);
    this.speed = random(0.2, 0.8);
  }

  update() {
    this.y -= this.speed;

    if (this.y < -BASE_H / 2) {
      this.y = BASE_H / 2;
    }
  }

  display() {
    fill(0, 255, 255, 150);
    noStroke();
    ellipse(this.x, this.y, this.s);
  }
}

function drawWelcomeText() {
  textAlign(CENTER, CENTER);

  let yOffset = random(1) > 0.9 ? random(-2, 2) : 0;

  fill(0, 255, 255, 150);
  textSize(80);
  text("歡迎光臨", 0, -250 + yOffset);

  fill(255);
  text("歡迎光臨", 2, -248 + yOffset);

  fill(255);
  textSize(32);
  text("414000529 // 王0興", 0, -100);

  noFill();
  stroke(frameCount % 60 < 30 ? 255 : 0, 255, 255);
  rectMode(CENTER);
  rect(0, 250, 300, 60, 10);

  fill(0, 255, 255);
  noStroke();
  textSize(24);
  text("> 點擊初始化作業區 <", 0, 250);
}

function drawScanLines() {
  stroke(0, 255, 255, 15);

  for (let i = 0; i < height; i += 5) {
    let y = (i + frameCount * 0.5) % height;
    line(0, y, width, y);
  }
}

function drawSpaceGrid() {
  stroke(0, 255, 255, 8);

  for (let i = -BASE_W / 2; i <= BASE_W / 2; i += 100) {
    line(i, -BASE_H / 2, i, BASE_H / 2);
    line(-BASE_W / 2, i, BASE_W / 2, i);
  }
}

function drawSystemLog() {
  fill(0, 255, 255, 180);
  textAlign(LEFT);
  textSize(14);
  text(`> [系統終端]: ${currentStatus}`, -BASE_W / 2 + 50, BASE_H / 2 - 40);
}

function drawCloseHint() {
  fill(255, 50, 50, 200);
  textAlign(CENTER);
  textSize(16);
  text("<!> 點擊邊緣地帶以關閉連線 <!>", 0, 280);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  calculateScale();
}