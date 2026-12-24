# civil-exam-logic

土木技師六科的加減邏輯：互動式圖解。

**網址：https://kelvenxie.github.io/civil-exam-logic/**

每科的核心公式都拆成兩個動作：「減」看變化（Δ、d，橘色）和「加」看累積（Σ、∫，藍色），用滑桿拖動就能看到數字怎麼變。

> 頁面上的公式已經簡化成教學用的形式，例題數值都是示範值。正式準備考試請對照教科書與現行規範。

## 學習功能

首頁「今天要做的」會依進度帶到下一步。每課分三段：

1. **看懂**：講解（每個小標題都有插圖）、互動圖、想一想。
2. **跟著做**：一題拆成 5 步，錯了會給提示。
3. **自己算**：數字隨機，三種題型輪流出，連續答對 3 題才開下一課。

答錯的題目第 3 天重做原題，第 14 天換數字再做，兩次都對才移除。進度存在瀏覽器的 localStorage，換裝置用學習地圖的「匯出／匯入」。

目前有 36 課：

- **力學的地基**：單位與三角函數、斜率與微分、面積與積分、力矩與自由體圖、支承反力、剪力圖與彎矩圖
- **材料力學**：軸力與扭轉、斷面性質、彎曲應力、梁的剪應力、莫耳圓、梁的撓度、柱的挫屈
- **結構學**：桁架桿力、虛功法求變位、力法解靜不定梁、傾角變位法、彎矩分配法、影響線（梁、桁架）、剛架
- **土壤力學**：土的三相、有效應力與浮力、滲流、壓密沉陷量、壓密時間、剪力強度、側向土壓力與擋土牆、淺基礎承載力
- **鋼筋混凝土**：梁的彎矩強度、雙筋梁、T 形梁、剪力與箍筋、柱、伸展與搭接長度、裂縫與撓度

規範係數的依據：建築物混凝土結構設計規範（112 年版）、建築物基礎構造設計規範，兩者都從 113 年 1 月 1 日起生效。規範改版時要重新核對第 28～36 課。

## 結構樹

```
civil-exam-logic/
├── index.html            # 首頁：今天要做的 + 切片機 + 符號字典 + 6 科導覽
├── learn/                # 學習功能
│   ├── index.html        # 學習地圖、進度備份
│   ├── lesson.html       # 所有課程共用，用 ?id=課程代號 切換
│   └── review.html       # 錯題複習
├── subjects/             # 六科觀念圖解，每科一頁（01～06）
├── assets/
│   ├── css/
│   │   ├── base.css      # 全站樣式與顏色變數
│   │   └── learn.css     # 學習功能樣式
│   └── js/
│       ├── boot.js             # 學習功能的載入清單（新增課程改這裡）
│       ├── core/
│       │   ├── random.js       # 可重現的亂數
│       │   ├── grader.js       # 解析輸入、批改、錯因提示
│       │   ├── scheduler.js    # 過關、解鎖、複習日期
│       │   ├── progress.js     # 儲存、匯出、匯入
│       │   ├── beam.js         # 梁的計算與 V、M 圖
│       │   ├── section.js      # 斷面性質計算與斷面圖
│       │   ├── truss.js        # 桁架桿力計算與桁架圖
│       │   ├── pic.js          # 講解插圖的繪圖小工具
│       │   ├── soil.js         # 土層剖面與應力分布圖
│       │   ├── rc.js           # 鋼筋混凝土斷面的計算與圖
│       │   └── ui.js           # 圖、滑桿、題目卡
│       ├── lessons/            # 每課一檔；registry.js 是登記處
│       ├── pages/              # 各頁自己的程式
│       ├── chart-utils.js      # 圖解頁共用函式（ChartUtils）
│       └── demos/              # 圖解頁的示範，檔名對應科目頁
├── data/
│   └── exam-questions.json     # 考古題資料，目前是空陣列，頁面還沒有讀取它
├── tests/                # 自動驗算
└── README.md
```

