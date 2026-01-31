/**
 * Lesson 15: 手动性能优化 - React.memo, useMemo, useCallback
 * 
 * 本课程讲解：
 * 1. 为什么需要手动优化
 * 2. React.memo 的正确使用
 * 3. useMemo 的正确使用
 * 4. useCallback 的正确使用
 * 5. 常见误区与反模式
 * 6. 优化决策流程图
 */

import { 
  useState, 
  useMemo, 
  useCallback, 
  memo
} from 'react'

// ============================================
// 1. 为什么需要手动优化
// ============================================

function WhyOptimize() {
  return (
    <div className="concept-box">
      <h3>🤔 为什么需要手动优化？</h3>
      
      <div className="optimization-intro">
        <p>
          React 的默认行为是：<strong>当父组件重渲染时，所有子组件都会重渲染</strong>，
          即使子组件的 props 没有变化。这在大多数情况下是可以接受的，
          但在某些场景下会导致性能问题。
        </p>
      </div>
      
      <div className="when-to-optimize">
        <h4>⏰ 什么时候需要优化？</h4>
        <div className="optimize-scenarios">
          <div className="scenario yes">
            <h5>✅ 需要优化</h5>
            <ul>
              <li>渲染大型列表（几百/几千条）</li>
              <li>复杂的计算（排序、过滤大数据）</li>
              <li>频繁更新的父组件（如动画、拖拽）</li>
              <li>子组件渲染成本高（图表、编辑器）</li>
              <li>用户可感知的卡顿</li>
            </ul>
          </div>
          <div className="scenario no">
            <h5>❌ 不需要优化</h5>
            <ul>
              <li>简单的组件树</li>
              <li>不频繁的更新</li>
              <li>没有性能问题的情况</li>
              <li>过早优化（premature optimization）</li>
              <li>优化带来的复杂度超过收益</li>
            </ul>
          </div>
        </div>
      </div>
      
      <div className="golden-rule">
        <h4>🏆 黄金法则</h4>
        <blockquote>
          "先测量，再优化。没有性能问题就不要优化。"
          <br />
          <span className="quote-author">— React 团队</span>
        </blockquote>
      </div>
    </div>
  )
}

// ============================================
// 2. React.memo 详解
// ============================================

