window.slideDataMap.set(1, `
<div class="w-[1440px] h-[810px] relative overflow-hidden font-body cover-stage" style="background:#0f1724;">

  <!-- 0. 天空背景 -->
  <div class="absolute inset-0 cover-sky cover-layer cover-layer--sky"></div>

  <!-- 1. 半透明荷花背景 -->
  <div class="absolute inset-0 cover-layer cover-layer--lotus cover-lotus flex items-center justify-center pointer-events-none">
    <svg viewBox="0 0 1440 810" class="w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="lotusGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8d7da" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#e5989b" stop-opacity="0.25"/>
        </linearGradient>
      </defs>
      <!-- 左下大荷花 -->
      <g transform="translate(120, 620) scale(1.6)" opacity="0.8">
        <path d="M0,0 C-18,-22 -32,-8 -28,12 C-24,28 -6,30 0,0 Z" fill="url(#lotusGrad)"/>
        <path d="M0,0 C18,-22 32,-8 28,12 C24,28 6,30 0,0 Z" fill="url(#lotusGrad)"/>
        <path d="M0,0 C-10,24 -26,20 -30,4 C-34,-12 -14,-18 0,0 Z" fill="url(#lotusGrad)"/>
        <path d="M0,0 C10,24 26,20 30,4 C34,-12 14,-18 0,0 Z" fill="url(#lotusGrad)"/>
        <circle cx="0" cy="0" r="5" fill="#f4d03f" opacity="0.7"/>
      </g>
      <!-- 右上荷花 -->
      <g transform="translate(1240, 140) scale(1.2) rotate(25)" opacity="0.65">
        <path d="M0,0 C-18,-22 -32,-8 -28,12 C-24,28 -6,30 0,0 Z" fill="url(#lotusGrad)"/>
        <path d="M0,0 C18,-22 32,-8 28,12 C24,28 6,30 0,0 Z" fill="url(#lotusGrad)"/>
        <path d="M0,0 C-10,24 -26,20 -30,4 C-34,-12 -14,-18 0,0 Z" fill="url(#lotusGrad)"/>
        <path d="M0,0 C10,24 26,20 30,4 C34,-12 14,-18 0,0 Z" fill="url(#lotusGrad)"/>
        <circle cx="0" cy="0" r="5" fill="#f4d03f" opacity="0.6"/>
      </g>
      <!-- 右侧中荷花 -->
      <g transform="translate(1320, 480) scale(0.9) rotate(-15)" opacity="0.55">
        <path d="M0,0 C-16,-20 -28,-6 -24,10 C-20,24 -4,26 0,0 Z" fill="url(#lotusGrad)"/>
        <path d="M0,0 C16,-20 28,-6 24,10 C20,24 4,26 0,0 Z" fill="url(#lotusGrad)"/>
        <path d="M0,0 C-8,20 -22,16 -26,2 C-30,-10 -12,-16 0,0 Z" fill="url(#lotusGrad)"/>
        <path d="M0,0 C8,20 22,16 26,2 C30,-10 12,-16 0,0 Z" fill="url(#lotusGrad)"/>
        <circle cx="0" cy="0" r="4" fill="#f4d03f" opacity="0.55"/>
      </g>
      <!-- 荷叶点缀 -->
      <ellipse cx="200" cy="720" rx="90" ry="28" fill="#2d5a4a" opacity="0.22"/>
      <ellipse cx="1180" cy="210" rx="70" ry="22" fill="#2d5a4a" opacity="0.18"/>
    </svg>
  </div>

  <!-- 科技星點 -->
  <div class="absolute inset-0 cover-stars cover-layer cover-layer--sky"></div>

  <!-- 2. 滕王閣前景 -->
  <div class="absolute bottom-[18%] left-[12%] w-[420px] h-[460px] cover-layer cover-layer--pavilion cover-pavilion">
    <svg viewBox="0 0 420 460" class="w-full h-full" preserveAspectRatio="xMidYMax meet">
      <defs>
        <linearGradient id="pavilionGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#d4a35b"/>
          <stop offset="55%" stop-color="#8c3a2a"/>
          <stop offset="100%" stop-color="#4a1a14"/>
        </linearGradient>
        <linearGradient id="roofGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#2d6a4f"/>
          <stop offset="50%" stop-color="#1b4332"/>
          <stop offset="100%" stop-color="#0d2818"/>
        </linearGradient>
      </defs>
      <!-- 台基 -->
      <rect x="50" y="400" width="320" height="55" rx="3" fill="#6b3c10"/>
      <rect x="60" y="390" width="300" height="18" rx="2" fill="#8a4e18"/>
      <!-- 一層 -->
      <rect x="90" y="300" width="240" height="95" fill="url(#pavilionGrad)"/>
      <rect x="105" y="315" width="30" height="65" rx="1" fill="#2a1810"/>
      <rect x="155" y="315" width="30" height="65" rx="1" fill="#2a1810"/>
      <rect x="235" y="315" width="30" height="65" rx="1" fill="#2a1810"/>
      <rect x="285" y="315" width="30" height="65" rx="1" fill="#2a1810"/>
      <rect x="195" y="315" width="30" height="75" rx="1" fill="#1a0f0a"/>
      <!-- 一層屋檐 -->
      <path d="M40,300 Q210,260 380,300 L360,285 Q210,250 60,285 Z" fill="url(#roofGrad)"/>
      <!-- 二層 -->
      <rect x="110" y="210" width="200" height="80" fill="url(#pavilionGrad)"/>
      <rect x="125" y="222" width="26" height="55" rx="1" fill="#2a1810"/>
      <rect x="170" y="222" width="26" height="55" rx="1" fill="#2a1810"/>
      <rect x="224" y="222" width="26" height="55" rx="1" fill="#2a1810"/>
      <rect x="269" y="222" width="26" height="55" rx="1" fill="#2a1810"/>
      <!-- 二層屋檐 -->
      <path d="M70,210 Q210,175 350,210 L332,197 Q210,165 88,197 Z" fill="url(#roofGrad)"/>
      <!-- 三層 -->
      <rect x="135" y="130" width="150" height="75" fill="url(#pavilionGrad)"/>
      <rect x="155" y="142" width="22" height="50" rx="1" fill="#2a1810"/>
      <rect x="195" y="142" width="30" height="55" rx="1" fill="#1a0f0a"/>
      <rect x="243" y="142" width="22" height="50" rx="1" fill="#2a1810"/>
      <!-- 三層屋檐 -->
      <path d="M95,130 Q210,100 325,130 L310,118 Q210,92 110,118 Z" fill="url(#roofGrad)"/>
      <!-- 寶頂 -->
      <rect x="200" y="95" width="20" height="40" fill="#6b3c10"/>
      <circle cx="210" cy="90" r="12" fill="#c9a227"/>
      <!-- 匾額 -->
      <rect x="175" y="235" width="70" height="22" rx="2" fill="#2a1810"/>
      <text x="210" y="251" text-anchor="middle" fill="#c9a227" font-size="13" font-family="KaiTi, serif">滕王閣</text>
    </svg>
  </div>

  <!-- 3. 周圍樹木與建築 -->
  <div class="absolute bottom-[16%] left-0 right-0 h-[220px] cover-layer cover-layer--near cover-near pointer-events-none">
    <svg viewBox="0 0 1440 220" class="w-full h-full" preserveAspectRatio="none">
      <!-- 左側樹 -->
      <g fill="#1b2e25">
        <circle cx="60" cy="165" r="45"/>
        <circle cx="95" cy="145" r="38"/>
        <circle cx="40" cy="135" r="32"/>
        <rect x="58" y="165" width="10" height="50" rx="2"/>
      </g>
      <g fill="#162b23">
        <circle cx="1380" cy="170" r="42"/>
        <circle cx="1345" cy="150" r="35"/>
        <circle cx="1405" cy="140" r="30"/>
        <rect x="1378" y="170" width="9" height="45" rx="2"/>
      </g>
      <!-- 遠處小樓 -->
      <rect x="430" y="120" width="28" height="85" fill="#2a1a14" opacity="0.85"/>
      <path d="M425,120 L460,120 L444,100 Z" fill="#3d2620" opacity="0.85"/>
      <rect x="470" y="140" width="34" height="65" fill="#251510" opacity="0.8"/>
      <path d="M462,140 L512,140 L487,122 Z" fill="#38241d" opacity="0.8"/>
      <!-- 右側閣樓 -->
      <rect x="980" y="130" width="36" height="75" fill="#2a1a14" opacity="0.82"/>
      <path d="M972,130 L1024,130 L998,112 Z" fill="#3d2620" opacity="0.82"/>
      <rect x="1024" y="150" width="26" height="55" fill="#1f120e" opacity="0.75"/>
    </svg>
  </div>

  <!-- 4. 江面 -->
  <div class="absolute bottom-0 left-0 right-0 h-[22%] cover-river cover-layer cover-layer--river">
    <div class="cover-scanline"></div>
    <!-- 水波紋 -->
    <svg viewBox="0 0 1440 180" class="absolute bottom-0 w-full h-full" preserveAspectRatio="none">
      <path d="M0,40 Q180,25 360,40 T720,40 T1080,40 T1440,40 V180 H0 Z" fill="rgba(120,200,255,0.06)"/>
      <path d="M0,70 Q240,55 480,70 T960,70 T1440,70 V180 H0 Z" fill="rgba(120,200,255,0.04)"/>
      <path d="M0,100 Q200,88 400,100 T800,100 T1200,100 T1440,100 V180 H0 Z" fill="rgba(120,200,255,0.03)"/>
    </svg>
  </div>

  <!-- 5. 後方天際線 -->
  <div class="absolute bottom-[22%] left-0 right-0 h-[260px] cover-layer cover-layer--skyline cover-skyline pointer-events-none">
    <svg viewBox="0 0 1440 260" class="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="skylineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1e2a3a"/>
          <stop offset="100%" stop-color="#0d141e"/>
        </linearGradient>
      </defs>
      <!-- 遠山 -->
      <path d="M0,260 L0,190 Q120,150 240,185 Q360,130 480,175 Q600,140 720,180 Q840,145 960,178 Q1080,135 1200,180 Q1320,150 1440,190 L1440,260 Z" fill="#151d28" opacity="0.9"/>
      <!-- 雙子塔 -->
      <rect x="540" y="55" width="42" height="205" fill="url(#skylineGrad)"/>
      <rect x="600" y="55" width="42" height="205" fill="url(#skylineGrad)"/>
      <rect x="548" y="48" width="26" height="8" fill="#c9a227" opacity="0.7"/>
      <rect x="608" y="48" width="26" height="8" fill="#c9a227" opacity="0.7"/>
      <!-- 其他高樓 -->
      <rect x="460" y="110" width="50" height="150" fill="#1a2330"/>
      <rect x="690" y="95" width="55" height="165" fill="#1a2330"/>
      <rect x="780" y="120" width="45" height="140" fill="#16202b"/>
      <rect x="850" y="100" width="38" height="160" fill="#1a2330"/>
      <rect x="920" y="130" width="52" height="130" fill="#16202b"/>
      <rect x="1010" y="85" width="48" height="175" fill="#1a2330"/>
      <rect x="1080" y="115" width="40" height="145" fill="#16202b"/>
      <!-- 窗戶光點 -->
      <g fill="#f0e6b8" opacity="0.35">
        <rect x="550" y="70" width="3" height="4"/><rect x="570" y="90" width="3" height="4"/>
        <rect x="610" y="70" width="3" height="4"/><rect x="630" y="110" width="3" height="4"/>
        <rect x="700" y="110" width="3" height="4"/><rect x="865" y="115" width="3" height="4"/>
        <rect x="1025" y="100" width="3" height="4"/><rect x="1090" y="130" width="3" height="4"/>
      </g>
    </svg>
  </div>

  <!-- 6. 天際線上方天空光效 -->
  <div class="absolute inset-0 cover-layer cover-layer--upsky pointer-events-none">
    <div class="cover-upsky-ray"></div>
    <div class="cover-upsky-ray"></div>
    <div class="absolute top-0 left-0 right-0 h-[55%] bg-gradient-to-b from-[#c9a227]/10 via-transparent to-transparent"></div>
  </div>

  <!-- 7. 主題文字 -->
  <div class="absolute top-[14%] left-0 right-0 text-center cover-layer cover-layer--subject">
    <p class="text-[#e8d9b5]/70 text-sm tracking-[0.35em] text-indent-[0.35em] mb-3">2024 江西考察報告</p>
    <h2 class="cover-subject-text text-white text-[36px] leading-tight">
      江西國防歷史及城市發展內地考察
    </h2>
  </div>

  <!-- 8. 江西南昌大字（書法圖） -->
  <div class="absolute top-[32%] left-0 right-0 text-center cover-layer cover-layer--title px-10">
    <img src="assets/images/jiangxi-nanchang-title.png" alt="江西南昌" class="cover-title-img inline-block max-h-[200px] w-auto object-contain drop-shadow-[0_12px_40px_rgba(0,0,0,0.55)]" />
  </div>

  <!-- 9. 四小字、出處與底部信息 -->
  <div class="absolute top-[56%] left-0 right-0 text-center cover-layer cover-layer--meta">
    <div class="flex items-center justify-center gap-5 mb-2">
      <span class="h-[1px] w-16 bg-[#c9a227]/60"></span>
      <p class="font-serif-cn text-[28px] tracking-[0.42em] text-[#f0dca8]">豫章故郡　洪都新府</p>
      <span class="h-[1px] w-16 bg-[#c9a227]/60"></span>
    </div>
    <p class="text-[14px] tracking-[0.2em] text-[#e8d9b5]/70 mb-10">
      —— 唐 · 王勃《滕王閣序》
    </p>

    <!-- 頂部裝飾線 -->
    <div class="absolute top-[-58vh] left-16 right-16 cover-rule"></div>

    <!-- 學校標識 -->
    <div class="absolute top-[-56vh] left-16 flex items-center gap-3 text-[#e8d9b5]/85 text-sm tracking-[0.2em]">
      <div class="w-8 h-8 border border-[#c9a227]/70 rotate-45 flex items-center justify-center">
        <div class="w-2.5 h-2.5 bg-[#c9a227]"></div>
      </div>
      樂善堂梁銶琚書院
    </div>

    <div class="absolute top-[-56vh] right-16 text-right text-[#e8d9b5]/70 text-sm tracking-[0.25em]">
      LSTLKKC<br/>
      <span class="text-xs tracking-[0.15em]">內地考察匯報 · 2024</span>
    </div>

    <!-- 底部信息 -->
    <div class="absolute bottom-[-34vh] left-16 right-16">
      <div class="h-[1px] w-full bg-gradient-to-r from-[#c9a227]/60 via-[#c9a227]/25 to-transparent mb-5"></div>
      <div class="flex items-end justify-between text-white">
        <div>
          <p class="text-[#e8d9b5]/60 text-xs tracking-[0.3em] mb-1">主題板塊</p>
          <p class="text-[18px] tracking-[0.15em]">紅色革命 · 傳統文化 · 現代城市 · 教書育人</p>
        </div>
        <div class="text-right">
          <p class="text-[#f0dca8] text-lg tracking-[0.1em]">中五 5B 班</p>
          <p class="text-white/85 text-base tracking-[0.1em] mt-1">劉裕熙　15 號</p>
        </div>
      </div>
    </div>
  </div>

</div>
`);
