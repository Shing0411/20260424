/**
 * 雷達尋色：地雷偵測遊戲
 * 設計者：Gemini AI
 */

let cols, rows;
let gridSize = 40;
let minePos;
let difficulty = "中等"; // 難度標籤
let gameState = "START"; // START, PLAY, WIN, LOSE
let timer = 30;
let lastTime;
let score = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(HSL, 360, 100, 100, 1);
  textFont('sans-serif');
  initGame();
}

function initGame() {
  // 根據難度設定
  if (difficulty === "簡單") {
    gridSize = 70;
    timer = 40;
  } else if (difficulty === "中等") {
    gridSize = 45;
    timer = 30;
  } else {
    gridSize = 30;
    timer = 20;
  }

  cols = floor(width / gridSize);
  rows = floor(height / gridSize);
  
  // 隱藏的地雷位置
  minePos = createVector(floor(random(cols)), floor(random(rows)));
  lastTime = millis();
}

function draw() {
  background(220, 25, 10); // 深色科技感背景

  if (gameState === "START") {
    drawMenu();
  } else if (gameState === "PLAY") {
    drawGrid();
    updateTimer();
    drawUI();
  } else if (gameState === "WIN") {
    drawEndScreen("任務完成", "目標已鎖定，解除威脅", color(140, 80, 50));
  } else if (gameState === "LOSE") {
    drawEndScreen("偵測失敗", "訊號丟失，地雷已引爆", color(0, 80, 50));
  }
}

function drawGrid() {
  noStroke();
  let mX = floor(mouseX / gridSize);
  let mY = floor(mouseY / gridSize);

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      let x = i * gridSize;
      let y = j * gridSize;

      // 繪製基礎格線
      stroke(220, 30, 20, 0.2);
      noFill();
      rect(x, y, gridSize, gridSize);

      // 當滑鼠移動到格子時觸發雷達邏輯
      if (i === mX && j === mY) {
        // 計算與地雷的距離 (歐幾里得距離)
        let d = dist(i, j, minePos.x, minePos.y);
        let maxD = dist(0, 0, cols, rows) * 0.5; // 感應半徑限制
        
        // 強度：越近越接近 1
        let intensity = map(d, 0, maxD, 1, 0, true);
        
        // 顏色：0度(紅) ~ 200度(藍)
        let hue = map(intensity, 0, 1, 200, 0);
        let sz = map(intensity, 0, 1, gridSize * 0.1, gridSize * 0.9);
        let alpha = map(intensity, 0, 1, 0.3, 1);

        // 核心圓圈
        fill(hue, 90, 60, alpha);
        noStroke();
        ellipse(x + gridSize/2, y + gridSize/2, sz);

        // 外圍發光環
        for(let r = 1; r < 3; r++) {
          stroke(hue, 90, 60, alpha * 0.3);
          noFill();
          ellipse(x + gridSize/2, y + gridSize/2, sz + r * 10 * sin(frameCount * 0.1));
        }
      }
    }
  }
}

function updateTimer() {
  if (millis() - lastTime >= 1000) {
    timer--;
    lastTime = millis();
  }
  if (timer <= 0) gameState = "LOSE";
}

function drawUI() {
  // 左上角資訊
  fill(0, 0, 100);
  noStroke();
  textAlign(LEFT, TOP);
  textSize(16);
  text(`難度: ${difficulty}`, 25, 25);
  
  textSize(28);
  fill(timer < 10 ? color(0, 80, 60) : color(0, 0, 100));
  text(`剩餘時間: ${timer}s`, 25, 50);

  // 右上角提示
  textAlign(RIGHT, TOP);
  fill(200, 50, 80);
  textSize(14);
  text("雷達感應系統已啟動...", width - 25, 25);
  text("提示：顏色越紅，目標越近", width - 25, 45);
}

function drawMenu() {
  fill(0, 0, 100);
  textAlign(CENTER, CENTER);
  
  textSize(60);
  textStyle(BOLD);
  text("雷 達 尋 色", width / 2, height / 2 - 120);
  
  textStyle(NORMAL);
  textSize(18);
  fill(0, 0, 70);
  text("找出隱藏在格子下的能量源", width / 2, height / 2 - 60);

  // 繪製按鈕
  drawButton(width / 2, height / 2 + 20, "簡單", "Easy");
  drawButton(width / 2, height / 2 + 90, "中等", "Medium");
  drawButton(width / 2, height / 2 + 160, "困難", "Hard");
}

function drawButton(x, y, label, diffKey) {
  let hover = mouseX > x - 75 && mouseX < x + 75 && mouseY > y - 25 && mouseY < y + 25;
  
  // 按鈕外框
  stroke(hover ? 0 : 200, 80, 60);
  strokeWeight(2);
  fill(hover ? color(200, 80, 20, 0.8) : color(0, 0, 0, 0));
  rect(x - 75, y - 25, 150, 50, 5);
  
  // 文字
  noStroke();
  fill(255);
  textSize(20);
  text(label, x, y);
}

function drawEndScreen(title, sub, clr) {
  fill(0, 0, 0, 0.05); // 稍微淡化的背景
  rect(0, 0, width, height);
  
  textAlign(CENTER, CENTER);
  fill(clr);
  textSize(70);
  textStyle(BOLD);
  text(title, width / 2, height / 2 - 40);
  
  fill(0, 0, 90);
  textSize(24);
  textStyle(NORMAL);
  text(sub, width / 2, height / 2 + 30);
  
  textSize(16);
  fill(0, 0, 60);
  text("點擊畫面重新開始", width / 2, height / 2 + 100);
}

function mousePressed() {
  if (gameState === "START") {
    if (mouseX > width/2-75 && mouseX < width/2+75) {
      if (mouseY > height/2+20-25 && mouseY < height/2+20+25) { difficulty = "簡單"; gameState = "PLAY"; initGame(); }
      if (mouseY > height/2+90-25 && mouseY < height/2+90+25) { difficulty = "中等"; gameState = "PLAY"; initGame(); }
      if (mouseY > height/2+160-25 && mouseY < height/2+160+25) { difficulty = "困難"; gameState = "PLAY"; initGame(); }
    }
  } else if (gameState === "PLAY") {
    let mX = floor(mouseX / gridSize);
    let mY = floor(mouseY / gridSize);
    
    // 檢查是否點中地雷
    if (mX === minePos.x && mY === minePos.y) {
      gameState = "WIN";
    }
  } else {
    gameState = "START";
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  initGame(); // 縮放時重新計算網格
}