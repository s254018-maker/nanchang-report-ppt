/**
 * 主題轉場控制器
 * 進入四大主題的首頁時，播放該主題專屬的過場動畫
 * 紅色革命 / 傳統文化 / 現代城市科技 / 教書育人國際視野
 */

// 每個主題首頁播放的過場（page 從 1 開始）
export const THEME_TRANSITIONS = {
    // 紅色革命 ①
    4: {
        kind: 'revolution',
        num: 'Ⅰ',
        cn: '紅色革命',
        en: 'RED REVOLUTION · HERO CITY',
    },
    // 傳統文化 ②
    6: {
        kind: 'culture',
        num: 'Ⅱ',
        cn: '傳統文化',
        en: 'TRADITION & HERITAGE',
    },
    // 現代城市與科技 ③
    8: {
        kind: 'city',
        num: 'Ⅲ',
        cn: '現代城市與科技',
        en: 'MODERN CITY · TECHNOLOGY',
    },
    // 教書育人 · 國際視野 ④
    10: {
        kind: 'education',
        num: 'Ⅳ',
        cn: '教書育人 · 國際視野',
        en: 'EDUCATION · GLOBAL VISION',
    },
}

const DURATION = 1500 // 總時長 ms

export class ThemeTransition {
    constructor() {
        this.el = null
        this.timer = null
        this.build()
    }

    build() {
        this.el = document.createElement('div')
        this.el.id = 'theme-transition'
        document.body.appendChild(this.el)
    }

    /**
     * 播放指定主題的過場
     * @param {number} pageNum 1 開始的頁碼
     */
    play(pageNum) {
        const cfg = THEME_TRANSITIONS[pageNum]
        if (!cfg) return

        clearTimeout(this.timer)

        this.el.className = ''
        this.el.innerHTML = this.template(cfg)

        // 強制 reflow 後再加動畫類，確保動畫重新觸發
        void this.el.offsetWidth
        this.el.classList.add('showing')
        requestAnimationFrame(() => {
            this.el.classList.add('animate', `tt-${cfg.kind}`)
        })

        this.timer = setTimeout(() => {
            this.el.classList.remove('animate')
            this.el.classList.remove('showing')
            setTimeout(() => {
                this.el.className = ''
                this.el.innerHTML = ''
            }, 380)
        }, DURATION)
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
