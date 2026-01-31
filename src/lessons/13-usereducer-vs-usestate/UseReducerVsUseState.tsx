/**
 * Lesson 13: 复杂状态逻辑 - useReducer vs useState
 * 
 * 本课程讲解：
 * 1. useState 的边界与局限
 * 2. useReducer 核心概念
 * 3. 实战对比：同一需求的两种实现
 * 4. 何时选择 useReducer
 * 5. useReducer 高级模式
 */

import { useState, useReducer } from 'react'

// ============================================
// 1. useState 的边界与局限
// ============================================

function UseStateLimitations() {
  return (
    <div className="concept-box">
      <h3>🤔 useState 遇到瓶颈的场景</h3>
      
      <div className="limitation-scenarios">
        <div className="scenario-card">
          <div className="scenario-icon">📊</div>
          <h4>场景一：多个相关状态</h4>
          <pre className="code-block">{`function Form() {
  // 😫 多个紧密相关的状态
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [age, setAge] = useState(0)
  const [address, setAddress] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)
  
  // 问题：状态分散，难以一起管理
  // 重置表单需要调用多个 setter
  const resetForm = () => {
    setName('')
    setEmail('')
    setAge(0)
    setAddress('')
    setIsSubmitting(false)
    setError(null)
  }
}`}</pre>
        </div>
        
        <div className="scenario-card">
          <div className="scenario-icon">🔄</div>
          <h4>场景二：复杂的状态转换</h4>
          <pre className="code-block">{`function AsyncOperation() {
  const [status, setStatus] = useState('idle')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  
  const fetchData = async () => {
    // 😫 每次操作需要更新多个状态
    setStatus('loading')
    setError(null)
    
    try {
      const result = await api.fetch()
      setData(result)
      setStatus('success')
    } catch (e) {
      setError(e)
      setStatus('error')
    }
  }
  // 问题：状态转换逻辑分散在各处
}`}</pre>
        </div>
        
        <div className="scenario-card">
          <div className="scenario-icon">🌲</div>
          <h4>场景三：状态依赖其他状态</h4>
          <pre className="code-block">{`function Counter() {
  const [count, setCount] = useState(0)
  const [history, setHistory] = useState([0])
  
  const increment = () => {
    // 😫 需要基于当前状态计算新状态
    setCount(c => c + 1)
    // 但这里的 count 还是旧值！
    setHistory(h => [...h, count + 1])
  }
  // 问题：状态更新的时序问题
}`}</pre>
        </div>
      </div>
      
      <div className="limitation-summary">
        <h4>📌 useState 的局限总结</h4>
        <ul>
          <li>多个相关状态难以<strong>原子性更新</strong></li>
          <li>状态转换逻辑<strong>分散在组件各处</strong></li>
          <li>复杂的状态依赖容易出现<strong>时序问题</strong></li>
          <li>状态逻辑难以<strong>单独测试</strong></li>
          <li>随着功能增加，代码变得<strong>难以维护</strong></li>
        </ul>
      </div>
    </div>
  )
}

// ============================================
// 2. useReducer 核心概念
// ============================================

