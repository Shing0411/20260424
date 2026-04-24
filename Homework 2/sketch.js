// 全域變數
let dotSize = 40; // 圓球基本大小（影響數量）
let sensitivity = 0.01; // 調整滑鼠速度對色彩影響的整體靈敏度

// 為 X 和 Y 軸設定獨立的累積色相偏移量，避免 cancellation  cancellation 問題
let accumulatedHueShiftX = 0; 
let accumulatedHueShiftY = 0; 

function setup() {
  // 建立填滿視窗的畫布
  createCanvas(windowWidth, windowHeight);
  // 使用 HSB 色彩模式：色相(360), 飽和度(100), 亮度(100)
  colorMode(HSB, 360, 100, 100);
  noStroke(); // 不顯示外框線
}

function draw() {
  // 設置純黑背景
  background(0); 

  // --- 1. 滑鼠響應邏輯 ---

  // 計算滑鼠瞬間速度
  let currentSpeed = dist(pmouseX, pmouseY, mouseX, mouseY); 
  // 計算滑鼠在 X 和 Y 軸上的單獨位移方向
  let dx = mouseX - pmouseX; 
  let dy = mouseY - pmouseY; 

  // 獨立累加 X 軸的色相偏移：
  // X 軸移動 (dx) 會改變水平方向的色彩
  accumulatedHueShiftX = (accumulatedHueShiftX + (dx * currentSpeed * sensitivity));
  // 獨立累加 Y 軸的色相偏移：
  // Y 軸移動 (dy) 會改變垂直方向的色彩
  accumulatedHueShiftY = (accumulatedHueShiftY + (dy * currentSpeed * sensitivity));
  
  // 確保兩個偏移量維持在 [0, 360) 之間，並處理負數情況
  accumulatedHueShiftX = (accumulatedHueShiftX + 36000) % 360; 
  accumulatedHueShiftY = (accumulatedHueShiftY + 36000) % 360; 

  // --- 2. 動態網格計算 ---
  
  // 根據目前的視窗寬高，動態計算所需的欄數和列數，並加入些許誤差以填滿邊緣
  let cols = ceil(width / dotSize);
  let rows = ceil(height / (dotSize * 1.2)); 
  // 計算圓球精確的間距
  let spacingX = width / cols;
  let spacingY = height / rows;

  // --- 3. 繪製圓球並應用受滑鼠影響的色彩 ---
  
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      // 計算圓球中心座標
      let x = i * spacingX + spacingX / 2;
      let y = j * spacingY + spacingY / 2;

      /* 核心色彩邏輯：
         1. (i * 25 + accumulatedHueShiftX)
            - 根據欄位索引 (i) 設置基底水平漸層，並加上 X 軸偏移，讓左右移動能改變它。
         2. (j * 15 + accumulatedHueShiftY)
            - 根據列位索引 (j) 設置基底垂直漸層，並加上 Y 軸偏移，讓上下移動能改變它。
         3. 將兩者相加，並使用 % 360 確保數值正確。
      */
      let baseHorizPattern = i * 25;
      let baseVertPattern = j * 15;
      
      let hu = (baseHorizPattern + accumulatedHueShiftX + baseVertPattern + accumulatedHueShiftY) % 360;

      // 使用極高飽和度與亮度，模擬電競霓虹感
      fill(hu, 90, 100); 
      
      // 繪製垂直長橢圓，大小與比例參考範例圖
      ellipse(x, y, spacingX * 0.85, spacingY * 0.9);
    }
  }
}

// --- 4. 視窗適應 ---
function windowResized() {
  // 當滑鼠停止移動時，draw() 仍然會執行，但 dx、dy 和 currentSpeed 會變為 0，
  // 因此 accumulatedHueShiftX/Y 不會更新，顏色就會「平時不會動」。
  resizeCanvas(windowWidth, windowHeight);
}