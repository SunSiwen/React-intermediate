/**
 * 🎯 React 19 - 并发渲染与 Suspense 深度解析
 * 
 * 并发渲染是 React 的核心特性，它让 React 可以：
 * 1. 同时准备多个版本的 UI
 * 2. 中断正在进行的渲染
 * 3. 优先处理紧急更新（如用户输入）
 * 
 * React 19 进一步增强了并发特性，让 Suspense 更加强大
 */

import { Suspense, useState, useTransition, useDeferredValue, use } from 'react'

// ============================================
// 📖 Part 1: Suspense 基础
// ============================================

// 模拟慢速 API
function fetchSlowData(query: string): Promise<string[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const results = [
        `${query} 的搜索结果 1`,
        `${query} 的搜索结果 2`,
        `${query} 的搜索结果 3`,
      ]
      resolve(results)
    }, 2000)
  })
}

// 搜索结果组件
function SearchResults({ resultsPromise }: { resultsPromise: Promise<string[]> }) {
  const results = use(resultsPromise)
  
  return (
    <ul className="search-results">
      {results.map((result, i) => (
        <li key={i}>🔍 {result}</li>
      ))}
    </ul>
  )
}

export function SuspenseBasics() {
  const [query, setQuery] = useState('')
  const [resultsPromise, setResultsPromise] = useState<Promise<string[]> | null>(null)

  const handleSearch = () => {
    if (query.trim()) {
      setResultsPromise(fetchSlowData(query))
    }
  }

  return (
    <div className="demo-box new-way">
      <h3>🟢 Suspense 基础</h3>
      <p className="note">Suspense 自动处理 loading 状态</p>
      
      <div className="search-box">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="输入搜索关键词"
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button onClick={handleSearch}>搜索</button>
      </div>
      
      {resultsPromise && (
        <Suspense fallback={<div className="loading">⏳ 搜索中...</div>}>
          <SearchResults resultsPromise={resultsPromise} />
        </Suspense>
      )}
      
      <div className="code-note">
        <code>&lt;Suspense fallback=&#123;...&#125;&gt;</code><br/>
        <span>包裹异步组件，自动显示 loading 状态</span>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 2: useTransition - 非阻塞更新
// ============================================

// 模拟大量数据过滤
function filterItems(filter: string): string[] {
  // 模拟耗时计算
  const items: string[] = []
  for (let i = 0; i < 10000; i++) {
    if (filter === '' || `Item ${i}`.toLowerCase().includes(filter.toLowerCase())) {
      items.push(`Item ${i}`)
    }
  }
  return items.slice(0, 100)  // 只返回前 100 个
}

export function UseTransitionDemo() {
  const [filter, setFilter] = useState('')
  const [filteredItems, setFilteredItems] = useState<string[]>([])
  const [isPending, startTransition] = useTransition()

  const handleFilterChange = (value: string) => {
    setFilter(value)  // 🎯 紧急更新：输入框立即响应
    
    // 🎯 非紧急更新：使用 transition 包裹
    startTransition(() => {
      setFilteredItems(filterItems(value))
    })
  }

  return (
    <div className="demo-box advanced">
      <h3>🔵 useTransition - 非阻塞更新</h3>
      <p className="note">输入时保持流畅，过滤在后台进行</p>
      
      <input
        value={filter}
        onChange={(e) => handleFilterChange(e.target.value)}
        placeholder="输入过滤条件..."
      />
      
      {isPending && <p className="pending-indicator">🔄 过滤中...</p>}
      
      <div className="item-list">
        {filteredItems.slice(0, 10).map((item, i) => (
          <div key={i} className="item">{item}</div>
        ))}
        {filteredItems.length > 10 && (
          <p className="more">还有 {filteredItems.length - 10} 个结果...</p>
        )}
      </div>
      
      <div className="code-note">
        <code>startTransition(() =&gt; &#123; setState(...) &#125;)</code><br/>
        <span>标记为低优先级更新，不阻塞用户输入</span>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 3: useDeferredValue - 延迟值
// ============================================

// 慢速组件（模拟复杂渲染）
function SlowList({ query }: { query: string }) {
  // 模拟大量计算和渲染
  const items = []
  for (let i = 0; i < 500; i++) {
    // 模拟一些计算（故意的繁重操作）
    Array.from({ length: 1000 }, (_, j) => Math.sqrt(j))
    
    if (i < 50) {
      items.push(
        <div key={i} className="slow-item">
          🐢 {query ? `搜索 "${query}" 的结果 ${i + 1}` : `项目 ${i + 1}`}
        </div>
      )
    }
  }
  
  return <div className="slow-list">{items}</div>
}

export function UseDeferredValueDemo() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  
  // 检测是否正在等待
  const isStale = query !== deferredQuery

  return (
    <div className="demo-box new-way">
      <h3>🟢 useDeferredValue - 延迟值</h3>
      <p className="note">输入立即响应，列表渲染延迟</p>
      
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="输入内容..."
      />
      
      <div style={{ opacity: isStale ? 0.5 : 1, transition: 'opacity 0.2s' }}>
        {isStale && <p className="pending-indicator">🔄 更新中...</p>}
        <SlowList query={deferredQuery} />
      </div>
      
      <div className="code-note">
        <code>const deferredValue = useDeferredValue(value)</code><br/>
        <span>值的更新会被延迟，保持 UI 响应</span>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 4: useTransition vs useDeferredValue
// ============================================

export function ComparisonDemo() {
  return (
    <div className="demo-box warning-box">
      <h3>🔄 useTransition vs useDeferredValue</h3>
      
      <div className="comparison-grid">
        <div className="compare-item">
          <h4>useTransition</h4>
          <ul>
            <li>包裹 <strong>状态更新</strong></li>
            <li>返回 <code>isPending</code> 状态</li>
            <li>你控制何时触发</li>
            <li>适合：用户触发的操作</li>
          </ul>
          <pre>{`const [isPending, startTransition] = useTransition()

startTransition(() => {
  setItems(newItems)
})`}</pre>
        </div>
        
        <div className="compare-item">
          <h4>useDeferredValue</h4>
          <ul>
            <li>包裹 <strong>值</strong>（props 或 state）</li>
            <li>比较新旧值判断 pending</li>
            <li>React 自动延迟更新</li>
            <li>适合：来自父组件的 props</li>
          </ul>
          <pre>{`const deferredQuery = useDeferredValue(query)

// 使用 deferredQuery 而非 query
<SlowComponent query={deferredQuery} />`}</pre>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 5: 嵌套 Suspense（Suspense 边界）
// ============================================

function fetchProfile(): Promise<{ name: string; bio: string }> {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ name: '张三', bio: 'React 开发者' })
    }, 1000)
  })
}

function fetchFriends(): Promise<string[]> {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(['李四', '王五', '赵六'])
    }, 2000)
  })
}