function UseReducerConcepts() {
  return (
    <div className="concept-box">
      <h3>🎯 useReducer 核心概念</h3>
      
      <div className="reducer-anatomy">
        <h4>📐 基本结构</h4>
        <pre className="code-block">{`// 1. 定义状态类型
type State = {
  count: number
  history: number[]
}

// 2. 定义动作类型
type Action = 
  | { type: 'INCREMENT' }
  | { type: 'DECREMENT' }
  | { type: 'RESET' }
  | { type: 'SET'; payload: number }

// 3. 定义 Reducer 函数（纯函数）
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'INCREMENT':
      return {
        count: state.count + 1,
        history: [...state.history, state.count + 1]
      }
    case 'DECREMENT':
      return {
        count: state.count - 1,
        history: [...state.history, state.count - 1]
      }
    case 'RESET':
      return { count: 0, history: [0] }
    case 'SET':
      return {
        count: action.payload,
        history: [...state.history, action.payload]
      }
    default:
      return state
  }
}

// 4. 在组件中使用
function Counter() {
  const [state, dispatch] = useReducer(reducer, {
    count: 0,
    history: [0]
  })
  
  return (
    <div>
      <p>Count: {state.count}</p>
      <button onClick={() => dispatch({ type: 'INCREMENT' })}>+</button>
      <button onClick={() => dispatch({ type: 'DECREMENT' })}>-</button>
      <button onClick={() => dispatch({ type: 'RESET' })}>Reset</button>
    </div>
  )
}`}</pre>
      </div>
      
      <div className="reducer-flow">
        <h4>🔄 数据流向</h4>
        <div className="flow-diagram">
          <div className="flow-step">
            <div className="flow-box user">用户交互</div>
            <div className="flow-label">onClick</div>
          </div>
          <div className="flow-arrow">→</div>
          <div className="flow-step">
            <div className="flow-box dispatch">dispatch(action)</div>
            <div className="flow-label">发送动作</div>
          </div>
          <div className="flow-arrow">→</div>
          <div className="flow-step">
            <div className="flow-box reducer">reducer(state, action)</div>
            <div className="flow-label">计算新状态</div>
          </div>
          <div className="flow-arrow">→</div>
          <div className="flow-step">
            <div className="flow-box state">新 State</div>
            <div className="flow-label">触发重渲染</div>
          </div>
        </div>
      </div>
      
      <div className="key-principles">
        <h4>💡 核心原则</h4>
        <div className="principle-grid">
          <div className="principle-item">
            <strong>Reducer 必须是纯函数</strong>
            <p>相同输入产生相同输出，无副作用</p>
          </div>
          <div className="principle-item">
            <strong>状态不可变</strong>
            <p>总是返回新对象，不修改原状态</p>
          </div>
          <div className="principle-item">
            <strong>动作描述"发生了什么"</strong>
            <p>而不是"如何更新"</p>
          </div>
          <div className="principle-item">
            <strong>单一数据源</strong>
            <p>所有状态集中在一个对象中</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 3. 实战对比：购物车示例
// ============================================

// --- useState 版本 ---
interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

function ShoppingCartWithState() {
  const [items, setItems] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [coupon, setCoupon] = useState<string | null>(null)
  const [discount, setDiscount] = useState(0)

  const addItem = (item: Omit<CartItem, 'quantity'>) => {
    setItems(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      }
      return [...prev, { ...item, quantity: 1 }]
    })
  }

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id))
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id)
      return
    }
    setItems(prev =>
      prev.map(i => (i.id === id ? { ...i, quantity } : i))
    )
  }

  const applyCoupon = async (code: string) => {
    setIsLoading(true)
    setError(null)
    try {
      // 模拟 API
      await new Promise(r => setTimeout(r, 500))
      if (code === 'SAVE10') {
        setCoupon(code)
        setDiscount(0.1)
      } else {
        throw new Error('无效的优惠码')
      }
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setIsLoading(false)
    }
  }

  const clearCart = () => {
    setItems([])
    setCoupon(null)
    setDiscount(0)
    setError(null)
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const total = subtotal * (1 - discount)

  return (
    <div className="cart-demo">
      <h4>useState 版本</h4>
      <div className="cart-items">
        {items.length === 0 ? (
          <p className="empty-cart">购物车是空的</p>
        ) : (
          items.map(item => (
            <div key={item.id} className="cart-item">
              <span>{item.name}</span>
              <span>¥{item.price}</span>
              <div className="quantity-controls">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
              </div>
              <button onClick={() => removeItem(item.id)} className="remove-btn">删除</button>
            </div>
          ))
        )}
      </div>
      <div className="cart-actions">
        <button onClick={() => addItem({ id: '1', name: 'React 指南', price: 99 })}>
          添加书籍
        </button>
        <button onClick={() => addItem({ id: '2', name: 'TypeScript 教程', price: 79 })}>
          添加教程
        </button>
        <button onClick={clearCart}>清空</button>
      </div>
      {coupon && <div className="coupon-applied">优惠码 {coupon} 已应用</div>}
      {error && <div className="cart-error">{error}</div>}
      <div className="cart-total">
        <span>小计: ¥{subtotal.toFixed(2)}</span>
        {discount > 0 && <span className="discount">-{discount * 100}%</span>}
        <strong>总计: ¥{total.toFixed(2)}</strong>
      </div>
      <div className="coupon-input">
        <input 
          placeholder="输入优惠码" 
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              applyCoupon(e.currentTarget.value)
            }
          }}
          disabled={isLoading}
        />
        <span className="coupon-hint">试试 SAVE10</span>
      </div>
    </div>
  )
}

