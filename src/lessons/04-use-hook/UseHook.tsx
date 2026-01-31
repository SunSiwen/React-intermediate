/**
 * 🎯 React 19 - use() Hook 深度解析
 * 
 * use() 是 React 19 引入的全新 Hook，它可以：
 * 1. 读取 Promise 的值（配合 Suspense 使用）
 * 2. 读取 Context 的值（可以在条件语句中使用！）
 * 
 * 📚 API 签名：
 * const value = use(resource)
 * 
 * 参数：
 * - resource: Promise 或 Context
 * 
 * 返回值：
 * - Promise 解析后的值，或 Context 的当前值
 * 
 * ⚠️ 与其他 Hook 的关键区别：
 * - use() 可以在条件语句、循环中调用！
 * - 这是唯一一个打破 "Hook 规则" 的 Hook
 */

import { use, Suspense, createContext, useState } from 'react'

// ============================================
// 📖 Part 1: use() 读取 Promise
// ============================================

// 模拟 API 请求
function fetchUserData(userId: number): Promise<{ name: string; email: string }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        name: `用户 ${userId}`,
        email: `user${userId}@example.com`
      })
    }, 1500)
  })
}

// 🎯 使用 use() 读取 Promise
function UserProfile({ userPromise }: { userPromise: Promise<{ name: string; email: string }> }) {
  // use() 会 "暂停" 组件渲染，直到 Promise 完成
  // 期间会显示最近的 Suspense fallback
  const user = use(userPromise)
  
  return (
    <div className="user-card">
      <h4>👤 {user.name}</h4>
      <p>📧 {user.email}</p>
    </div>
  )
}

export function UseWithPromise() {
  const [userId, setUserId] = useState(1)
  // 🎯 关键：Promise 在父组件创建，传递给子组件
  const [userPromise, setUserPromise] = useState(() => fetchUserData(1))
  
  const loadUser = (id: number) => {
    setUserId(id)
    setUserPromise(fetchUserData(id))  // 创建新的 Promise
  }

  return (
    <div className="demo-box new-way">
      <h3>🟢 use() 读取 Promise</h3>
      <p className="note">配合 Suspense 实现优雅的加载状态</p>
      
      <div className="button-group">
        {[1, 2, 3].map(id => (
          <button 
            key={id} 
            onClick={() => loadUser(id)}
            className={userId === id ? 'active' : ''}
          >
            加载用户 {id}
          </button>
        ))}
      </div>
      
      {/* Suspense 捕获 use() 的暂停状态 */}
      <Suspense fallback={<div className="loading">⏳ 加载中...</div>}>
        <UserProfile userPromise={userPromise} />
      </Suspense>
      
      <div className="code-note">
        <code>const user = use(userPromise)</code><br/>
        <span>use() 会暂停渲染直到 Promise 完成</span>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 2: use() vs 传统方式对比
// ============================================

export function TraditionalWay() {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [userId, setUserId] = useState(1)

  const loadUser = async (id: number) => {
    setUserId(id)
    setLoading(true)
    try {
      const data = await fetchUserData(id)
      setUser(data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="demo-box old-way">
      <h3>🔴 传统方式 (useEffect + useState)</h3>
      <p className="note">需要手动管理 loading 状态</p>
      
      <div className="button-group">
        {[1, 2, 3].map(id => (
          <button 
            key={id} 
            onClick={() => loadUser(id)}
            className={userId === id ? 'active' : ''}
          >
            加载用户 {id}
          </button>
        ))}
      </div>
      
      {loading ? (
        <div className="loading">⏳ 加载中...</div>
      ) : user ? (
        <div className="user-card">
          <h4>👤 {user.name}</h4>
          <p>📧 {user.email}</p>
        </div>
      ) : (
        <p>点击按钮加载用户</p>
      )}
      
      <div className="code-note">
        <code>const [loading, setLoading] = useState(false)</code><br/>
        <code>const [user, setUser] = useState(null)</code><br/>
        <span className="warning">需要 3 个状态变量！</span>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 3: use() 读取 Context（革命性特性！）
// ============================================

// 创建主题 Context
const ThemeContext = createContext<'light' | 'dark'>('light')

// 🎯 use() 可以在条件语句中使用！
function ConditionalTheme({ showTheme }: { showTheme: boolean }) {
  // ✅ 这在以前是不可能的！useContext 不能在条件中使用
  if (showTheme) {
    const theme = use(ThemeContext)  // 🎯 条件中使用 use()
    return <p>当前主题: <strong>{theme === 'light' ? '☀️ 亮色' : '🌙 暗色'}</strong></p>
  }
  
  return <p>主题已隐藏</p>
}

export function UseWithContext() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [showTheme, setShowTheme] = useState(true)

  return (
    <div className="demo-box advanced">
      <h3>🔵 use() 读取 Context</h3>
      <p className="note">可以在条件语句中使用！这是 useContext 做不到的</p>
      
      <ThemeContext value={theme}>
        <div className="button-group">
          <button onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}>
            切换主题
          </button>
          <button onClick={() => setShowTheme(s => !s)}>
            {showTheme ? '隐藏主题' : '显示主题'}
          </button>
        </div>
        
        <ConditionalTheme showTheme={showTheme} />
      </ThemeContext>
      
      <div className="code-note">
        <code>if (condition) &#123; const theme = use(ThemeContext) &#125;</code><br/>
        <span className="success">✅ use() 打破了 Hook 规则的限制！</span>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 4: use() 的规则与限制
// ============================================

export function UseRules() {
  return (
    <div className="demo-box warning-box">
      <h3>⚠️ use() 的规则</h3>
      
      <div className="rules-list">
        <div className="rule rule-good">
          <h4>✅ 可以做的事</h4>
          <ul>
            <li>在条件语句中调用 <code>use()</code></li>
            <li>在循环中调用 <code>use()</code></li>
            <li>在 try-catch 块中调用</li>
            <li>读取 Promise 或 Context</li>
          </ul>
        </div>
        
        <div className="rule rule-bad">
          <h4>❌ 不能做的事</h4>
          <ul>
            <li>在组件外部调用</li>
            <li>在普通函数中调用（必须在组件或 Hook 中）</li>
            <li><strong>不要在渲染时创建 Promise！</strong></li>
          </ul>
        </div>
      </div>
      
      <div className="mistake-example">
        <h4>❌ 常见错误：在渲染时创建 Promise</h4>
        <pre>{`function BadComponent() {
  // ❌ 错误！每次渲染都会创建新 Promise
  const user = use(fetchUser(1))  
  return <div>{user.name}</div>
}

function GoodComponent({ userPromise }) {
  // ✅ 正确！Promise 从 props 传入
  const user = use(userPromise)
  return <div>{user.name}</div>
}`}</pre>
      </div>
    </div>
  )
}

// ============================================
// 📚 完整示例：结合所有概念
// ============================================

// 模拟获取帖子列表
function fetchPosts(): Promise<{ id: number; title: string }[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 1, title: 'React 19 发布了！' },
        { id: 2, title: 'use() Hook 详解' },
        { id: 3, title: 'Suspense 最佳实践' },
      ])
    }, 1000)
  })
}

