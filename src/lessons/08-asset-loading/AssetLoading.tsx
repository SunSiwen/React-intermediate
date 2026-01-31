/**
 * 🎯 React 19 - Asset Loading（资源加载）
 * 
 * React 19 增强了对资源加载的支持，包括：
 * 1. 样式表的优先级控制
 * 2. 脚本的异步加载
 * 3. 预加载资源的 API
 * 4. 更好的 Suspense 集成
 * 
 * 新的 API：
 * - preinit / preinit modules
 * - preload
 * - prefetchDNS
 * - preconnect
 */

import { useState, Suspense, use } from 'react'
// React 19 的资源加载 API
import { preinit, preload, prefetchDNS, preconnect } from 'react-dom'

// ============================================
// 📖 Part 1: 资源预加载 API
// ============================================

export function PreloadingAPIs() {
  const [loaded, setLoaded] = useState<string[]>([])

  const addLoaded = (item: string) => {
    setLoaded(prev => [...prev, item])
  }

  const handlePrefetchDNS = () => {
    // 预解析 DNS，减少后续请求延迟
    prefetchDNS('https://api.example.com')
    addLoaded('DNS 预解析: api.example.com')
  }

  const handlePreconnect = () => {
    // 预连接：DNS + TCP + TLS 握手
    preconnect('https://cdn.example.com')
    addLoaded('预连接: cdn.example.com')
  }

  const handlePreload = () => {
    // 预加载资源（图片、字体等）
    preload('/images/hero.jpg', { as: 'image' })
    preload('/fonts/custom.woff2', { as: 'font', type: 'font/woff2' })
    addLoaded('预加载: 图片和字体')
  }

  const handlePreinit = () => {
    // 预初始化样式表或脚本
    preinit('/styles/theme.css', { as: 'style' })
    preinit('/scripts/analytics.js', { as: 'script' })
    addLoaded('预初始化: 样式和脚本')
  }

  return (
    <div className="demo-box new-way">
      <h3>🟢 资源预加载 API</h3>
      <p className="note">React 19 提供的资源加载优化函数</p>
      
      <div className="button-grid">
        <button onClick={handlePrefetchDNS}>
          🌐 prefetchDNS
        </button>
        <button onClick={handlePreconnect}>
          🔌 preconnect
        </button>
        <button onClick={handlePreload}>
          📦 preload
        </button>
        <button onClick={handlePreinit}>
          ⚡ preinit
        </button>
      </div>
      
      {loaded.length > 0 && (
        <div className="loaded-list">
          <h4>已执行的操作：</h4>
          {loaded.map((item, i) => (
            <p key={i}>✅ {item}</p>
          ))}
        </div>
      )}
      
      <div className="code-note">
        <code>import &#123; preinit, preload, ... &#125; from 'react-dom'</code>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 2: API 详解
// ============================================

export function APIExplanation() {
  return (
    <div className="demo-box warning-box">
      <h3>📚 资源加载 API 详解</h3>
      
      <div className="api-list">
        <div className="api-item">
          <h4>🌐 prefetchDNS(href)</h4>
          <p>预解析 DNS，适合即将访问的外部域名</p>
          <pre>{`prefetchDNS('https://api.example.com')`}</pre>
        </div>
        
        <div className="api-item">
          <h4>🔌 preconnect(href)</h4>
          <p>预连接 = DNS + TCP + TLS，比 prefetchDNS 更进一步</p>
          <pre>{`preconnect('https://cdn.example.com')`}</pre>
        </div>
        
        <div className="api-item">
          <h4>📦 preload(href, options)</h4>
          <p>预加载资源，不执行（图片、字体、样式等）</p>
          <pre>{`preload('/image.jpg', { as: 'image' })
preload('/font.woff2', { as: 'font' })`}</pre>
        </div>
        
        <div className="api-item">
          <h4>⚡ preinit(href, options)</h4>
          <p>预加载并执行（样式立即应用，脚本立即执行）</p>
          <pre>{`preinit('/style.css', { as: 'style' })
preinit('/script.js', { as: 'script' })`}</pre>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 3: 样式表优先级
// ============================================

export function StylesheetPriority() {
  return (
    <div className="demo-box advanced">
      <h3>🔵 样式表优先级控制</h3>
      <p className="note">React 19 支持样式表的优先级排序</p>
      
      <div className="explanation">
        <p>在 React 19 中，你可以为样式表指定 <code>precedence</code> 属性：</p>
        
        <pre>{`// 在组件中声明样式表
<link rel="stylesheet" href="/base.css" precedence="default" />
<link rel="stylesheet" href="/theme.css" precedence="high" />
<link rel="stylesheet" href="/component.css" precedence="low" />

// React 会按优先级顺序插入到 <head> 中：
// 1. low
// 2. default  
// 3. high`}</pre>
        
        <div className="benefits">
          <h4>✨ 优势</h4>
          <ul>
            <li>避免样式覆盖顺序问题</li>
            <li>组件可以声明自己需要的样式</li>
            <li>React 自动去重，相同 href 只加载一次</li>
            <li>配合 Suspense，样式加载完成后才显示内容</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 4: 异步脚本加载
// ============================================

export function AsyncScripts() {
  return (
    <div className="demo-box reusable">
      <h3>🟣 异步脚本加载</h3>
      <p className="note">React 19 改进了脚本的处理方式</p>
      
      <div className="explanation">
        <pre>{`// 在组件中声明脚本
<script async src="/analytics.js" />
<script async src="/widget.js" />

// React 19 的改进：
// 1. 自动去重 - 相同 src 只加载一次
// 2. 正确处理 async 属性
// 3. 脚本在 hydration 期间正确执行`}</pre>
        
        <div className="scenario-grid">
          <div className="scenario-item">
            <h4>📊 分析脚本</h4>
            <pre>{`preinit('/analytics.js', { 
  as: 'script' 
})`}</pre>
          </div>
          
          <div className="scenario-item">
            <h4>🗺️ 地图组件</h4>
            <pre>{`// 仅在需要时加载
function MapComponent() {
  preinit('/google-maps.js', { 
    as: 'script' 
  })
  return <div id="map" />
}`}</pre>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 5: 实战示例
// ============================================

// 模拟图片加载
function fetchImage(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(src)
    img.src = src
    // 备用：直接返回
    setTimeout(() => resolve(src), 1000)
  })
}

// ImageWithPreload 组件示例（已集成到 PracticalDemo）

export function PracticalDemo() {
  const [showImage, setShowImage] = useState(false)
  const [imagePromise, setImagePromise] = useState<Promise<string> | null>(null)

  const handlePreloadAndShow = () => {
    // 开始预加载
    const promise = fetchImage('https://picsum.photos/300/200')
    setImagePromise(promise)
    setShowImage(true)
  }

  return (
    <div className="demo-box new-way">
      <h3>🟢 实战：图片预加载</h3>
      <p className="note">结合 preload 和 Suspense 实现流畅加载</p>
      
      <button onClick={handlePreloadAndShow}>
        🖼️ 加载图片
      </button>
      
      {showImage && imagePromise && (
        <Suspense fallback={<div className="loading">⏳ 加载图片中...</div>}>
          <ImageLoader promise={imagePromise} />
        </Suspense>
      )}
    </div>
  )
}

function ImageLoader({ promise }: { promise: Promise<string> }) {
  const src = use(promise)
  return <img src={src} alt="加载的图片" className="preloaded-image" />
}

// ============================================
// 📚 主组件
// ============================================
export function Lesson08_AssetLoading() {
  return (
    <div className="lesson">
      <div className="key-points">
        <h3>📚 Asset Loading 核心知识点</h3>
        <ul>
          <li>
            <strong>prefetchDNS：</strong>预解析 DNS
          </li>
          <li>
            <strong>preconnect：</strong>预连接（DNS + TCP + TLS）
          </li>
          <li>
            <strong>preload：</strong>预加载资源，不执行
          </li>
          <li>
            <strong>preinit：</strong>预加载并立即执行/应用
          </li>
          <li>
            <strong>样式优先级：</strong><code>precedence</code> 属性控制顺序
          </li>
        </ul>
      </div>
      
      <div className="demos">
        <PreloadingAPIs />
        <APIExplanation />
      </div>
      
      <div className="demos">
        <StylesheetPriority />
        <AsyncScripts />
      </div>
      
      <div className="demos single">
        <PracticalDemo />
      </div>
      
      <div className="next-hint">
        <p>🎉 <strong>资源加载优化让应用更快！</strong></p>
        <p>合理使用预加载 API，可以显著提升用户体验。</p>
      </div>
    </div>
  )
}