// --- useReducer 版本 ---
interface CartState {
  items: CartItem[]
  isLoading: boolean
  error: string | null
  coupon: string | null
  discount: number
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: Omit<CartItem, 'quantity'> }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'APPLY_COUPON_START' }
  | { type: 'APPLY_COUPON_SUCCESS'; payload: { code: string; discount: number } }
  | { type: 'APPLY_COUPON_ERROR'; payload: string }
  | { type: 'CLEAR_CART' }

const initialCartState: CartState = {
  items: [],
  isLoading: false,
  error: null,
  coupon: null,
  discount: 0,
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.items.find(i => i.id === action.payload.id)
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            i.id === action.payload.id
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        }
      }
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: 1 }],
      }
    }
    
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(i => i.id !== action.payload),
      }
    
    case 'UPDATE_QUANTITY': {
      if (action.payload.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter(i => i.id !== action.payload.id),
        }
      }
      return {
        ...state,
        items: state.items.map(i =>
          i.id === action.payload.id
            ? { ...i, quantity: action.payload.quantity }
            : i
        ),
      }
    }
    
    case 'APPLY_COUPON_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      }
    
    case 'APPLY_COUPON_SUCCESS':
      return {
        ...state,
        isLoading: false,
        coupon: action.payload.code,
        discount: action.payload.discount,
      }
    
    case 'APPLY_COUPON_ERROR':
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      }
    
    case 'CLEAR_CART':
      return initialCartState
    
    default:
      return state
  }
}

function ShoppingCartWithReducer() {
  const [state, dispatch] = useReducer(cartReducer, initialCartState)

  const applyCoupon = async (code: string) => {
    dispatch({ type: 'APPLY_COUPON_START' })
    try {
      await new Promise(r => setTimeout(r, 500))
      if (code === 'SAVE10') {
        dispatch({
          type: 'APPLY_COUPON_SUCCESS',
          payload: { code, discount: 0.1 }
        })
      } else {
        throw new Error('无效的优惠码')
      }
    } catch (e) {
      dispatch({
        type: 'APPLY_COUPON_ERROR',
        payload: (e as Error).message
      })
    }
  }

  const subtotal = state.items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const total = subtotal * (1 - state.discount)

  return (
    <div className="cart-demo reducer-version">
      <h4>useReducer 版本</h4>
      <div className="cart-items">
        {state.items.length === 0 ? (
          <p className="empty-cart">购物车是空的</p>
        ) : (
          state.items.map(item => (
            <div key={item.id} className="cart-item">
              <span>{item.name}</span>
              <span>¥{item.price}</span>
              <div className="quantity-controls">
                <button onClick={() => dispatch({
                  type: 'UPDATE_QUANTITY',
                  payload: { id: item.id, quantity: item.quantity - 1 }
                })}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => dispatch({
                  type: 'UPDATE_QUANTITY',
                  payload: { id: item.id, quantity: item.quantity + 1 }
                })}>+</button>
              </div>
              <button 
                onClick={() => dispatch({ type: 'REMOVE_ITEM', payload: item.id })}
                className="remove-btn"
              >删除</button>
            </div>
          ))
        )}
      </div>
      <div className="cart-actions">
        <button onClick={() => dispatch({
          type: 'ADD_ITEM',
          payload: { id: '1', name: 'React 指南', price: 99 }
        })}>
          添加书籍
        </button>
        <button onClick={() => dispatch({
          type: 'ADD_ITEM',
          payload: { id: '2', name: 'TypeScript 教程', price: 79 }
        })}>
          添加教程
        </button>
        <button onClick={() => dispatch({ type: 'CLEAR_CART' })}>清空</button>
      </div>
      {state.coupon && <div className="coupon-applied">优惠码 {state.coupon} 已应用</div>}
      {state.error && <div className="cart-error">{state.error}</div>}
      <div className="cart-total">
        <span>小计: ¥{subtotal.toFixed(2)}</span>
        {state.discount > 0 && <span className="discount">-{state.discount * 100}%</span>}
        <strong>总计: ¥{total.toFixed(2)}</strong>
      </div>
      <div className="coupon-input">
        <input 
          placeholder="输入优惠码" 
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              applyCoupon(e.currentTarget.value)
            }
          }}
          disabled={state.isLoading}
        />
        <span className="coupon-hint">试试 SAVE10</span>
      </div>
    </div>
  )
}