function Profile({ promise }: { promise: Promise<{ name: string; bio: string }> }) {
  const profile = use(promise)
  return (
    <div className="profile-card">
      <h4>👤 {profile.name}</h4>
      <p>{profile.bio}</p>
    </div>
  )
}

function Friends({ promise }: { promise: Promise<string[]> }) {
  const friends = use(promise)
  return (
    <div className="friends-list">
      <h4>👥 好友</h4>
      <ul>
        {friends.map((friend, i) => (
          <li key={i}>{friend}</li>
        ))}
      </ul>
    </div>
  )
}

export function NestedSuspense() {
  const [profilePromise, setProfilePromise] = useState<Promise<{ name: string; bio: string }> | null>(null)
  const [friendsPromise, setFriendsPromise] = useState<Promise<string[]> | null>(null)
  
  const loadData = () => {
    setProfilePromise(fetchProfile())
    setFriendsPromise(fetchFriends())
  }

  return (
    <div className="demo-box reusable">
      <h3>🟣 嵌套 Suspense</h3>
      <p className="note">不同部分可以有不同的加载状态</p>
      
      <button onClick={loadData}>🔄 加载用户数据</button>
      
      {profilePromise && friendsPromise && (
        <div className="user-page">
          {/* 外层 Suspense：包裹整个区域 */}
          <Suspense fallback={<div className="loading">⏳ 加载个人资料...</div>}>
            <Profile promise={profilePromise} />
            
            {/* 内层 Suspense：好友列表独立加载 */}
            <Suspense fallback={<div className="loading">⏳ 加载好友列表...</div>}>
              <Friends promise={friendsPromise} />
            </Suspense>
          </Suspense>
        </div>
      )}
      
      <div className="code-note">
        <span>个人资料 1 秒加载完成，好友列表 2 秒</span><br/>
        <span>嵌套 Suspense 让它们独立显示加载状态</span>
      </div>
    </div>
  )
}

// ============================================
// 📚 主组件
// ============================================
export function Lesson05_Concurrent() {
  return (
    <div className="lesson">
      <div className="key-points">
        <h3>📚 并发渲染核心知识点</h3>
        <ul>
          <li>
            <strong>Suspense：</strong>声明式处理异步加载状态
          </li>
          <li>
            <strong>useTransition：</strong>标记低优先级更新，返回 isPending
          </li>
          <li>
            <strong>useDeferredValue：</strong>延迟值更新，保持 UI 响应
          </li>
          <li>
            <strong>并发的本质：</strong>React 可以同时准备多个 UI 版本，优先响应用户交互
          </li>
        </ul>
      </div>
      
      <div className="demos">
        <SuspenseBasics />
        <UseTransitionDemo />
      </div>
      
      <div className="demos">
        <UseDeferredValueDemo />
        <ComparisonDemo />
      </div>
      
      <div className="demos single">
        <NestedSuspense />
      </div>
      
      <div className="next-hint">
        <p>🎉 <strong>并发渲染让 React 应用更加流畅！</strong></p>
        <p>关键：区分紧急更新（用户输入）和非紧急更新（数据渲染）</p>
      </div>
    </div>
  )
}