function ReactMemoGuide() {
  return (
    <div className="concept-box">
      <h3>🛡️ React.memo - 组件级别缓存</h3>
      
      <div className="api-definition">
        <h4>📖 定义</h4>
        <p>
          <code>React.memo</code> 是一个高阶组件，它会对组件的 props 进行浅比较。
          如果 props 没有变化，则跳过重渲染，直接复用上次的渲染结果。
        </p>
      </div>
      
      <div className="basic-syntax">
        <h4>📝 基本语法</h4>
        <pre className="code-block">{`// 基本用法
const MyComponent = memo(function MyComponent({ name, count }) {
  console.log('MyComponent 渲染')
  return <div>{name}: {count}</div>
})

// 带自定义比较函数
const MyComponent = memo(
  function MyComponent({ user }) {
    return <div>{user.name}</div>
  },
  // 自定义比较：只比较 user.id
  (prevProps, nextProps) => prevProps.user.id === nextProps.user.id
)`}</pre>
      </div>
      
      <div className="correct-usage">
        <h4>✅ 正确使用场景</h4>
        <div className="usage-grid">
          <div className="usage-item">
            <span className="usage-icon">📋</span>
            <strong>列表项组件</strong>
            <pre className="code-block small">{`// ✅ 列表项使用 memo
const ListItem = memo(function ListItem({ 
  item, 
  onSelect 
}) {
  return (
    <li onClick={() => onSelect(item.id)}>
      {item.name}
    </li>
  )
})

function List({ items, onSelect }) {
  return (
    <ul>
      {items.map(item => (
        <ListItem 
          key={item.id} 
          item={item} 
          onSelect={onSelect} 
        />
      ))}
    </ul>
  )
}`}</pre>
          </div>
          
          <div className="usage-item">
            <span className="usage-icon">📊</span>
            <strong>重型子组件</strong>
            <pre className="code-block small">{`// ✅ 渲染成本高的组件
const ExpensiveChart = memo(function ExpensiveChart({ 
  data 
}) {
  // 复杂的图表渲染逻辑
  return <canvas>{/* ... */}</canvas>
})

function Dashboard() {
  const [filter, setFilter] = useState('')
  const chartData = useChartData()
  
  return (
    <div>
      <input onChange={e => setFilter(e.target.value)} />
      {/* filter 变化不会导致 Chart 重渲染 */}
      <ExpensiveChart data={chartData} />
    </div>
  )
}`}</pre>
          </div>
        </div>
      </div>
      
      <div className="wrong-usage">
        <h4>❌ 错误使用场景</h4>
        <pre className="code-block">{`// ❌ 错误：每次都传新的对象/函数引用
function Parent() {
  return (
    <MemoizedChild
      // ❌ 每次渲染创建新对象，memo 失效
      style={{ color: 'red' }}
      // ❌ 每次渲染创建新函数，memo 失效
      onClick={() => console.log('click')}
      // ❌ 每次渲染创建新数组，memo 失效
      items={[1, 2, 3]}
    />
  )
}

// ✅ 正确：保持引用稳定
function Parent() {
  // 使用 useMemo 稳定对象引用
  const style = useMemo(() => ({ color: 'red' }), [])
  // 使用 useCallback 稳定函数引用
  const onClick = useCallback(() => console.log('click'), [])
  // 常量提升到组件外部
  const items = [1, 2, 3] // 或使用 useMemo
  
  return (
    <MemoizedChild style={style} onClick={onClick} items={items} />
  )
}`}</pre>
      </div>
    </div>
  )
}

// ============================================
// 3. useMemo 详解
// ============================================

function UseMemoGuide() {
  return (
    <div className="concept-box">
      <h3>🧮 useMemo - 计算结果缓存</h3>
      
      <div className="api-definition">
        <h4>📖 定义</h4>
        <p>
          <code>useMemo</code> 缓存一个<strong>计算结果</strong>，
          只有当依赖项变化时才重新计算。用于避免每次渲染都进行昂贵的计算。
        </p>
        <pre className="code-block">{`const memoizedValue = useMemo(
  () => computeExpensiveValue(a, b), 
  [a, b]  // 依赖项
)`}</pre>
      </div>
      
      <div className="correct-usage">
        <h4>✅ 正确使用场景</h4>
        
        <div className="usage-section">
          <h5>场景 1：昂贵的计算</h5>
          <pre className="code-block">{`function ProductList({ products, searchTerm, sortBy }) {
  // ✅ 过滤和排序是 O(n log n) 操作
  const filteredAndSorted = useMemo(() => {
    console.log('重新计算过滤和排序')
    return products
      .filter(p => p.name.includes(searchTerm))
      .sort((a, b) => a[sortBy] - b[sortBy])
  }, [products, searchTerm, sortBy])
  
  return (
    <ul>
      {filteredAndSorted.map(p => <li key={p.id}>{p.name}</li>)}
    </ul>
  )
}`}</pre>
        </div>
        
        <div className="usage-section">
          <h5>场景 2：稳定引用（配合 memo）</h5>
          <pre className="code-block">{`function Parent() {
  const [count, setCount] = useState(0)
  
  // ✅ 稳定对象引用，避免 MemoizedChild 重渲染
  const config = useMemo(() => ({
    theme: 'dark',
    language: 'zh-CN'
  }), [])  // 空依赖 = 只创建一次
  
  return (
    <>
      <button onClick={() => setCount(c => c + 1)}>{count}</button>
      <MemoizedChild config={config} />
    </>
  )
}`}</pre>
        </div>
        
        <div className="usage-section">
          <h5>场景 3：避免重复创建子元素</h5>
          <pre className="code-block">{`function TabPanel({ activeTab }) {
  // ✅ 复杂子树只创建一次
  const expensiveContent = useMemo(() => (
    <div>
      <ComplexChart />
      <DataGrid rows={1000} />
      <RichTextEditor />
    </div>
  ), [])
  
  return activeTab === 'data' ? expensiveContent : <Settings />
}`}</pre>
        </div>
      </div>
      
      <div className="wrong-usage">
        <h4>❌ 不需要 useMemo 的情况</h4>
        <pre className="code-block">{`// ❌ 简单计算，不需要 memo
const doubleCount = useMemo(() => count * 2, [count])
// ✅ 直接计算即可
const doubleCount = count * 2

// ❌ 创建简单对象，没有 memo 的子组件
const style = useMemo(() => ({ color: 'red' }), [])
return <div style={style}>Hello</div>  // div 不是 memo 组件
// ✅ 直接写
return <div style={{ color: 'red' }}>Hello</div>

// ❌ 原始值，本身就会被正确比较
const name = useMemo(() => \`Hello \${firstName}\`, [firstName])
// ✅ 直接写
const name = \`Hello \${firstName}\``}</pre>
      </div>
    </div>
  )
}

