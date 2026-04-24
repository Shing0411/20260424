let input, sizeSlider, animBtn, siteSelect, animSelect;
let iframe;
let angle = 0;
let isAnimating = false;
let animationType = '平面旋轉';

// 科技感配色：螢光青、電光藍、極光紫、純白
let techColors = [
  '#00f2ff', // Cyber Cyan
  '#0072ff', // Electric Blue
  '#7000ff', // Aurora Purple
  '#ffffff', // White
  '#00d4ff'  // Bright Sky
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // 1. 輸入框 (加長寬度以符合長字串)
  input = createInput('❤我愛【淡江大學】❤');
  input.position(20, 20);
  input.style('width', '300px');
  input.style('background', '#1a1a1a');
  input.style('color', '#00f2ff');
  input.style('border', '1px solid #00f2ff');

  // 2. 文字大小拉桿
  sizeSlider = createSlider(10, 100, 40);
  sizeSlider.position(20, 50);
  sizeSlider.style('width', '200px');

  // 3. 動畫控制
  animBtn = createButton('切換動力系統');
  animBtn.position(20, 80);
  animBtn.mousePressed(() => isAnimating = !isAnimating);

  // 4. 網站選擇
  siteSelect = createSelect();
  siteSelect.position(20, 110);
  siteSelect.option('淡江大學', 'https://www.tku.edu.tw/');
  siteSelect.option('教育科技系', 'https://www.et.tku.edu.tw/');
  siteSelect.option('教育與未來設計學系', 'https://www.edfd.tku.edu.tw/');
  siteSelect.changed(updateSite);

  // 5. 科技感動畫選擇
  animSelect = createSelect();
  animSelect.position(20, 140);
  animSelect.option('掃描線旋轉');
  animSelect.option('矩陣空間翻滾');
  animSelect.option('資料串流翻轉');
  animSelect.option('量子跳動');
  animSelect.changed(() => animationType = animSelect.value());

  // 6. 建立 iframe
  iframe = createElement('iframe');
  iframe.attribute('src', 'https://www.tku.edu.tw/');
  repositionIframe();
  
  textAlign(CENTER, CENTER);
  textFont('monospace'); // 使用等寬字體更有科技感
}

function draw() {
  background(10, 15, 25); // 極深藍色背景（科技感基調）
  
  let txt = input.value();
  let txtSize = sizeSlider.value();
  textSize(txtSize);
  textStyle(BOLD);

  // 【核心修正】：動態計算文字寬度，確保不重疊
  let tw = textWidth(txt); 
  let spacingX = tw + 40;  // 文字寬度再加上額外的間距
  let spacingY = txtSize * 2.5;

  if (isAnimating) angle += 0.03;

  // 繪製背景網格
  for (let x = 0; x < width + spacingX; x += spacingX) {
    for (let y = 0; y < height + spacingY; y += spacingY) {
      push();
      // 讓奇數行錯開，形成交錯感
      let offsetX = (floor(y / spacingY) % 2 === 0) ? 0 : spacingX / 2;
      translate(x + offsetX, y);
      
      let colIdx = (floor(x/spacingX) + floor(y/spacingY)) % techColors.length;
      let c = color(techColors[colIdx]);
      
      // 增加一點發光感
      fill(red(c), green(c), blue(c), 180); 

      if (isAnimating) {
        if (animationType === '掃描線旋轉') {
          rotate(angle);
        } else if (animationType === '矩陣空間翻滾') {
          scale(1, sin(angle + (x+y)*0.01)); 
        } else if (animationType === '資料串流翻轉') {
          scale(cos(angle + x*0.01), 1);
        } else if (animationType === '量子跳動') {
          let jump = noise(x, y, frameCount * 0.05) * 20;
          translate(0, jump);
        }
      }

      text(txt, 0, 0);
      pop();
    }
  }

  // 介面標籤提示
  resetMatrix();
  fill(0, 242, 255);
  noStroke();
  textSize(12);
  text("System Status: Online", 270, 95);
}

function updateSite() {
  let url = siteSelect.value();
  let name = siteSelect.elt.options[siteSelect.elt.selectedIndex].text;
  
  iframe.attribute('src', url);
  // 確保帶入的是名稱
  input.value(`❤我愛【${name}】❤`);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  repositionIframe();
}

function repositionIframe() {
  let w = windowWidth * 0.7;
  let h = windowHeight * 0.6;
  iframe.size(w, h);
  iframe.position((windowWidth - w) / 2, (windowHeight - h) / 2 + 50);
  iframe.style('border', '2px solid #00f2ff');
  iframe.style('box-shadow', '0px 0px 30px rgba(0, 242, 255, 0.3)');
  iframe.style('border-radius', '10px');
}