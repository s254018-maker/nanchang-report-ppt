# 江西國防歷史及城市發展內地考察 · 網頁版 PPT

樂善堂梁銶琚書院（LSTLKKC）中五 5B 班 劉裕熙（15 號）內地考察匯報。

- 12 頁 16:9 網頁簡報（1440×810），Vite + Tailwind CSS
- 四大板塊：紅色革命 · 傳統文化 · 現代城市與科技 · 教書育人與國際視野
- 鍵盤 ← → / 空格翻頁，支援手機左右滑動；`?page=N` 可直接跳頁

## 本地運行

```bash
cd frontend
pnpm install
pnpm dev          # http://localhost:5173/?page=1
```

## 打包成靜態網站

```bash
cd frontend
pnpm exec vite build --base=./ --outDir ../dist --emptyOutDir
```

產物在 `dist/`，可直接拖到任何靜態伺服器或 USB 離線打開。

## 部署到 GitHub Pages

1. 把整個專案推到 GitHub（預設分支 `main`）。
2. 倉庫 Settings → Pages → Build and deployment → Source 選 **GitHub Actions**。
3. 推送後 `.github/workflows/deploy.yml` 會自動建置並部署，網址形如
   `https://<用戶名>.github.io/<倉庫名>/`。

> 建置時使用 `--base=./`，因此專案頁（子路徑）與根網域都能正常載入資源。

## 目錄結構

```
frontend/
├── index.html            # 簡報容器與主題變數
├── src/
│   ├── main.js           # 入口
│   ├── js/ppt-controller.js
│   ├── slides/slide-1.js ~ slide-12.js   # 12 頁內容
│   └── styles/main.css   # 全域樣式（含楷體字族）
└── public/assets/images/ # 考察照片（29 張）
```

## 修改內容

頁面文字直接改 `frontend/src/slides/slide-N.js` 內的 HTML 字串即可；換照片把新圖放進
`frontend/public/assets/images/`，再改對應 `src` 路徑。