// ============================================
// 4. useCallback 详解
// ============================================

function UseCallbackGuide() {
  return (
    <div className="concept-box">
      <h3>🎯 useCallback - 函数引用缓存</h3>
      
      <div className="api-definition">
        <h4>📖 定义</h4>
        <p>
          <code>useCallback</code> 缓存一个<strong>函数定义</strong>，
          返回一个稳定的函数引用。本质上等价于 <code>useMemo(() =&gt; fn, deps)</code>。
        </p>
        <pre className="code-block">{`const memoizedCallback = useCallback(
  () => doSomething(a, b),
  [a, b]  // 依赖项
)`}</pre>
      </div>
      
      <div className="correct-usage">
        <h4>✅ 正确使用场景</h4>
        
        <div className="usage-section">
          <h5>场景 1：传给 memo 组件的回调</h5>
          <pre className="code-block">{`function TodoList() {
  const [todos, setTodos] = useState([])
  
  // ✅ 稳定引用，TodoItem 不会因为 TodoList 重渲染而重渲染
  const handleDelete = useCallback((id: number) => {
    setTodos(prev => prev.filter(t => t.id !== id))
  }, [])  // 使用函数式更新，无需依赖 todos
  
  const handleToggle = useCallback((id: number) => {
    setTodos(prev => prev.map(t => 
      t.id === id ? { ...t, done: !t.done } : t
    ))
  }, [])
  
  return (
    <ul>
      {todos.map(todo => (
        <TodoItem 
          key={todo.id}
          todo={todo}
          onDelete={handleDelete}
          onToggle={handleToggle}
        />
      ))}
    </ul>
  )
}

const TodoItem = memo(function TodoItem({ todo, onDelete, onToggle }) {
  return (
    <li>
      <input 
        type="checkbox" 
        checked={todo.done} 
        onChange={() => onToggle(todo.id)} 
      />
      {todo.text}
      <button onClick={() => onDelete(todo.id)}>删除</button>
    </li>
  )
})`}</pre>
        </div>
        
        <div className="usage-section">
          <h5>场景 2：作为 useEffect 的依赖</h5>
          <pre className="code-block">{`function SearchComponent({ query }) {
  // ✅ 稳定函数引用，避免 useEffect 无限循环
  const fetchResults = useCallback(async () => {
    const response = await fetch(\`/api/search?q=\${query}\`)
    return response.json()
  }, [query])
  
  useEffect(() => {
    fetchResults().then(setResults)
  }, [fetchResults])  // fetchResults 只在 query 变化时更新
  
  // ...
}`}</pre>
        </div>
        
        <div className="usage-section">
          <h5>场景 3：作为其他 Hook 的依赖</h5>
          <pre className="code-block">{`function useDebounce(callback, delay) {
  // callback 需要是稳定引用
  useEffect(() => {
    const timer = setTimeout(callback, delay)
    return () => clearTimeout(timer)
  }, [callback, delay])
}

function Search() {
  const [query, setQuery] = useState('')
  
  // ✅ 稳定引用传给自定义 Hook
  const search = useCallback(() => {
    fetchSearchResults(query)
  }, [query])
  
  useDebounce(search, 300)
}`}</pre>
        </div>
      </div>
      
      <div className="wrong-usage">
        <h4>❌ 不需要 useCallback 的情况</h4>
        <pre className="code-block">{`// ❌ 传给非 memo 组件，没有意义
function Parent() {
  const handleClick = useCallback(() => {
    console.log('clicked')
  }, [])
  
  // div 不是 memo 组件，每次父组件渲染它都会渲染
  return <div onClick={handleClick}>Click me</div>
}
// ✅ 直接写
return <div onClick={() => console.log('clicked')}>Click me</div>

// ❌ 函数不作为依赖项
function Component() {
  const calculate = useCallback(() => {
    // 这个函数只在组件内部调用
    return a + b
  }, [a, b])
  
  return <div>{calculate()}</div>
}
// ✅ 直接定义
const calculate = () => a + b
return <div>{calculate()}</div>`}</pre>
      </div>
    </div>
  )
}

