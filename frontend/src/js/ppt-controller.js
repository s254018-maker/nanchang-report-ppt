
import { ThemeTransition, THEME_TRANSITIONS } from './theme-transition.js'

export class PPTController {
    constructor() {
        this.currentIndex = 0
        this.slides = []
        this.totalSlides = 0
        this.themeTransition = new ThemeTransition()
        
        this.viewport = document.getElementById('ppt-viewport')
        this.prevBtn = document.getElementById('prevBtn')
        this.nextBtn = document.getElementById('nextBtn')
        this.progressBarFill = document.getElementById('progressBarFill')
        this.pageIndicator = document.getElementById('pageIndicator')
        
        this.init()
        this.initWindowMessage();

        // 截图模式下隐藏控制元素
        const urlParams = new URLSearchParams(window.location.search)
        if (urlParams.get('scene') === 'screenshot') {
            this.prevBtn.style.visibility = 'hidden'
            this.nextBtn.style.visibility = 'hidden'
            this.progressBarFill.style.visibility = 'hidden'
            this.pageIndicator.style.visibility = 'hidden'
        }
    }
    
    init() {
        this.loadSlides()
        this.bindEvents()
        this.initializePage()
        this.updateUI()
        this.updateViewportScale()
    }

    initWindowMessage() {
        // 监听来自外部的 postMessage
        window.addEventListener('message', (event) => {
            // 过滤掉一些非相关的消息
            if (!event.data || typeof event.data !== 'object') {
                return;
            }
            const { type, data } = event.data;
            if (type === 'childrenstart') {
                // 进入dom编辑，隐藏这些按钮
                this.prevBtn.style.visibility = 'hidden'
                this.nextBtn.style.visibility = 'hidden'
                this.progressBarFill.style.visibility = 'hidden'
                this.pageIndicator.style.visibility = 'hidden'
            } else if (type === 'childrenstop') {
                // 退出dom编辑，隐藏这些按钮
                this.prevBtn.style.visibility = 'visible'
                this.nextBtn.style.visibility = 'visible'
                this.progressBarFill.style.visibility = 'visible'
                this.pageIndicator.style.visibility = 'visible'
            }
        });
    }
    
    initializePage() {
        // 从 URL 获取 page 参数
        const urlParams = new URLSearchParams(window.location.search)
        let pageParam = urlParams.get('page')
        
        // 如果没有 page 参数，默认设置为 1
        if (!pageParam) {
            pageParam = '1'
            urlParams.set('page', '1')
            const newUrl = `${window.location.pathname}?${urlParams.toString()}`
            window.history.replaceState({}, '', newUrl)
        }
        
        const pageNum = parseInt(pageParam, 10)
        // 转换为索引（page 从 1 开始，index 从 0 开始）
        const targetIndex = pageNum - 1
        
        // 验证页码有效性
        if (!isNaN(pageNum) && targetIndex >= 0 && targetIndex < this.totalSlides) {
            this.currentIndex = targetIndex
        } else {
            console.warn(`无效的页码参数: ${pageParam}，将显示第 1 页`)
            this.currentIndex = 0
            // 无效页码时也更新 URL 为 page=1
            urlParams.set('page', '1')
            const newUrl = `${window.location.pathname}?${urlParams.toString()}`
            window.history.replaceState({}, '', newUrl)
        }

        // 首屏入场：先以「未激活」状态渲染一帧，再添加 active，
        // 让封面分层动画与内页元素揭示在打开文件时就自动播放一次。
        this.playIntro(this.currentIndex)
    }

