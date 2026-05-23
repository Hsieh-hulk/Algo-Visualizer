# 專案變更日誌 (Changelog)

所有本專案的重大變更與優化紀錄將記載於此。

---

## [1.2.0] - 2026-05-23

### 新增功能 (Added)
- **簡報技術棧展示投影片**
  - 修改 [presentation.html](file:///d:/Project/Vibe%20Codeing/Algo-Visualizer/presentation.html)：在第一頁封面之後，新增「Slide 2: 開發語言與工具」投影片。以 Cyberpunk 霓虹風格小卡片分類列出核心語言與框架、視覺與動畫設計、瀏覽器核心技術，作為簡報引言。
  - 重整所有後續投影片的順序編號註解與標籤（Slide 3 至 Slide 7）。
- **簡報問答集技術棧生活化解釋**
  - 修改 [presentation_qa.md](file:///d:/Project/Vibe%20Codeing/Algo-Visualizer/presentation_qa.md)：新增「類別四：技術棧淺顯易懂介紹」，提供對評審或一般觀眾解釋專案中八大技術工具（TypeScript, React, Vite, Tailwind CSS, Framer Motion, Web Workers, Web Audio API, Canvas 2D）時的直覺生活化比喻。
- **演算法生活實際應用資訊欄 (Tooltip)**
  - 修改 [VisualizerCanvas.tsx](file:///d:/Project/Vibe%20Codeing/Algo-Visualizer/src/components/VisualizerCanvas.tsx) 與 [GridCanvas.tsx](file:///d:/Project/Vibe%20Codeing/Algo-Visualizer/src/components/GridCanvas.tsx)：為所有 14 個排序、搜尋與尋路演算法追加 `app`（生活實際應用）欄位，清楚列舉每個演算法在現實生活的 App、作業系統或硬體工具中的運用案例（例如 Git、掃地機器人、Google Maps、Facebook 推薦系統等）。
  - 優化懸浮資訊提示框（Tooltip）版面：擴展寬度，新增橫向分割線，並以霓虹藍色（`text-primary`）高亮強調「生活應用」，提升畫面的層次感與教育意義。

### 優化與規範 (Optimized)
- **原始碼中文註解落實**：所有在此版本新增與修改的 HTML/TSX 程式碼皆遵循繁體中文註解規範，確保專案具備高可讀性與維護性。

### 修正 (Fixed)
- **演算法虛擬碼與高亮同步修正**
  - 修正 [pseudocode.ts](file:///c:/Users/STUST/Desktop/Algo-Visualizer/src/utils/pseudocode.ts)：
    - **Merge Sort (合併排序)**：補齊 C, C++, Java, Python 四種語言在 `merge` 函數中缺漏的暫存陣列分配、拷貝與剩餘元素複製邏輯。
    - **Heap Sort (堆積排序)**：修正 C, C++, Java, Python 虛擬碼。補齊先前遺漏的建構最大堆積（Build Max Heap）迴圈，並將 `heapify` 重整時的大小參數從硬編碼 `n` 修正為 `i`（例如 `heapify(arr, i, 0)`），使其符合正確的堆積排序演算法邏輯。
  - 修正 [mergeSort.ts](file:///c:/Users/STUST/Desktop/Algo-Visualizer/src/utils/algorithms/mergeSort.ts)：在右側剩餘元素拷貝前加入 `pushFrame(15)` 動畫影格，讓網頁上的程式碼高亮與動畫執行狀態精準同步。

---

## [1.1.0] - 2026-05-21

### 調整與優化 (Changed & Optimized)
- **版面高度與捲軸消除 (Viewport-Locked Layout)**
  - 修改 `src/index.css`：鎖定全域 `html`、`body` 與 `#root` 元素為高度 `100vh`、寬度 `100vw`，並加入 `overflow: hidden`，徹底阻斷瀏覽器原生滾動條，確保所有裝置高度大小一致。
  - 修改 `src/App.tsx`：將主框架重構為 `h-screen w-screen overflow-hidden`，並利用 flexbox `flex-1 min-h-0` 設定，使內容區域自適應縮放，避免網頁跑版與溢出。
  - 修改 `src/components/Header.tsx`：縮減頂部標題列上下 padding 至 `py-3 px-6`，釋放更多垂直空間給畫布與程式碼同步區。
  - 修改 `src/components/ControlPanel.tsx`：精簡控制面板內邊距（調整為 `p-4 md:p-5`）與內部元素間距，節省垂直高度。
  - 優化響應式並列斷點：將雙欄並排的 breakpoint 從 `xl` 提前至 `md`（平板與桌面端皆自動並排），且在行動端（垂直堆疊）時讓虛擬碼與畫布各佔用適當的 flex 比例高度，不再發生擠壓。

- **SEO 與網頁元數據優化 (SEO & Metadata)**
  - 修改 `index.html`：將預設 generic 標題 `<title>tmp-app</title>` 修改為正式名稱 `<title>演算法視覺化遊樂場 | Algorithm Visualizer Playground</title>`。
  - 新增適當的 `<meta name="description">` SEO 描述。
  - 將 HTML 標籤語言宣告修改為 `<html lang="zh-TW">`，以符合繁體中文語系。

---

## [1.0.0] - 2026-05-21

### 新增功能 (Added)
- **演算法同步視覺化核心**
  - 支援多種經典排序演算法（Bubble, Selection, Insertion, Quick, Merge, Heap, Shell, Radix Sort）。
  - 支援搜尋演算法（Linear, Binary Search）。
  - 支援圖論尋路演算法（BFS, DFS, Dijkstra, A*）。
  - 實作 Web Worker 背景異步運算演算法歷史影格，避免複雜度高時卡頓 UI 主執行緒。
- **互動式網格畫布 (GridCanvas)**
  - 圖論尋路模式下，支援滑鼠拖曳塗抹牆壁（0 延遲 DOM 操作優化）、拖曳修改起點與終點位置。
  - 支援行動裝置觸控事件並防止預設滾動拉扯。
- **程式碼同步與變數追蹤 (PseudoCode)**
  - 提供多種語言（C, C++, Java, Python）的虛擬碼對照，並依據目前影格狀態高亮當前執行行。
  - 即時顯示核心變數（i, j, mid 等）的當前狀態值。
- **音效合成引擎 (AudioEngine)**
  - 結合 Web Audio API 根據排序資料大小合成對應頻率的圓潤音調，並包含 dynamics compressor 避免爆音。
