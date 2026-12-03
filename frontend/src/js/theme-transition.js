/**
 * 主題轉場控制器
 * - 進入四大主題首頁時播放該主題專屬的 CSS 過場
 * - 滕王閣 → 南昌新城（傳統文化 → 現代城市）播放 Canvas 電影級轉場
 */

import { mountPavilionMorph, PAVILION_DURATION } from './transitions/pavilion-morph.js'

// 四大主題首頁（page 從 1 開始）
export const THEME_TRANSITIONS = {
    4: {
        kind: 'revolution',
        num: 'Ⅰ',
        cn: '紅色革命',
        en: 'RED REVOLUTION · HERO CITY',
    },
    6: {
        kind: 'culture',
        num: 'Ⅱ',
        cn: '傳統文化',
        en: 'TRADITION & HERITAGE',
    },
    8: {
        kind: 'city',
        num: 'Ⅲ',
        cn: '現代城市與科技',
        en: 'MODERN CITY · TECHNOLOGY',
    },
    10: {
        kind: 'education',
        num: 'Ⅳ',
        cn: '教書育人 · 國際視野',
        en: 'EDUCATION · GLOBAL VISION',
    },
}

// 滕王閣 → 現代南昌：專屬 Canvas 過場，觸發條件為「進入第 8 頁」
export const PAVILION_TRANSITION_PAGE = 8

const DURATION = 1500
const PAVILION_MS = PAVILION_DURATION * 1000

export class ThemeTransition {
    constructor() {
        this.el = null
        this.timer = null
        this.pavilion = null
        this.build()
    }

    build() {
        this.el = document.createElement('div')
        this.el.id = 'theme-transition'
        document.body.appendChild(this.el)
    }

    /** 清理上一個動畫 */
    reset() {
        clearTimeout(this.timer)
        if (this.pavilion) {
            this.pavilion.destroy()
            this.pavilion = null
        }
        this.el.className = ''
        this.el.innerHTML = ''
        this.el.style.cssText = ''
    }

    /**
     * 播放指定主題的過場
     * @param {number} pageNum 1 開始的頁碼
     */
    play(pageNum) {
        // 第 8 頁優先播放滕王閣→現代城市 的 Canvas 轉場
        if (pageNum === PAVILION_TRANSITION_PAGE) {
            this.playPavilion(pageNum)
            return
        }

        const cfg = THEME_TRANSITIONS[pageNum]
        if (!cfg) return

        this.reset()

        this.el.innerHTML = this.template(cfg)
        void this.el.offsetWidth
        this.el.classList.add('showing')
        requestAnimationFrame(() => {
            this.el.classList.add('animate', `tt-${cfg.kind}`)
        })

        this.timer = setTimeout(() => {
            this.el.classList.remove('animate')
            this.el.classList.remove('showing')
            setTimeout(() => this.reset(), 380)
        }, DURATION)
    }

    /** 滕王閣 → 南昌新城 電影級轉場 */
    playPavilion(pageNum) {
        this.reset()
        this.el.classList.add('showing', 'tt-pavilion')

        const poem = document.createElement('div')
        poem.className = 'tt-pavilion-poem'
        poem.innerHTML = `
            <div class="p-main">落霞與孤鶩齊飛　秋水共長天一色</div>
            <div class="p-sub">豫章故郡　→　南昌新圖</div>`

        const stageLabel = document.createElement('div')
        stageLabel.className = 'tt-stage-label'

        this.el.appendChild(poem)
        this.el.appendChild(stageLabel)

        this.pavilion = mountPavilionMorph(this.el, (p) => {
            stageLabel.textContent = this.stageText(p)
        })

        this.timer = setTimeout(() => {
            this.el.classList.remove('showing')
            setTimeout(() => this.reset(), 500)
        }, PAVILION_MS + 100)
    }

    /** 依進度切換字幕 */
    stageText(p) {
        if (p < 0.2) return '盛唐遺韻 · 滕王閣'
        if (p < 0.45) return '孤鶩齊飛 · 結構分解'
        if (p < 0.7) return '歲月流轉 · 飛檐化韻'
        if (p < 0.92) return '古今交融 · 整合重組'
        return '南昌新圖 · 都市與大橋'
    }

    template(cfg) {
        const common = `
            <div class="tt-caption">
                <div class="tt-num">${cfg.num}</div>
                <div class="tt-line"></div>
                <div class="tt-cn">${cfg.cn}</div>
                <div class="tt-en">${cfg.en}</div>
            </div>`

        switch (cfg.kind) {
            case 'revolution':
                return `
                    <div class="tt-layer tt-bg"></div>
                    <div class="tt-layer tt-flag"></div>
                    <div class="tt-layer tt-sweep"></div>
                    ${common}`

            case 'culture':
                return `
                    <div class="tt-layer tt-bg"></div>
                    <div class="tt-ink tt-ink-1"></div>
                    <div class="tt-ink tt-ink-2"></div>
                    <div class="tt-ink tt-ink-3"></div>
                    ${common}
                    <div class="tt-seal">南<br/>昌</div>`

            case 'city':
                return `
                    <div class="tt-layer tt-bg"></div>
                    <div class="tt-layer tt-grid"></div>
                    <div class="tt-scan"></div>
                    ${common}`

            case 'education':
                return `
                    <div class="tt-layer tt-bg"></div>
                    <div class="tt-ring"></div>
                    <div class="tt-ring"></div>
                    <div class="tt-ring"></div>
                    <div class="tt-page"></div>
                    ${common}`

            default:
                return ''
        }
    }
}