function ComparisonDemo() {
  return (
    <div className="concept-box">
      <h3>🛒 实战对比：购物车</h3>
      <p className="demo-instruction">
        两个购物车功能完全相同，体验它们的使用。添加商品后输入优惠码 <code>SAVE10</code> 试试！
      </p>
      <div className="comparison-demos">
        <ShoppingCartWithState />
        <ShoppingCartWithReducer />
      </div>
      
      <div className="code-comparison-analysis">
        <h4>📊 代码对比分析</h4>
        <div className="analysis-table">
          <div className="analysis-row header">
            <div>维度</div>
            <div>useState</div>
            <div>useReducer</div>
          </div>
          <div className="analysis-row">
            <div>状态声明</div>
            <div>5 个独立的 useState</div>
            <div>1 个集中的 state 对象</div>
          </div>
          <div className="analysis-row">
            <div>更新逻辑</div>
            <div>分散在各个函数中</div>
            <div>集中在 reducer 函数</div>
          </div>
          <div className="analysis-row">
            <div>状态一致性</div>
            <div>需手动保证</div>
            <div>reducer 保证原子更新</div>
          </div>
          <div className="analysis-row">
            <div>可测试性</div>
            <div>需要渲染组件测试</div>
            <div>reducer 可独立单测</div>
          </div>
          <div className="analysis-row">
            <div>调试体验</div>
            <div>追踪多个状态变化</div>
            <div>追踪 action 序列</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 4. 何时选择 useReducer
// ============================================

function WhenToUseReducer() {
  return (
    <div className="concept-box">
      <h3>🎯 何时选择 useReducer？</h3>
      
      <div className="decision-flowchart">
        <h4>📋 决策流程图</h4>
        <div className="flowchart">
          <div className="flowchart-node start">开始：有状态需求</div>
          <div className="flowchart-arrow">↓</div>
          
          <div className="flowchart-decision">
            <span>状态是否只有 1-2 个简单值？</span>
          </div>
          <div className="flowchart-branch">
            <div className="branch-yes">
              <span className="branch-label">是</span>
              <div className="flowchart-arrow">↓</div>
              <div className="flowchart-node end useState">使用 useState</div>
            </div>
            <div className="branch-no">
              <span className="branch-label">否</span>
              <div className="flowchart-arrow">↓</div>
              <div className="flowchart-decision">
                <span>状态更新逻辑是否复杂？</span>
              </div>
            </div>
          </div>
          
          <div className="flowchart-branch sub">
            <div className="branch-yes">
              <span className="branch-label">是</span>
              <div className="flowchart-arrow">↓</div>
              <div className="flowchart-node end useReducer">使用 useReducer</div>
            </div>
            <div className="branch-no">
              <span className="branch-label">否</span>
              <div className="flowchart-arrow">↓</div>
              <div className="flowchart-decision">
                <span>是否需要单独测试逻辑？</span>
              </div>
            </div>
          </div>
          
          <div className="flowchart-branch sub-sub">
            <div className="branch-yes">
              <span className="branch-label">是</span>
              <div className="flowchart-arrow">↓</div>
              <div className="flowchart-node end useReducer">使用 useReducer</div>
            </div>
            <div className="branch-no">
              <span className="branch-label">否</span>
              <div className="flowchart-arrow">↓</div>
              <div className="flowchart-node end useState">使用 useState</div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="scenarios-grid">
        <div className="scenario-box use-reducer">
          <h4>✅ 适合 useReducer</h4>
          <ul>
            <li>
              <strong>多个相关状态</strong>
              <p>如表单字段、请求状态（loading/data/error）</p>
            </li>
            <li>
              <strong>复杂的状态转换</strong>
              <p>如状态机、工作流、游戏状态</p>
            </li>
            <li>
              <strong>下一状态依赖前一状态</strong>
              <p>如购物车、撤销/重做</p>
            </li>
            <li>
              <strong>需要可预测的状态更新</strong>
              <p>如需要调试、日志或时间旅行</p>
            </li>
            <li>
              <strong>状态逻辑需要复用或测试</strong>
              <p>reducer 函数可独立提取和测试</p>
            </li>
          </ul>
        </div>
        
        <div className="scenario-box use-state">
          <h4>✅ 适合 useState</h4>
          <ul>
            <li>
              <strong>独立的简单状态</strong>
              <p>如 isOpen、count、selectedId</p>
            </li>
            <li>
              <strong>状态更新逻辑简单</strong>
              <p>直接赋值或简单计算</p>
            </li>
            <li>
              <strong>不需要集中管理</strong>
              <p>各状态间无明显关联</p>
            </li>
            <li>
              <strong>快速原型开发</strong>
              <p>useState 更快更直观</p>
            </li>
            <li>
              <strong>状态只在一处更新</strong>
              <p>不需要复杂的动作类型</p>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="practical-examples">
        <h4>🏗️ 实际场景推荐</h4>
        <div className="examples-table">
          <div className="example-row">
            <div className="example-case">模态框开关</div>
            <div className="example-recommend useState">useState</div>
            <div className="example-reason">单一布尔值</div>
          </div>
          <div className="example-row">
            <div className="example-case">表单输入</div>
            <div className="example-recommend useState">useState</div>
            <div className="example-reason">简单受控组件</div>
          </div>
          <div className="example-row">
            <div className="example-case">复杂表单（多字段+验证）</div>
            <div className="example-recommend useReducer">useReducer</div>
            <div className="example-reason">多状态相互影响</div>
          </div>
          <div className="example-row">
            <div className="example-case">异步请求状态</div>
            <div className="example-recommend useReducer">useReducer</div>
            <div className="example-reason">loading/data/error 组合</div>
          </div>
          <div className="example-row">
            <div className="example-case">购物车</div>
            <div className="example-recommend useReducer">useReducer</div>
            <div className="example-reason">复杂的项目操作</div>
          </div>
          <div className="example-row">
            <div className="example-case">向导/步骤流程</div>
            <div className="example-recommend useReducer">useReducer</div>
            <div className="example-reason">状态机模式</div>
          </div>
          <div className="example-row">
            <div className="example-case">简单计数器</div>
            <div className="example-recommend useState">useState</div>
            <div className="example-reason">过于简单</div>
          </div>
          <div className="example-row">
            <div className="example-case">撤销/重做</div>
            <div className="example-recommend useReducer">useReducer</div>
            <div className="example-reason">需要历史记录</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 5. useReducer 高级模式
// ============================================

function AdvancedPatterns() {
  return (
    <div className="concept-box">
      <h3>🚀 useReducer 高级模式</h3>
      
      <div className="pattern-section">
        <h4>1️⃣ 延迟初始化</h4>
        <pre className="code-block">{`// 当初始状态计算开销大时使用
function createInitialState(userId: string) {
  // 复杂的初始化逻辑
  return {
    user: loadUserFromStorage(userId),
    preferences: loadPreferences(userId),
    // ...
  }
}

function UserProfile({ userId }) {
  // 第三个参数是初始化函数
  const [state, dispatch] = useReducer(
    reducer,
    userId,           // 传给初始化函数的参数
    createInitialState // 初始化函数
  )
  // ...
}`}</pre>
      </div>
      
      <div className="pattern-section">
        <h4>2️⃣ 与 Context 结合实现状态共享</h4>
        <pre className="code-block">{`// 创建 Context
const CartContext = createContext<{
  state: CartState
  dispatch: React.Dispatch<CartAction>
} | null>(null)

// Provider 组件
function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)
  
  return (
    <CartContext.Provider value={{ state, dispatch }}>
      {children}
    </CartContext.Provider>
  )
}

// 自定义 Hook
function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}

// 任何子组件中使用
function CartIcon() {
  const { state } = useCart()
  return <span>🛒 {state.items.length}</span>
}

function AddToCartButton({ product }) {
  const { dispatch } = useCart()
  return (
    <button onClick={() => dispatch({ 
      type: 'ADD_ITEM', 
      payload: product 
    })}>
      Add to Cart
    </button>
  )
}`}</pre>
      </div>
      
      <div className="pattern-section">
        <h4>3️⃣ Action Creator 模式</h4>
        <pre className="code-block">{`// 定义 action creators
const CartActions = {
  addItem: (item: CartItem) => ({
    type: 'ADD_ITEM' as const,
    payload: item
  }),
  removeItem: (id: string) => ({
    type: 'REMOVE_ITEM' as const,
    payload: id
  }),
  updateQuantity: (id: string, quantity: number) => ({
    type: 'UPDATE_QUANTITY' as const,
    payload: { id, quantity }
  }),
  clear: () => ({
    type: 'CLEAR_CART' as const
  })
}

// 使用时更清晰
dispatch(CartActions.addItem(product))
dispatch(CartActions.updateQuantity('123', 5))
dispatch(CartActions.clear())`}</pre>
      </div>
      
      <div className="pattern-section">
        <h4>4️⃣ 中间件模式（日志、持久化）</h4>
        <pre className="code-block">{`// 增强 reducer 添加日志
function withLogger<S, A>(reducer: (s: S, a: A) => S) {
  return (state: S, action: A): S => {
    console.group('Action:', action)
    console.log('Previous State:', state)
    const nextState = reducer(state, action)
    console.log('Next State:', nextState)
    console.groupEnd()
    return nextState
  }
}

// 增强 reducer 添加持久化
function withPersistence<S, A>(
  reducer: (s: S, a: A) => S,
  key: string
) {
  return (state: S, action: A): S => {
    const nextState = reducer(state, action)
    localStorage.setItem(key, JSON.stringify(nextState))
    return nextState
  }
}

// 组合使用
const enhancedReducer = withLogger(
  withPersistence(cartReducer, 'cart')
)`}</pre>
      </div>
    </div>
  )
}

// ============================================
// 主组件
// ============================================

export default function UseReducerVsUseState() {
  return (
    <div className="lesson-container">
      <h2>复杂状态逻辑：useReducer vs useState</h2>
      <p className="lesson-intro">
        了解何时从 useState 升级到 useReducer，
        以及如何用 useReducer 优雅地管理复杂状态。
      </p>
      
      <UseStateLimitations />
      <UseReducerConcepts />
      <ComparisonDemo />
      <WhenToUseReducer />
      <AdvancedPatterns />
      
      <div className="lesson-summary">
        <h3>📚 本课小结</h3>
        <div className="summary-content">
          <div className="summary-item">
            <strong>useState 局限</strong>
            <span>多状态分散、转换逻辑散落、难测试</span>
          </div>
          <div className="summary-item">
            <strong>useReducer 优势</strong>
            <span>集中管理、原子更新、可预测、可测试</span>
          </div>
          <div className="summary-item">
            <strong>选择 useReducer</strong>
            <span>多相关状态、复杂转换、需要测试时</span>
          </div>
          <div className="summary-item">
            <strong>选择 useState</strong>
            <span>简单独立状态、直接更新、快速开发</span>
          </div>
          <div className="summary-item">
            <strong>高级模式</strong>
            <span>延迟初始化、Context 结合、中间件</span>
          </div>
        </div>
      </div>
      
      <div className="next-lesson-hint">
        <p>
          🚀 下一课我们将学习如何结合 useReducer 和 Context 实现全局状态管理！
        </p>
      </div>
    </div>
  )
}

export { UseReducerVsUseState as Lesson13_UseReducerVsUseState }
