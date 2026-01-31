/**
 * Lesson 14: 全局状态管理 - useContext 与性能陷阱
 * 
 * 本课程讲解：
 * 1. useContext 基础与全局状态
 * 2. Context + useReducer 模式
 * 3. Context 的性能陷阱
 * 4. 性能优化策略
 * 5. 实战：优化前后对比
 */

import { 
  createContext, 
  useContext, 
  useReducer, 
  type ReactNode
} from 'react'

// ============================================
// 1. useContext 基础
// ============================================

function ContextBasics() {
  return (
    <div className="concept-box">
      <h3>📦 useContext 基础</h3>
      
      <div className="context-intro">
        <p>
          <strong>Context</strong> 允许数据在组件树中"穿透"传递，
          无需通过 props 层层传递（避免 prop drilling）。
        </p>
      </div>
      
      <div className="basic-usage">
        <h4>📝 基本用法</h4>
        <pre className="code-block">{`// 1. 创建 Context
const ThemeContext = createContext<'light' | 'dark'>('light')

// 2. 提供 Context（在父组件）
function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  
  return (
    <ThemeContext.Provider value={theme}>
      <Header />
      <Main />
      <Footer />
    </ThemeContext.Provider>
  )
}

// 3. 消费 Context（在任意子组件）
function ThemedButton() {
  const theme = useContext(ThemeContext)
  
  return (
    <button className={\`btn-\${theme}\`}>
      Current theme: {theme}
    </button>
  )
}`}</pre>
      </div>
      
      <div className="context-flow">
        <h4>🔄 Context 数据流</h4>
        <div className="flow-visual">
          <div className="flow-provider">
            <span className="provider-label">Provider</span>
            <span className="provider-value">value={'{theme}'}</span>
          </div>
          <div className="flow-tree">
            <div className="tree-line"></div>
            <div className="tree-branches">
              <div className="tree-branch">
                <div className="tree-node">Header</div>
                <div className="tree-sub">
                  <div className="tree-node consumer">🎯 NavButton</div>
                </div>
              </div>
              <div className="tree-branch">
                <div className="tree-node">Main</div>
                <div className="tree-sub">
                  <div className="tree-node">Content</div>
                  <div className="tree-sub">
                    <div className="tree-node consumer">🎯 Card</div>
                  </div>
                </div>
              </div>
              <div className="tree-branch">
                <div className="tree-node consumer">🎯 Footer</div>
              </div>
            </div>
          </div>
        </div>
        <p className="flow-note">
          🎯 标记的组件直接消费 Context，无需 props 传递
        </p>
      </div>
    </div>
  )
}

// ============================================
// 2. Context + useReducer 模式
// ============================================