// 帖子列表组件
function PostList({ postsPromise }: { postsPromise: Promise<{ id: number; title: string }[]> }) {
  const posts = use(postsPromise)
  
  return (
    <ul className="post-list">
      {posts.map(post => (
        <li key={post.id}>📝 {post.title}</li>
      ))}
    </ul>
  )
}

export function CompleteExample() {
  const [postsPromise, setPostsPromise] = useState<Promise<{ id: number; title: string }[]> | null>(null)

  return (
    <div className="demo-box reusable">
      <h3>🟣 完整示例：帖子列表</h3>
      <p className="note">点击按钮加载数据，观察 Suspense 的效果</p>
      
      <button onClick={() => setPostsPromise(fetchPosts())}>
        🔄 加载帖子
      </button>
      
      {postsPromise ? (
        <Suspense fallback={<div className="loading">⏳ 正在加载帖子...</div>}>
          <PostList postsPromise={postsPromise} />
        </Suspense>
      ) : (
        <p className="placeholder">点击按钮加载数据</p>
      )}
    </div>
  )
}

// ============================================
// 📚 主组件
// ============================================
export function Lesson04_UseHook() {
  return (
    <div className="lesson">
      <div className="key-points">
        <h3>📚 use() Hook 核心知识点</h3>
        <ul>
          <li>
            <strong>读取 Promise：</strong>
            <code>const data = use(promise)</code> - 配合 Suspense 自动处理加载状态
          </li>
          <li>
            <strong>读取 Context：</strong>
            <code>const value = use(SomeContext)</code> - 可在条件语句中使用！
          </li>
          <li>
            <strong>打破规则：</strong>use() 是唯一可以在条件/循环中调用的 Hook
          </li>
          <li>
            <strong>⚠️ 重要：</strong>Promise 必须在组件外部创建，不能在渲染时创建
          </li>
        </ul>
      </div>
      
      <div className="demos">
        <TraditionalWay />
        <UseWithPromise />
      </div>
      
      <div className="demos">
        <UseWithContext />
        <UseRules />
      </div>
      
      <div className="demos single">
        <CompleteExample />
      </div>
      
      <div className="next-hint">
        <p>🎉 <strong>use() Hook 让数据获取变得简洁！</strong></p>
        <p>配合 Suspense，告别手动管理 loading 状态的时代。</p>
      </div>
    </div>
  )
}