    /**
     * 首次进入时的入场动画
     * 关键点：必须让浏览器先完成一次「无 active」的绘制，
     * 再添加 active 类，CSS 过渡才会从初始态跑起来。
     */
    playIntro(index) {
        const target = this.slides[index]
        if (!target) return

        // 确保所有页都处于未激活状态
        this.slides.forEach((s) => s.classList.remove('active'))

        // 先强制样式计算 + 双 rAF，确保初始态已被浏览器绘制
        void target.offsetWidth

        const activate = () => {
            target.classList.add('active')
            this.updateUI()
        }

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                // 字体与图片就绪后再播放，避免动画过程中文字跳版
                const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve()
                Promise.race([
                    fontsReady,
                    new Promise((r) => setTimeout(r, 300)),
                ]).then(() => setTimeout(activate, 60))
            })
        })
    }
    
    loadSlides() {
        if (typeof window.slideDataMap === 'undefined') {
            console.error('未找到 slideDataMap')
            return
        }
        
        // 获取所有页码并排序
        const pageNumbers = Array.from(window.slideDataMap.keys()).sort((a, b) => a - b)
        this.totalSlides = pageNumbers.length
        
        // 如果没有幻灯片，直接返回
        if (this.totalSlides === 0) {
            console.warn('slideDataMap 为空，没有幻灯片可加载')
            return
        }
        
        // 插入每一页
        // 注意：此处先不加 active，首次入场动画由 initializePage() 里的 playIntro() 触发，
        // 否则元素插入瞬间就已处于「激活」终态，CSS 过渡没有起点可播放。
        pageNumbers.forEach((pageNum, idx) => {
            const slideDiv = document.createElement('div')
            slideDiv.className = 'slide'
            
            // 解析 HTML 字符串
            const htmlContent = window.slideDataMap.get(pageNum)
            if (!htmlContent || typeof htmlContent !== 'string') {
                this.totalSlides--;
                console.error(`未找到页码 ${pageNum} 的内容, 或者页码 ${pageNum} 的内容为空`)
                return;
            }
            const contentEl = document.createElement('div')
            contentEl.innerHTML = htmlContent.trim()
            slideDiv.appendChild(contentEl)
            this.viewport.appendChild(slideDiv)
            this.slides.push(slideDiv)
        })
    }
    
    bindEvents() {
        // 按钮点击
        this.prevBtn.addEventListener('click', () => this.prevSlide())
        this.nextBtn.addEventListener('click', () => this.nextSlide())
        
        // 键盘导航
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                this.prevSlide()
            } else if (e.key === 'ArrowRight' || e.key === ' ') {
                e.preventDefault()
                this.nextSlide()
            } else if (e.key === 'Home') {
                this.goToSlide(0)
            } else if (e.key === 'End') {
                this.goToSlide(this.totalSlides - 1)
            }
        })
        
        // 触摸滑动（移动端）
        let touchStartX = 0
        this.viewport.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX
        })
        
        this.viewport.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].clientX
            const diff = touchStartX - touchEndX
            
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    this.nextSlide()
                } else {
                    this.prevSlide()
                }
            }
        })
        
        // 窗口缩放时更新视口缩放
        window.addEventListener('resize', () => this.updateViewportScale())
    }
    
    prevSlide() {
        if (this.currentIndex > 0) {
            this.goToSlide(this.currentIndex - 1)
        }
    }
    
    nextSlide() {
        if (this.currentIndex < this.totalSlides - 1) {
            this.goToSlide(this.currentIndex + 1)
        }
    }
    
    goToSlide(index) {
        if (index < 0 || index >= this.totalSlides) return
        if (index === this.currentIndex) return

        const dir = index > this.currentIndex ? 'enter-next' : 'enter-prev'

        // 移除当前激活状态
        this.slides[this.currentIndex].classList.remove('active')

        // 设置新的激活状态（带方向感）
        this.currentIndex = index
        const target = this.slides[this.currentIndex]
        target.classList.remove('enter-next', 'enter-prev')
        target.classList.add(dir, 'active')

        // 下一帧移除方向类，让元素回到原位
        requestAnimationFrame(() => {
            requestAnimationFrame(() => target.classList.remove(dir))
        })

        // 若進入四大主題首頁，播放主題過場
        const pageNum = index + 1
        if (THEME_TRANSITIONS[pageNum]) {
            this.themeTransition.play(pageNum)
        }

        // 更新 URL 参数
        this.updateUrlPage(pageNum)

        this.updateUI()
    }
    
    updateUrlPage(pageNum) {
        const urlParams = new URLSearchParams(window.location.search)
        urlParams.set('page', pageNum.toString())
        const newUrl = `${window.location.pathname}?${urlParams.toString()}`
        window.history.replaceState({}, '', newUrl)
    }
    
    updateUI() {
        // 如果没有幻灯片，显示生成中状态
        if (this.totalSlides === 0) {
            this.prevBtn.disabled = true
            this.nextBtn.disabled = true
            this.progressBarFill.style.width = '0%'
            this.pageIndicator.textContent = '制作中'
            return
        }
        
        // 更新按钮状态
        this.prevBtn.disabled = this.currentIndex === 0
        this.nextBtn.disabled = this.currentIndex === this.totalSlides - 1
        
        // 更新进度条
        const progress = ((this.currentIndex + 1) / this.totalSlides) * 100
        this.progressBarFill.style.width = `${progress}%`
        
        // 更新页码指示器
        this.pageIndicator.textContent = `${this.currentIndex + 1} / ${this.totalSlides}`
    }
    
    updateViewportScale() {
        // 基准尺寸：1440x810 (16:9)
        const baseWidth = 1440
        const baseHeight = 810
        
        // 获取窗口尺寸（留出一些边距）
        const padding = 20
        const windowWidth = window.innerWidth - padding * 2
        const windowHeight = window.innerHeight - padding * 2
        
        // 计算缩放比例（取最小值以确保完全显示）
        const scaleX = windowWidth / baseWidth
        const scaleY = windowHeight / baseHeight
        const scale = Math.min(scaleX, scaleY, 1) // 不超过1倍
        
        // 应用缩放到 viewport
        this.viewport.style.transform = `scale(${scale})`
        
        // 同步缩放导航按钮：大小和位置都跟随缩放
        const scaledBtnSize = Math.round(Math.min(60, Math.max(40, 60 * scale)))
        const btnGap = Math.round(20 * scale) // 按钮与 viewport 边缘的间距
        
        // 计算 viewport 缩放后的实际宽度和两侧空白
        const actualWidth = baseWidth * scale
        const sideSpace = (window.innerWidth - actualWidth) / 2
        
        // 按钮定位：紧贴 viewport 两侧的空白区域居中
        const btnLeft = Math.max(btnGap, sideSpace / 2 - scaledBtnSize / 2)
        const btnRight = btnLeft
        
        const btnStyle = {
            width: `${scaledBtnSize}px`,
            height: `${scaledBtnSize}px`,
            fontSize: `${Math.round(Math.min(24, Math.max(16, 24 * scale)))}px`,
        }
        
        Object.assign(this.prevBtn.style, btnStyle)
        this.prevBtn.style.left = `${btnLeft}px`
        this.prevBtn.style.right = ''
        
        Object.assign(this.nextBtn.style, btnStyle)
        this.nextBtn.style.right = `${btnRight}px`
        this.nextBtn.style.left = ''
        
        console.log(`窗口: ${window.innerWidth}x${window.innerHeight}, 缩放: ${scale.toFixed(3)}`)
    }
}