function ContextReducerPattern() {
  return (
    <div className="concept-box">
      <h3>🔗 Context + useReducer = 全局状态管理</h3>
      
      <div className="pattern-explanation">
        <p>
          结合 <code>useReducer</code> 的状态管理能力和 <code>Context</code> 的跨层级传递，
          可以构建一个轻量级的全局状态管理方案。
        </p>
      </div>
      
      <div className="pattern-structure">
        <h4>📐 完整模式</h4>
        <pre className="code-block">{`// ========== 1. 定义类型 ==========
interface AppState {
  user: { name: string; email: string } | null
  theme: 'light' | 'dark'
  notifications: number
}

type AppAction =
  | { type: 'LOGIN'; payload: { name: string; email: string } }
  | { type: 'LOGOUT' }
  | { type: 'TOGGLE_THEME' }
  | { type: 'SET_NOTIFICATIONS'; payload: number }

// ========== 2. Reducer ==========
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, user: action.payload }
    case 'LOGOUT':
      return { ...state, user: null }
    case 'TOGGLE_THEME':
      return { 
        ...state, 
        theme: state.theme === 'light' ? 'dark' : 'light' 
      }
    case 'SET_NOTIFICATIONS':
      return { ...state, notifications: action.payload }
    default:
      return state
  }
}

// ========== 3. 创建 Context ==========
const AppStateContext = createContext<AppState | null>(null)
const AppDispatchContext = createContext<
  React.Dispatch<AppAction> | null
>(null)

// ========== 4. Provider 组件 ==========
function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, {
    user: null,
    theme: 'light',
    notifications: 0
  })
  
  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  )
}

// ========== 5. 自定义 Hooks ==========
function useAppState() {
  const context = useContext(AppStateContext)
  if (!context) {
    throw new Error('useAppState must be used within AppProvider')
  }
  return context
}

function useAppDispatch() {
  const context = useContext(AppDispatchContext)
  if (!context) {
    throw new Error('useAppDispatch must be used within AppProvider')
  }
  return context
}

// ========== 6. 在组件中使用 ==========
function UserProfile() {
  const { user, theme } = useAppState()
  const dispatch = useAppDispatch()
  
  if (!user) {
    return (
      <button onClick={() => dispatch({ 
        type: 'LOGIN', 
        payload: { name: 'John', email: 'john@example.com' } 
      })}>
        Login
      </button>
    )
  }
  
  return (
    <div className={\`profile \${theme}\`}>
      <span>{user.name}</span>
      <button onClick={() => dispatch({ type: 'LOGOUT' })}>
        Logout
      </button>
    </div>
  )
}`}</pre>
      </div>
      
      <div className="pattern-benefits">
        <h4>✨ 这种模式的优势</h4>
        <div className="benefits-grid">
          <div className="benefit-card">
            <span className="benefit-icon">🎯</span>
            <strong>集中管理</strong>
            <p>所有全局状态在一处管理</p>
          </div>
          <div className="benefit-card">
            <span className="benefit-icon">📦</span>
            <strong>类型安全</strong>
            <p>TypeScript 完整支持</p>
          </div>
          <div className="benefit-card">
            <span className="benefit-icon">🧪</span>
            <strong>可测试</strong>
            <p>Reducer 逻辑可独立测试</p>
          </div>
          <div className="benefit-card">
            <span className="benefit-icon">🪶</span>
            <strong>零依赖</strong>
            <p>无需第三方库</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 3. Context 的性能陷阱
// ============================================

function PerformancePitfalls() {
  return (
    <div className="concept-box">
      <h3>⚠️ Context 的性能陷阱</h3>
      
      <div className="pitfall-warning">
        <p>
          <strong>核心问题</strong>：当 Context 的 value 变化时，
          <em>所有</em>消费该 Context 的组件都会重新渲染，
          即使它们只用了 value 的一小部分！
        </p>
      </div>
      
      <div className="pitfall-demo">
        <h4>🔴 问题示例</h4>
        <pre className="code-block">{`// ❌ 错误示范：一个大的 Context
const AppContext = createContext({
  user: null,
  theme: 'light',
  notifications: 0,
  cart: [],
  settings: {}
})

function AppProvider({ children }) {
  const [state, setState] = useState({
    user: null,
    theme: 'light',
    notifications: 0,
    cart: [],
    settings: {}
  })
  
  return (
    <AppContext.Provider value={state}>
      {children}
    </AppContext.Provider>
  )
}

// 问题组件
function NotificationBadge() {
  // 只需要 notifications，但...
  const { notifications } = useContext(AppContext)
  
  console.log('NotificationBadge 渲染了！')
  return <span>{notifications}</span>
}

function ThemeToggle() {
  // 只需要 theme，但...
  const { theme } = useContext(AppContext)
  
  console.log('ThemeToggle 渲染了！')
  return <button>{theme}</button>
}`}</pre>
        
        <div className="problem-visualization">
          <h5>💥 问题可视化</h5>
          <div className="rerender-diagram">
            <div className="trigger-action">
              <span>用户添加购物车商品</span>
              <span className="arrow">→</span>
              <span>cart 变化</span>
            </div>
            <div className="rerender-result">
              <div className="rerender-item bad">NotificationBadge 重渲染 ❌</div>
              <div className="rerender-item bad">ThemeToggle 重渲染 ❌</div>
              <div className="rerender-item bad">UserProfile 重渲染 ❌</div>
              <div className="rerender-item expected">CartIcon 重渲染 ✅</div>
            </div>
            <p className="rerender-note">
              只有 CartIcon 需要更新，但所有消费者都重渲染了！
            </p>
          </div>
        </div>
      </div>
      
      <div className="pitfall-causes">
        <h4>🔍 常见陷阱</h4>
        <div className="causes-list">
          <div className="cause-item">
            <div className="cause-header">
              <span className="cause-num">1</span>
              <strong>对象字面量作为 value</strong>
            </div>
            <pre className="code-block small">{`// ❌ 每次渲染创建新对象
<Context.Provider value={{ theme, user }}>

// ✅ 使用 useMemo
const value = useMemo(() => ({ theme, user }), [theme, user])
<Context.Provider value={value}>`}</pre>
          </div>
          
          <div className="cause-item">
            <div className="cause-header">
              <span className="cause-num">2</span>
              <strong>函数作为 value 的一部分</strong>
            </div>
            <pre className="code-block small">{`// ❌ 每次渲染创建新函数
<Context.Provider value={{ state, updateState }}>

// ✅ 使用 useCallback 或拆分 Context
const updateState = useCallback((v) => {...}, [])
// 或者分离 state 和 dispatch 到不同 Context`}</pre>
          </div>
          
          <div className="cause-item">
            <div className="cause-header">
              <span className="cause-num">3</span>
              <strong>大而全的单一 Context</strong>
            </div>
            <pre className="code-block small">{`// ❌ 所有状态放一起
const BigContext = createContext({
  user, theme, cart, notifications, settings, ...
})

// ✅ 拆分成多个独立 Context
const UserContext = createContext(user)
const ThemeContext = createContext(theme)
const CartContext = createContext(cart)`}</pre>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 4. 性能优化策略
// ============================================

function OptimizationStrategies() {
  return (
    <div className="concept-box">
      <h3>🚀 性能优化策略</h3>
      
      <div className="strategies-grid">
        <div className="strategy-card">
          <div className="strategy-header">
            <span className="strategy-num">策略 1</span>
            <h4>拆分 Context</h4>
          </div>
          <div className="strategy-content">
            <p>将大 Context 拆分为多个小 Context，每个只包含相关数据</p>
            <pre className="code-block">{`// ✅ 拆分成独立的 Context
const UserContext = createContext<User | null>(null)
const ThemeContext = createContext<Theme>('light')
const CartContext = createContext<Cart>({ items: [] })

function AppProvider({ children }) {
  return (
    <UserProvider>
      <ThemeProvider>
        <CartProvider>
          {children}
        </CartProvider>
      </ThemeProvider>
    </UserProvider>
  )
}

// 组件只订阅需要的 Context
function NotificationBadge() {
  // 只订阅 User，不受 Theme 或 Cart 影响
  const user = useContext(UserContext)
  return <span>{user?.notifications}</span>
}`}</pre>
          </div>
        </div>
        
        <div className="strategy-card">
          <div className="strategy-header">
            <span className="strategy-num">策略 2</span>
            <h4>分离 State 和 Dispatch</h4>
          </div>
          <div className="strategy-content">
            <p>将状态和更新函数放入不同的 Context</p>
            <pre className="code-block">{`// ✅ 分离 state 和 dispatch
const StateContext = createContext<State | null>(null)
const DispatchContext = createContext<Dispatch | null>(null)

function Provider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  
  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </StateContext.Provider>
  )
}

// 只需要触发动作的组件不会因 state 变化而重渲染
function AddButton() {
  // dispatch 引用稳定，不会导致重渲染
  const dispatch = useContext(DispatchContext)
  
  return (
    <button onClick={() => dispatch({ type: 'ADD' })}>
      Add
    </button>
  )
}`}</pre>
          </div>
        </div>
        
        <div className="strategy-card">
          <div className="strategy-header">
            <span className="strategy-num">策略 3</span>
            <h4>使用 memo 阻断重渲染</h4>
          </div>
          <div className="strategy-content">
            <p>用 memo 包裹不需要 Context 的子组件</p>
            <pre className="code-block">{`// ✅ 中间组件用 memo 包裹
const ExpensiveList = memo(function ExpensiveList({ 
  items 
}: { items: Item[] }) {
  console.log('ExpensiveList 渲染')
  return (
    <ul>
      {items.map(item => <li key={item.id}>{item.name}</li>)}
    </ul>
  )
})

function Parent() {
  const { theme } = useContext(ThemeContext)
  const items = useItems() // 假设这是稳定的
  
  return (
    <div className={theme}>
      {/* theme 变化不会导致 ExpensiveList 重渲染 */}
      <ExpensiveList items={items} />
    </div>
  )
}`}</pre>
          </div>
        </div>
        
        <div className="strategy-card">
          <div className="strategy-header">
            <span className="strategy-num">策略 4</span>
            <h4>useMemo 稳定 value</h4>
          </div>
          <div className="strategy-content">
            <p>用 useMemo 确保 value 只在真正变化时更新</p>
            <pre className="code-block">{`// ✅ 使用 useMemo 稳定 value
function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light')
  const [fontSize, setFontSize] = useState(16)
  
  // 只有 theme 或 fontSize 变化时才创建新对象
  const value = useMemo(() => ({
    theme,
    fontSize,
    // 函数也要 memoize
    toggleTheme: () => setTheme(t => 
      t === 'light' ? 'dark' : 'light'
    )
  }), [theme, fontSize])
  
  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}`}</pre>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 5. 实战演示：性能对比
// ============================================

// --- 未优化版本 ---
interface DemoState {
  count: number
  text: string
  theme: 'light' | 'dark'
}

type DemoAction =
  | { type: 'INCREMENT' }
  | { type: 'SET_TEXT'; payload: string }
  | { type: 'TOGGLE_THEME' }

const UnoptimizedContext = createContext<{
  state: DemoState
  dispatch: React.Dispatch<DemoAction>
} | null>(null)

function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'INCREMENT':
      return { ...state, count: state.count + 1 }
    case 'SET_TEXT':
      return { ...state, text: action.payload }
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' }
    default:
      return state
  }
}

function UnoptimizedProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(demoReducer, {
    count: 0,
    text: '',
    theme: 'light'
  })
  
  // ❌ 每次渲染创建新对象
  return (
    <UnoptimizedContext.Provider value={{ state, dispatch }}>
      {children}
    </UnoptimizedContext.Provider>
  )
}

function UnoptimizedCounter() {
  const context = useContext(UnoptimizedContext)!
  
  return (
    <div className="demo-component">
      <span className="component-label">Counter</span>
      <span className="render-count">会重渲染 ❌</span>
      <div className="component-content">
        <span>{context.state.count}</span>
        <button onClick={() => context.dispatch({ type: 'INCREMENT' })}>+1</button>
      </div>
    </div>
  )
}

function UnoptimizedTextInput() {
  const context = useContext(UnoptimizedContext)!
  
  return (
    <div className="demo-component">
      <span className="component-label">TextInput</span>
      <span className="render-count">会重渲染 ❌</span>
      <input
        value={context.state.text}
        onChange={(e) => context.dispatch({ type: 'SET_TEXT', payload: e.target.value })}
        placeholder="输入文字..."
      />
    </div>
  )
}

function UnoptimizedThemeToggle() {
  const context = useContext(UnoptimizedContext)!
  
  return (
    <div className="demo-component">
      <span className="component-label">ThemeToggle</span>
      <span className="render-count">会重渲染 ❌</span>
      <button onClick={() => context.dispatch({ type: 'TOGGLE_THEME' })}>
        {context.state.theme === 'light' ? '🌞' : '🌙'}
      </button>
    </div>
  )
}

function UnoptimizedDemo() {
  return (
    <div className="demo-container unoptimized">
      <h4>❌ 未优化版本</h4>
      <p className="demo-instruction">所有组件共享一个 Context，任何变化都触发全部重渲染</p>
      <UnoptimizedProvider>
        <div className="demo-components">
          <UnoptimizedCounter />
          <UnoptimizedTextInput />
          <UnoptimizedThemeToggle />
        </div>
      </UnoptimizedProvider>
    </div>
  )
}

// --- 优化版本 ---
// 单独的 Context 用于每个状态片段
const CountContext = createContext<number>(0)
const TextContext = createContext<string>('')
const ThemeOnlyContext = createContext<'light' | 'dark'>('light')
const DispatchOnlyContext = createContext<React.Dispatch<DemoAction> | null>(null)

function FullyOptimizedProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(demoReducer, {
    count: 0,
    text: '',
    theme: 'light'
  })
  
  return (
    <DispatchOnlyContext.Provider value={dispatch}>
      <CountContext.Provider value={state.count}>
        <TextContext.Provider value={state.text}>
          <ThemeOnlyContext.Provider value={state.theme}>
            {children}
          </ThemeOnlyContext.Provider>
        </TextContext.Provider>
      </CountContext.Provider>
    </DispatchOnlyContext.Provider>
  )
}

function OptimizedCounter() {
  const count = useContext(CountContext)
  const dispatch = useContext(DispatchOnlyContext)!
  
  return (
    <div className="demo-component">
      <span className="component-label">Counter</span>
      <span className="render-count good">只关心 count ✅</span>
      <div className="component-content">
        <span>{count}</span>
        <button onClick={() => dispatch({ type: 'INCREMENT' })}>+1</button>
      </div>
    </div>
  )
}

function OptimizedTextInput() {
  const text = useContext(TextContext)
  const dispatch = useContext(DispatchOnlyContext)!
  
  return (
    <div className="demo-component">
      <span className="component-label">TextInput</span>
      <span className="render-count good">只关心 text ✅</span>
      <input
        value={text}
        onChange={(e) => dispatch({ type: 'SET_TEXT', payload: e.target.value })}
        placeholder="输入文字..."
      />
    </div>
  )
}

function OptimizedThemeToggle() {
  const theme = useContext(ThemeOnlyContext)
  const dispatch = useContext(DispatchOnlyContext)!
  
  return (
    <div className="demo-component">
      <span className="component-label">ThemeToggle</span>
      <span className="render-count good">只关心 theme ✅</span>
      <button onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
        {theme === 'light' ? '🌞' : '🌙'}
      </button>
    </div>
  )
}

function OptimizedDemo() {
  return (
    <div className="demo-container optimized">
      <h4>✅ 优化版本（拆分 Context）</h4>
      <p className="demo-instruction">组件只订阅自己需要的 Context，互不影响</p>
      <FullyOptimizedProvider>
        <div className="demo-components">
          <OptimizedCounter />
          <OptimizedTextInput />
          <OptimizedThemeToggle />
        </div>
      </FullyOptimizedProvider>
    </div>
  )
}

function PerformanceComparison() {
  return (
    <div className="concept-box">
      <h3>🔬 实战对比：性能差异</h3>
      
      <div className="comparison-demos side-by-side">
        <UnoptimizedDemo />
        <OptimizedDemo />
      </div>
      
      <div className="comparison-explanation">
        <h4>📊 对比分析</h4>
        <div className="explanation-content">
          <div className="explanation-item">
            <strong>未优化版本</strong>
            <p>
              所有组件共享一个 Context，任何状态变化都导致全部重渲染。
              在输入框输入时，Counter 和 ThemeToggle 也会重渲染。
            </p>
          </div>
          <div className="explanation-item">
            <strong>优化版本</strong>
            <p>
              每个状态有独立的 Context，组件只订阅需要的数据。
              输入框输入时，只有 TextInput 重渲染。
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 6. 最佳实践总结
// ============================================

function BestPractices() {
  return (
    <div className="concept-box">
      <h3>📋 最佳实践总结</h3>
      
      <div className="practices-summary">
        <div className="practice-row do">
          <h4>✅ 应该做的</h4>
          <ul>
            <li>
              <strong>按功能拆分 Context</strong>
              <p>用户、主题、购物车应该是独立的 Context</p>
            </li>
            <li>
              <strong>分离 state 和 dispatch</strong>
              <p>只需要 dispatch 的组件不会因 state 变化重渲染</p>
            </li>
            <li>
              <strong>用 useMemo 稳定 value 对象</strong>
              <p>避免每次渲染创建新的引用</p>
            </li>
            <li>
              <strong>创建自定义 Hook 封装 Context</strong>
              <p>如 useUser()、useCart()，提供更好的 API</p>
            </li>
            <li>
              <strong>考虑使用选择器模式</strong>
              <p>只返回需要的状态片段</p>
            </li>
          </ul>
        </div>
        
        <div className="practice-row dont">
          <h4>❌ 不应该做的</h4>
          <ul>
            <li>
              <strong>一个大 Context 包含所有状态</strong>
              <p>任何变化都会导致全部消费者重渲染</p>
            </li>
            <li>
              <strong>在 Provider 中直接使用对象字面量</strong>
              <p>value={'{{}}'} 每次渲染都是新对象</p>
            </li>
            <li>
              <strong>频繁更新的数据放入 Context</strong>
              <p>如鼠标位置、输入框每次按键</p>
            </li>
            <li>
              <strong>忽略 Context 消费者的重渲染</strong>
              <p>用 React DevTools 监控渲染</p>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="when-to-use">
        <h4>🤔 什么时候用 Context？</h4>
        <div className="use-cases">
          <div className="use-case good">
            <h5>适合 Context</h5>
            <ul>
              <li>主题（theme）</li>
              <li>当前用户信息</li>
              <li>语言/国际化</li>
              <li>全局 UI 状态（模态框、通知）</li>
              <li>不频繁变化的配置</li>
            </ul>
          </div>
          <div className="use-case consider">
            <h5>考虑其他方案</h5>
            <ul>
              <li>频繁更新的数据 → 考虑 Zustand/Jotai</li>
              <li>复杂的派生状态 → 考虑 Recoil/Jotai</li>
              <li>服务端状态 → 使用 React Query/SWR</li>
              <li>表单状态 → 使用 React Hook Form</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 主组件
// ============================================

export default function ContextPerformance() {
  return (
    <div className="lesson-container">
      <h2>全局状态管理：useContext 与性能陷阱</h2>
      <p className="lesson-intro">
        学习如何使用 Context 实现全局状态管理，
        以及如何避免常见的性能陷阱。
      </p>
      
      <ContextBasics />
      <ContextReducerPattern />
      <PerformancePitfalls />
      <OptimizationStrategies />
      <PerformanceComparison />
      <BestPractices />
      
      <div className="lesson-summary">
        <h3>📚 本课小结</h3>
        <div className="summary-content">
          <div className="summary-item">
            <strong>Context 作用</strong>
            <span>跨层级传递数据，避免 prop drilling</span>
          </div>
          <div className="summary-item">
            <strong>性能陷阱</strong>
            <span>value 变化导致所有消费者重渲染</span>
          </div>
          <div className="summary-item">
            <strong>优化策略</strong>
            <span>拆分 Context、分离 state/dispatch、useMemo</span>
          </div>
          <div className="summary-item">
            <strong>适用场景</strong>
            <span>不频繁变化的全局数据（主题、用户、语言）</span>
          </div>
          <div className="summary-item">
            <strong>替代方案</strong>
            <span>频繁更新考虑 Zustand、Jotai 等库</span>
          </div>
        </div>
      </div>
      
      <div className="next-lesson-hint">
        <p>
          🚀 下一课我们将学习自定义 Hook 的设计模式与最佳实践！
        </p>
      </div>
    </div>
  )
}

export { ContextPerformance as Lesson14_ContextPerformance }