// ============================================
// 5. 实战演示
// ============================================

function PracticalDemo() {
  const [count, setCount] = useState(0)
  const [items] = useState(['Item A', 'Item B', 'Item C', 'Item D', 'Item E'])
  
  // 演示 useMemo
  const expensiveCalculation = useMemo(() => {
    let result = 0
    for (let i = 0; i < 1000000; i++) {
      result += Math.sqrt(i)
    }
    return result.toFixed(2)
  }, []) // 空依赖，只计算一次
  
  // 演示 useCallback
  const handleItemClick = useCallback((item: string) => {
    console.log('Clicked:', item)
  }, [])
  
  return (
    <div className="concept-box">
      <h3>🔬 实战演示</h3>
      
      <div className="demo-section">
        <h4>计数器（触发父组件重渲染）</h4>
        <div className="counter-demo">
          <button onClick={() => setCount(c => c + 1)}>
            Count: {count}
          </button>
          <span className="demo-hint">点击按钮，观察下面组件是否重渲染</span>
        </div>
      </div>
      
      <div className="demo-section">
        <h4>useMemo 演示</h4>
        <p className="demo-result">
          昂贵计算结果（只计算一次）: <strong>{expensiveCalculation}</strong>
        </p>
      </div>
      
      <div className="demo-section">
        <h4>React.memo + useCallback 演示</h4>
        <div className="items-grid">
          {items.map(item => (
            <MemoizedClickableItem 
              key={item} 
              label={item}
              onClick={handleItemClick}
            />
          ))}
        </div>
        <p className="demo-hint">
          ✅ memo + useCallback：点击计数器，这些项目不会重渲染
        </p>
      </div>
      
      <div className="demo-section">
        <h4>对比：没有优化的版本</h4>
        <div className="items-grid">
          {items.map(item => (
            <ClickableItem 
              key={item} 
              label={item}
              onClick={(i) => console.log('Clicked:', i)}
            />
          ))}
        </div>
        <p className="demo-hint warning">
          ❌ 无优化：点击计数器，这些项目每次都会重渲染
        </p>
      </div>
    </div>
  )
}

// 普通组件
function ClickableItem({ label, onClick }: { label: string; onClick: (label: string) => void }) {
  console.log(`ClickableItem ${label} 渲染`)
  return (
    <button className="clickable-item" onClick={() => onClick(label)}>
      {label}
    </button>
  )
}

