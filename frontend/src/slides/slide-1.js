window.slideDataMap.set(1, `
<div class="w-[1440px] h-[810px] relative overflow-hidden font-body cover-stage" style="background:#0f1724;">

  <!-- 0. 底圖：夕陽滕王閣全圖（稍暗，作為畫布基底） -->
  <div class="absolute inset-0 cover-base cover-layer cover-layer--base"></div>

  <!-- 1. 周邊的路與樹木（底部 0–38%） -->
  <div class="absolute inset-0 cover-reveal cover-reveal--roadtree cover-layer cover-layer--roadtree"></div>

  <!-- 2. 滕王閣（中下 25–72%） -->
  <div class="absolute inset-0 cover-reveal cover-reveal--pavilion cover-layer cover-layer--pavilion"></div>

  <!-- 3. 江面（中 52–86%） -->
  <div class="absolute inset-0 cover-reveal cover-reveal--river cover-layer cover-layer--river"></div>

  <!-- 4. 天際線與落雁（上 70–100%） -->
  <div class="absolute inset-0 cover-reveal cover-reveal--skyline cover-layer cover-layer--skyline"></div>

  <!-- 5. 整體暖色光暈（疊加氛圍） -->
  <div class="absolute inset-0 cover-glow cover-layer cover-layer--glow pointer-events-none"></div>

  <!-- 6. 主題文字 -->
  <div class="absolute top-[14%] left-0 right-0 text-center cover-layer cover-layer--subject">
    <p class="text-[#fff8e7]/75 text-sm tracking-[0.35em] text-indent-[0.35em] mb-3">2024 江西考察報告</p>
    <h2 class="cover-subject-text text-white text-[36px] leading-tight">
      江西國防歷史及城市發展內地考察
    </h2>
  </div>

  <!-- 7. 江西南昌大字（書法圖，暖金色） -->
  <div class="absolute top-[32%] left-0 right-0 text-center cover-layer cover-layer--title px-10">
    <img src="assets/images/jiangxi-nanchang-title.png" alt="江西南昌" class="cover-title-img inline-block max-h-[200px] w-auto object-contain drop-shadow-[0_10px_30px_rgba(0,0,0,0.6)]" />
  </div>

  <!-- 8. 四小字、出處與底部信息 -->
  <div class="absolute top-[56%] left-0 right-0 text-center cover-layer cover-layer--meta">
    <div class="flex items-center justify-center gap-5 mb-2">
      <span class="h-[1px] w-16 bg-[#ffcc66]/60"></span>
      <p class="font-serif-cn text-[28px] tracking-[0.42em] text-[#ffe9b3]">豫章故郡　洪都新府</p>
      <span class="h-[1px] w-16 bg-[#ffcc66]/60"></span>
    </div>
    <p class="text-[14px] tracking-[0.2em] text-[#fff8e7]/70 mb-10">
      —— 唐 · 王勃《滕王閣序》
    </p>

    <!-- 頂部裝飾線 -->
    <div class="absolute top-[-58vh] left-16 right-16 cover-rule"></div>

    <!-- 學校標識 -->
    <div class="absolute top-[-56vh] left-16 flex items-center gap-3 text-[#fff8e7]/85 text-sm tracking-[0.2em]">
      <div class="w-8 h-8 border border-[#ffcc66]/70 rotate-45 flex items-center justify-center">
        <div class="w-2.5 h-2.5 bg-[#ffcc66]"></div>
      </div>
      樂善堂梁銶琚書院
    </div>

    <div class="absolute top-[-56vh] right-16 text-right text-[#fff8e7]/70 text-sm tracking-[0.25em]">
      LSTLKKC<br/>
      <span class="text-xs tracking-[0.15em]">內地考察匯報 · 2024</span>
    </div>

    <!-- 底部信息 -->
    <div class="absolute bottom-[-34vh] left-16 right-16">
      <div class="h-[1px] w-full bg-gradient-to-r from-[#ffcc66]/60 via-[#ffcc66]/25 to-transparent mb-5"></div>
      <div class="flex items-end justify-between text-white">
        <div>
          <p class="text-[#fff8e7]/60 text-xs tracking-[0.3em] mb-1">主題板塊</p>
          <p class="text-[18px] tracking-[0.15em]">紅色革命 · 傳統文化 · 現代城市 · 教書育人</p>
        </div>
        <div class="text-right">
          <p class="text-[#ffe9b3] text-lg tracking-[0.1em]">中五 5B 班</p>
          <p class="text-white/85 text-base tracking-[0.1em] mt-1">劉裕熙　15 號</p>
        </div>
      </div>
    </div>
  </div>

</div>
`);