純 HTML／CSS／JS，沒有框架，也不用建置。推送到 `main` 後，GitHub Pages 會自動更新。

## 本機預覽

最快的方式是直接雙擊 `index.html`。想跟線上環境一致，就在專案資料夾執行：

```bash
python3 -m http.server 8000
```

再用瀏覽器開啟 http://localhost:8000/ 。

## 如何新增一課

1. 複製 `assets/js/lessons/` 裡最接近的一課，改檔名、`id`（跟檔名相同）、`no`、`unit`（單元名稱，學習地圖用它分段）和內容。
2. 在 `assets/js/boot.js` 的 `LESSONS` 加上檔名，順序就是學習順序。
3. 講解要圖文並行：在 `see` 寫 `[[名稱]]`，並在 `pics` 放同名的圖（`{h, cap, draw}`）。**每個 `<h3>` 小標題底下至少一張圖**，測試會檢查。
4. 每課要剛好 3 種題型。`make(r)` 只能用傳入的 `r` 產生亂數，並回傳 `data`，測試才能獨立驗算。
5. 在 `tests/lessons.test.mjs` 的 `CHECK` 加上驗算，**不要照抄教材的公式**，用數值方法重算。
6. 執行測試（需要 Node.js 20.11 以上）：

```bash
node --test tests/*.test.mjs
```

## 如何新增一科（圖解頁）

以新增第 7 科 `07-new-subject` 為例：

1. 複製 `subjects/01-structure-analysis.html` 成 `subjects/07-new-subject.html`，修改標題、講解和滑桿。偶數科的 `<section>` 用 `class="subj alt"`（淺藍底），奇數科用 `class="subj"`。
2. 新增 `assets/js/demos/07-new-subject.js`，並把新頁面最後一個 `<script>` 改成指向它。最小範例：

   ```js
   (()=>{
   const {$,fmt,colors,mount}=ChartUtils;

   // 讀取滑桿數值，重畫圖並更新讀數
   function draw(){
    const k=colors(),W=$('x-svg').clientWidth,v=+$('x-n').value;
    $('x-svg').innerHTML=`<rect x="0" y="20" width="${W*v/100}" height="30" fill="${k.add}"/>`;
    $('x-read').textContent=fmt(v,1);
   }

   // 參數：SVG 的 id、滑桿的 id 清單、重畫函式
   mount('x-svg',['x-n'],draw);
   })();
   ```

3. 在 `index.html` 的「六科導覽」加一張卡片。
4. 調整前後科的連結：第 6 科的「下一科」和第 1 科的「上一科」都改指向新頁面。
5. 用 360 px 手機寬度檢查有沒有橫向捲動，或圖內文字超出圖框。

所有路徑都用相對路徑（科目頁用 `../assets/...`），因為網站放在 `/civil-exam-logic/` 子目錄下，用 `/` 開頭會找不到檔案。

## 考古題資料格式

`data/exam-questions.json` 是一個陣列，每題一個物件：

| 欄位 | 型別 | 說明 |
|---|---|---|
| `id` | 字串 | 唯一代號，建議用「年度-科目編號-題號」 |
| `year` | 數字 | 民國年度 |
| `subject` | 字串 | 科目頁檔名（不含 `.html`），例如 `03-geotechnical` |
| `number` | 數字 | 題號 |
| `question` | 字串 | 題目原文 |
| `logic` | 字串陣列 | 用到的動作：`"add"`（加）、`"sub"`（減） |
| `note` | 字串 | 解題重點，可留空字串 |
| `source` | 字串 | 出處網址，填考選部的原始試題頁面 |

格式示意（不是真的考題）：

```json
[
  {
    "id": "年度-03-1",
    "year": 0,
    "subject": "03-geotechnical",
    "number": 1,
    "question": "（題目原文）",
    "logic": ["add", "sub"],
    "note": "",
    "source": "（出處網址）"
  }
]
```

只收錄查得到出處的題目。