// Memoized 组件
const MemoizedClickableItem = memo(function MemoizedClickableItem({ 
  label, 
  onClick 
}: { 
  label: string
  onClick: (label: string) => void 
}) {
  console.log(`MemoizedClickableItem ${label} 渲染`)
  return (
    <button className="clickable-item memoized" onClick={() => onClick(label)}>
      {label} ✓
    </button>
  )
})

// ============================================
// 6. 常见误区
// ============================================

function CommonMistakes() {
  return (
    <div className="concept-box">
      <h3>⚠️ 常见误区与反模式</h3>
      
      <div className="mistakes-list">
        <div className="mistake-item">
          <div className="mistake-header">
            <span className="mistake-num">误区 1</span>
            <strong>过度优化</strong>
          </div>
          <div className="mistake-content">
            <pre className="code-block">{`// ❌ 给每个组件都加 memo
const Button = memo(({ onClick, children }) => (
  <button onClick={onClick}>{children}</button>
))

// ❌ 给每个值都加 useMemo
const doubled = useMemo(() => count * 2, [count])

// ❌ 给每个函数都加 useCallback
const handleClick = useCallback(() => setOpen(true), [])`}</pre>
            <p className="mistake-reason">
              <strong>问题</strong>：增加代码复杂度，memo/useMemo/useCallback 本身有开销。
              <br />
              <strong>原则</strong>：只在有明确性能问题时优化。
            </p>
          </div>
        </div>
        
        <div className="mistake-item">
          <div className="mistake-header">
            <span className="mistake-num">误区 2</span>
            <strong>memo 了但 props 不稳定</strong>
          </div>
          <div className="mistake-content">
            <pre className="code-block">{`// ❌ memo 无效，因为每次都传新的对象和函数
const MemoChild = memo(Child)

function Parent() {
  return (
    <MemoChild
      config={{ theme: 'dark' }}  // ❌ 新对象
      onSave={() => save()}        // ❌ 新函数
      items={data.filter(x => x.active)}  // ❌ 新数组
    />
  )
}`}</pre>
            <p className="mistake-reason">
              <strong>问题</strong>：memo 组件每次都收到"新"的 props，永远不会跳过渲染。
              <br />
              <strong>解决</strong>：用 useMemo/useCallback 稳定这些引用。
            </p>
          </div>
        </div>
        
        <div className="mistake-item">
          <div className="mistake-header">
            <span className="mistake-num">误区 3</span>
            <strong>依赖项遗漏或多余</strong>
          </div>
          <div className="mistake-content">
            <pre className="code-block">{`// ❌ 遗漏依赖项导致闭包陷阱
const handleSubmit = useCallback(() => {
  submitForm(formData)  // formData 会是旧值！
}, [])  // 缺少 formData

// ❌ 多余依赖导致频繁重建
const filteredList = useMemo(() => {
  return items.filter(i => i.active)
}, [items, selectedId])  // selectedId 与计算无关`}</pre>
            <p className="mistake-reason">
              <strong>解决</strong>：使用 ESLint 的 exhaustive-deps 规则，仔细检查每个依赖。
            </p>
          </div>
        </div>
        
        <div className="mistake-item">
          <div className="mistake-header">
            <span className="mistake-num">误区 4</span>
            <strong>在错误的层级优化</strong>
          </div>
          <div className="mistake-content">
            <pre className="code-block">{`// ❌ 在最外层组件 memo，但它本身就是最常重渲染的
const App = memo(function App() {
  const [state, setState] = useState(...)
  return <div>...</div>
})

// ✅ 应该 memo 的是子组件，特别是那些不需要跟随父组件更新的
function App() {
  const [state, setState] = useState(...)
  return (
    <div>
      <FrequentlyUpdating state={state} />
      <MemoizedSidebar />  {/* 这个不需要频繁更新 */}
    </div>
  )
}`}</pre>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 7. 决策流程图
// ============================================

function DecisionFlowchart() {
  return (
    <div className="concept-box">
      <h3>🗺️ 优化决策流程图</h3>
      
      <div className="flowchart">
        <div className="flow-step start">
          <span className="step-content">发现性能问题？</span>
        </div>
        
        <div className="flow-arrow">↓</div>
        
        <div className="flow-branch">
          <div className="branch-yes">
            <span className="branch-label">是</span>
            <div className="flow-step">用 DevTools 分析</div>
          </div>
          <div className="branch-no">
            <span className="branch-label">否</span>
            <div className="flow-step end">不需要优化 ✅</div>
          </div>
        </div>
        
        <div className="flow-arrow left">↓</div>
        
        <div className="flow-step question">
          <span className="step-content">问题类型？</span>
        </div>
        
        <div className="flow-options">
          <div className="flow-option">
            <span className="option-label">组件重复渲染</span>
            <div className="flow-step action">
              <span>1. 用 React.memo 包裹组件</span>
              <span>2. 用 useCallback 稳定回调</span>
              <span>3. 用 useMemo 稳定对象</span>
            </div>
          </div>
          
          <div className="flow-option">
            <span className="option-label">昂贵计算</span>
            <div className="flow-step action">
              <span>用 useMemo 缓存结果</span>
            </div>
          </div>
          
          <div className="flow-option">
            <span className="option-label">Context 导致</span>
            <div className="flow-step action">
              <span>1. 拆分 Context</span>
              <span>2. 分离 state/dispatch</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="quick-reference">
        <h4>📋 快速参考表</h4>
        <table className="reference-table">
          <thead>
            <tr>
              <th>工具</th>
              <th>用途</th>
              <th>使用条件</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>React.memo</code></td>
              <td>跳过组件重渲染</td>
              <td>子组件渲染成本高 + props 可能不变</td>
            </tr>
            <tr>
              <td><code>useMemo</code></td>
              <td>缓存计算结果/对象</td>
              <td>计算昂贵 或 需要稳定引用给 memo 组件</td>
            </tr>
            <tr>
              <td><code>useCallback</code></td>
              <td>缓存函数引用</td>
              <td>函数传给 memo 组件 或 作为 effect 依赖</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ============================================
// 8. 总结
// ============================================

function Summary() {
  return (
    <div className="lesson-summary">
      <h3>📚 本课小结</h3>
      <div className="summary-content">
        <div className="summary-item">
          <strong>React.memo</strong>
          <span>包裹组件，props 不变则跳过渲染</span>
        </div>
        <div className="summary-item">
          <strong>useMemo</strong>
          <span>缓存计算结果或稳定对象引用</span>
        </div>
        <div className="summary-item">
          <strong>useCallback</strong>
          <span>缓存函数引用，常与 memo 配合</span>
        </div>
        <div className="summary-item">
          <strong>黄金法则</strong>
          <span>先测量再优化，过早优化是万恶之源</span>
        </div>
        <div className="summary-item">
          <strong>配合使用</strong>
          <span>memo 组件 + useCallback/useMemo props</span>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 主组件
// ============================================

export default function ManualOptimizationGuide() {
  return (
    <div className="lesson-container">
      <h2>手动性能优化：memo, useMemo, useCallback</h2>
      <p className="lesson-intro">
        深入理解 React 手动性能优化三剑客的正确使用场景，
        避免过度优化和常见误区。
      </p>
      
      <WhyOptimize />
      <ReactMemoGuide />
      <UseMemoGuide />
      <UseCallbackGuide />
      <PracticalDemo />
      <CommonMistakes />
      <DecisionFlowchart />
      <Summary />
      
      <div className="next-lesson-hint">
        <p>
          🚀 下一课我们将学习自定义 Hook 的设计模式与最佳实践！
        </p>
      </div>
    </div>
  )
}

export { ManualOptimizationGuide as Lesson15_ManualOptimizationGuide }
