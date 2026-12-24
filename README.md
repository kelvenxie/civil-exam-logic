# civil-exam-logic

土木技師六科的加減邏輯：互動式圖解。

**網址：https://kelvenxie.github.io/civil-exam-logic/**

每科的核心公式都拆成兩個動作：「減」看變化（Δ、d，橘色）和「加」看累積（Σ、∫，藍色），用滑桿拖動就能看到數字怎麼變。

> 頁面上的公式已經簡化成教學用的形式，例題數值都是示範值。正式準備考試請對照教科書與現行規範。

## 結構樹

```
civil-exam-logic/
├── index.html            # 首頁：切片機 + 符號字典 + 6 科導覽 + 結尾三句話
├── subjects/             # 每科一頁
│   ├── 01-structure-analysis.html
│   ├── 02-structure-design.html
│   ├── 03-geotechnical.html
│   ├── 04-surveying.html
│   ├── 05-construction-methods.html
│   └── 06-construction-management.html
├── assets/
│   ├── css/base.css      # 全站樣式與顏色變數
│   └── js/
│       ├── chart-utils.js      # 共用函式（ChartUtils）
│       └── demos/              # 每個示範一個檔，檔名對應科目頁
│           ├── 00-slicer.js    # 首頁切片機
│           ├── 01-structure-analysis.js
│           ├── 02-structure-design.js
│           ├── 03-geotechnical.js
│           ├── 04-surveying.js
│           ├── 05-construction-methods.js
│           └── 06-construction-management.js
├── data/
│   └── exam-questions.json     # 考古題資料，目前是空陣列，頁面還沒有讀取它
└── README.md
```

純 HTML／CSS／JS，沒有框架，也不用建置。推送到 `main` 後，GitHub Pages 會自動更新。

## 本機預覽

最快的方式是直接雙擊 `index.html`。想跟線上環境一致，就在專案資料夾執行：

```bash
python3 -m http.server 8000
```

再用瀏覽器開啟 http://localhost:8000/ 。

## 如何新增一科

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
