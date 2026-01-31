/**
 * Lesson 12: React Compiler 迁移策略与影响分析
 * 
 * 本课程讲解：
 * 1. 对现有代码的影响评估
 * 2. 兼容与不兼容的代码模式
 * 3. 现有优化代码的处理
 * 4. 渐进式迁移策略
 * 5. 诊断与调试工具
 * 6. 最佳实践与注意事项
 */

// ============================================
// 1. 影响评估概览
// ============================================

function ImpactOverview() {
  return (
    <div className="concept-box">
      <h3>📊 对现有代码库的影响评估</h3>
      
      <div className="impact-summary">
        <div className="impact-card good">
          <div className="impact-icon">✅</div>
          <div className="impact-content">
            <h4>好消息</h4>
            <ul>
              <li>遵循 React 规则的代码无需修改</li>
              <li>现有的 useMemo/useCallback 仍然有效</li>
              <li>可以逐步、渐进式地采用</li>
              <li>编译器会跳过无法处理的代码</li>
            </ul>
          </div>
        </div>
        
        <div className="impact-card caution">
          <div className="impact-icon">⚠️</div>
          <div className="impact-content">
            <h4>需要注意</h4>
            <ul>
              <li>违反 React 规则的代码需要修复</li>
              <li>某些"hack"模式可能不再工作</li>
              <li>需要配置构建工具</li>
              <li>调试体验可能略有不同</li>
            </ul>
          </div>
        </div>
      </div>
      
      <div className="compatibility-meter">
        <h4>🎯 典型代码库兼容性预估</h4>
        <div className="meter-visual">
          <div className="meter-bar">
            <div className="meter-segment compatible" style={{width: '85%'}}>
              <span>85% 直接兼容</span>
            </div>
            <div className="meter-segment minor" style={{width: '12%'}}>
              <span>12%</span>
            </div>
            <div className="meter-segment breaking" style={{width: '3%'}}>
              <span>3%</span>
            </div>
          </div>
          <div className="meter-legend">
            <span className="legend-item compatible">直接兼容</span>
            <span className="legend-item minor">小幅调整</span>
            <span className="legend-item breaking">需要重构</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 2. 兼容的代码模式
// ============================================

function CompatiblePatterns() {
  return (
    <div className="concept-box">
      <h3>✅ 完全兼容的代码模式</h3>
      
      <div className="pattern-grid">
        <div className="pattern-card compatible">
          <h4>纯组件</h4>
          <pre className="code-block">{`// ✅ 完美兼容
function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>
}

function UserList({ users }) {
  return (
    <ul>
      {users.map(u => (
        <li key={u.id}>{u.name}</li>
      ))}
    </ul>
  )
}`}</pre>
        </div>
        
        <div className="pattern-card compatible">
          <h4>标准 Hooks 使用</h4>
          <pre className="code-block">{`// ✅ 完美兼容
function Counter() {
  const [count, setCount] = useState(0)
  
  useEffect(() => {
    document.title = \`Count: \${count}\`
  }, [count])
  
  return (
    <button onClick={() => setCount(c => c + 1)}>
      {count}
    </button>
  )
}`}</pre>
        </div>
        
        <div className="pattern-card compatible">
          <h4>现有的 useMemo/useCallback</h4>
          <pre className="code-block">{`// ✅ 完美兼容（编译器会优化或保留）
function ExpensiveList({ items, filter }) {
  const filtered = useMemo(
    () => items.filter(filter),
    [items, filter]
  )
  
  const handleClick = useCallback(
    (id) => console.log(id),
    []
  )
  
  return <List items={filtered} onClick={handleClick} />
}`}</pre>
          <p className="pattern-note">
            💡 编译器会分析这些调用，可能会保留、优化或简化它们
          </p>
        </div>
        
        <div className="pattern-card compatible">
          <h4>Context 使用</h4>
          <pre className="code-block">{`// ✅ 完美兼容
function ThemeButton() {
  const theme = useContext(ThemeContext)
  
  return (
    <button style={{ 
      background: theme.primary 
    }}>
      Themed Button
    </button>
  )
}`}</pre>
        </div>
        
        <div className="pattern-card compatible">
          <h4>自定义 Hooks</h4>
          <pre className="code-block">{`// ✅ 完美兼容
function useWindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  })
  
  useEffect(() => {
    const handler = () => setSize({
      width: window.innerWidth,
      height: window.innerHeight
    })
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  
  return size
}`}</pre>
        </div>
        
        <div className="pattern-card compatible">
          <h4>Ref 操作</h4>
          <pre className="code-block">{`// ✅ 完美兼容
function TextInput() {
  const inputRef = useRef(null)
  
  const focus = () => {
    inputRef.current?.focus()
  }
  
  return (
    <>
      <input ref={inputRef} />
      <button onClick={focus}>Focus</button>
    </>
  )
}`}</pre>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 3. 不兼容的代码模式
// ============================================

function IncompatiblePatterns() {
  return (
    <div className="concept-box">
      <h3>❌ 需要修复的代码模式</h3>
      
      <div className="incompatible-section">
        <div className="violation-card">
          <div className="violation-header">
            <span className="violation-num">1</span>
            <h4>渲染期间的副作用</h4>
          </div>
          
          <div className="code-comparison">
            <div className="code-bad">
              <h5>❌ 问题代码</h5>
              <pre className="code-block">{`function BadComponent({ data }) {
  // 🔴 渲染期间修改外部变量
  globalCounter++
  
  // 🔴 渲染期间修改 DOM
  document.title = data.title
  
  // 🔴 渲染期间发送请求
  fetch('/api/log', { body: data })
  
  return <div>{data.content}</div>
}`}</pre>
            </div>
            
            <div className="code-good">
              <h5>✅ 修复方案</h5>
              <pre className="code-block">{`function GoodComponent({ data }) {
  // ✅ 使用 useEffect 处理副作用
  useEffect(() => {
    document.title = data.title
  }, [data.title])
  
  useEffect(() => {
    fetch('/api/log', { body: data })
  }, [data])
  
  return <div>{data.content}</div>
}`}</pre>
            </div>
          </div>
        </div>
        
        <div className="violation-card">
          <div className="violation-header">
            <span className="violation-num">2</span>
            <h4>直接修改 Props 或 State</h4>
          </div>
          
          <div className="code-comparison">
            <div className="code-bad">
              <h5>❌ 问题代码</h5>
              <pre className="code-block">{`function BadList({ items }) {
  // 🔴 直接修改 props
  items.push({ id: 'new', name: 'New Item' })
  
  // 🔴 直接 sort 会修改原数组
  items.sort((a, b) => a.name.localeCompare(b.name))
  
  return items.map(item => 
    <div key={item.id}>{item.name}</div>
  )
}`}</pre>
            </div>
            
            <div className="code-good">
              <h5>✅ 修复方案</h5>
              <pre className="code-block">{`function GoodList({ items }) {
  // ✅ 创建新数组，不修改原始数据
  const sortedItems = [...items]
    .sort((a, b) => a.name.localeCompare(b.name))
  
  // ✅ 如果需要添加，在状态更新中处理
  // 而不是在渲染期间
  
  return sortedItems.map(item => 
    <div key={item.id}>{item.name}</div>
  )
}`}</pre>
            </div>
          </div>
        </div>
        
        <div className="violation-card">
          <div className="violation-header">
            <span className="violation-num">3</span>
            <h4>条件调用 Hooks</h4>
          </div>
          
          <div className="code-comparison">
            <div className="code-bad">
              <h5>❌ 问题代码</h5>
              <pre className="code-block">{`function BadConditional({ shouldFetch }) {
  // 🔴 条件调用 Hook
  if (shouldFetch) {
    const [data, setData] = useState(null)
    useEffect(() => {
      fetchData().then(setData)
    }, [])
  }
  
  // 🔴 循环中调用 Hook
  for (let i = 0; i < 3; i++) {
    const [val] = useState(i)
  }
}`}</pre>
            </div>
            
            <div className="code-good">
              <h5>✅ 修复方案</h5>
              <pre className="code-block">{`function GoodConditional({ shouldFetch }) {
  // ✅ Hook 始终调用
  const [data, setData] = useState(null)
  
  useEffect(() => {
    // ✅ 条件逻辑在 Hook 内部
    if (shouldFetch) {
      fetchData().then(setData)
    }
  }, [shouldFetch])
  
  // ✅ 对于多个值，使用数组或对象
  const [values] = useState([0, 1, 2])
}`}</pre>
            </div>
          </div>
        </div>
        
        <div className="violation-card">
          <div className="violation-header">
            <span className="violation-num">4</span>
            <h4>依赖渲染时的随机值</h4>
          </div>
          
          <div className="code-comparison">
            <div className="code-bad">
              <h5>❌ 问题代码</h5>
              <pre className="code-block">{`function BadRandom() {
  // 🔴 每次渲染产生不同结果
  const id = Math.random().toString(36)
  const timestamp = Date.now()
  
  return (
    <div id={id}>
      Created at: {timestamp}
    </div>
  )
}`}</pre>
            </div>
            
            <div className="code-good">
              <h5>✅ 修复方案</h5>
              <pre className="code-block">{`function GoodRandom() {
  // ✅ 使用 useState 保持稳定
  const [id] = useState(() => 
    Math.random().toString(36)
  )
  
  // ✅ 使用 useRef 存储初始时间
  const timestampRef = useRef(Date.now())
  
  return (
    <div id={id}>
      Created at: {timestampRef.current}
    </div>
  )
}`}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 4. 现有优化代码的处理
// ============================================

function ExistingOptimizations() {
  return (
    <div className="concept-box">
      <h3>🔄 现有 useMemo/useCallback 会怎样？</h3>
      
      <div className="existing-handling">
        <div className="handling-scenario">
          <h4>场景 1：保留有效的优化</h4>
          <div className="scenario-content">
            <pre className="code-block">{`// 你的代码
const expensiveValue = useMemo(
  () => heavyComputation(data),
  [data]
)

// 编译器：保留这个优化
// 因为依赖声明正确，优化有意义`}</pre>
            <p className="scenario-result">
              ✅ <strong>结果</strong>：编译器识别到这是有意义的优化，会保留
            </p>
          </div>
        </div>
        
        <div className="handling-scenario">
          <h4>场景 2：简化冗余的优化</h4>
          <div className="scenario-content">
            <pre className="code-block">{`// 你的代码
const doubled = useMemo(() => count * 2, [count])

// 编译器内部处理后（概念上）：
// 这个计算太简单了，useMemo 的开销可能比计算本身还大
// 编译器会用更轻量的方式处理`}</pre>
            <p className="scenario-result">
              ✅ <strong>结果</strong>：编译器可能用更高效的方式替代
            </p>
          </div>
        </div>
        
        <div className="handling-scenario">
          <h4>场景 3：修正错误的依赖</h4>
          <div className="scenario-content">
            <pre className="code-block">{`// 你的代码（依赖数组遗漏）
const result = useMemo(
  () => processData(a, b, c),
  [a, b]  // 🔴 遗漏了 c
)

// 编译器的处理：
// 检测到真实依赖是 [a, b, c]
// 生成正确的缓存检查逻辑`}</pre>
            <p className="scenario-result">
              ✅ <strong>结果</strong>：编译器会根据实际依赖正确处理
            </p>
          </div>
        </div>
      </div>
      
      <div className="migration-advice">
        <h4>💡 迁移建议</h4>
        <div className="advice-grid">
          <div className="advice-item">
            <span className="advice-icon">🚫</span>
            <div>
              <strong>不要急于删除</strong>
              <p>现有的 useMemo/useCallback 不需要立即删除，让编译器来处理</p>
            </div>
          </div>
          <div className="advice-item">
            <span className="advice-icon">📝</span>
            <div>
              <strong>新代码不必添加</strong>
              <p>写新代码时，不再需要手动添加 useMemo/useCallback</p>
            </div>
          </div>
          <div className="advice-item">
            <span className="advice-icon">🔍</span>
            <div>
              <strong>逐步清理</strong>
              <p>随时间推移，可以逐步移除不必要的手动优化代码</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 5. 渐进式迁移策略
// ============================================

function MigrationStrategy() {
  return (
    <div className="concept-box">
      <h3>📋 渐进式迁移策略</h3>
      
      <div className="migration-phases">
        <div className="phase">
          <div className="phase-header">
            <span className="phase-num">Phase 1</span>
            <h4>准备与评估</h4>
          </div>
          <div className="phase-content">
            <div className="phase-steps">
              <div className="step">
                <span className="step-icon">1</span>
                <div>
                  <strong>运行 ESLint 规则检查</strong>
                  <pre className="code-block small">{`npm install eslint-plugin-react-compiler

// eslint.config.js
import reactCompiler from 'eslint-plugin-react-compiler'

export default [
  {
    plugins: { 'react-compiler': reactCompiler },
    rules: {
      'react-compiler/react-compiler': 'error'
    }
  }
]`}</pre>
                </div>
              </div>
              <div className="step">
                <span className="step-icon">2</span>
                <div>
                  <strong>修复所有 lint 警告</strong>
                  <p>这些警告通常表示违反了 React 规则</p>
                </div>
              </div>
              <div className="step">
                <span className="step-icon">3</span>
                <div>
                  <strong>确保测试覆盖率足够</strong>
                  <p>好的测试能帮助发现迁移后的行为变化</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="phase">
          <div className="phase-header">
            <span className="phase-num">Phase 2</span>
            <h4>局部启用</h4>
          </div>
          <div className="phase-content">
            <div className="phase-steps">
              <div className="step">
                <span className="step-icon">1</span>
                <div>
                  <strong>选择一个简单的目录开始</strong>
                  <pre className="code-block small">{`// babel.config.js 或 vite.config.ts
const ReactCompilerConfig = {
  // 只编译特定目录
  sources: (filename) => {
    return filename.includes('src/components/simple')
  }
}`}</pre>
                </div>
              </div>
              <div className="step">
                <span className="step-icon">2</span>
                <div>
                  <strong>或使用 opt-in 指令</strong>
                  <pre className="code-block small">{`// 在文件顶部添加
"use memo"

// 只有这个文件会被编译器处理
function MyComponent() {
  // ...
}`}</pre>
                </div>
              </div>
              <div className="step">
                <span className="step-icon">3</span>
                <div>
                  <strong>验证行为一致性</strong>
                  <p>运行测试，手动验证关键功能</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="phase">
          <div className="phase-header">
            <span className="phase-num">Phase 3</span>
            <h4>扩大范围</h4>
          </div>
          <div className="phase-content">
            <div className="phase-steps">
              <div className="step">
                <span className="step-icon">1</span>
                <div>
                  <strong>逐步包含更多目录</strong>
                  <pre className="code-block small">{`sources: (filename) => {
  return filename.includes('src/components') ||
         filename.includes('src/pages')
}`}</pre>
                </div>
              </div>
              <div className="step">
                <span className="step-icon">2</span>
                <div>
                  <strong>使用 opt-out 排除问题代码</strong>
                  <pre className="code-block small">{`"use no memo"

// 这个文件暂时不被编译器处理
function LegacyComponent() {
  // 有一些不兼容的模式，稍后修复
}`}</pre>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="phase">
          <div className="phase-header">
            <span className="phase-num">Phase 4</span>
            <h4>全面启用</h4>
          </div>
          <div className="phase-content">
            <div className="phase-steps">
              <div className="step">
                <span className="step-icon">1</span>
                <div>
                  <strong>移除 sources 限制</strong>
                  <pre className="code-block small">{`// 对所有源文件启用
const ReactCompilerConfig = {
  // 可以为空，默认处理所有文件
}`}</pre>
                </div>
              </div>
              <div className="step">
                <span className="step-icon">2</span>
                <div>
                  <strong>处理剩余的 opt-out 文件</strong>
                  <p>修复问题或确认需要永久排除</p>
                </div>
              </div>
              <div className="step">
                <span className="step-icon">3</span>
                <div>
                  <strong>性能基准测试</strong>
                  <p>对比迁移前后的性能指标</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 6. 诊断与调试
// ============================================

function DiagnosticsAndDebugging() {
  return (
    <div className="concept-box">
      <h3>🔧 诊断与调试工具</h3>
      
      <div className="tools-section">
        <div className="tool-card">
          <h4>📊 React DevTools 集成</h4>
          <div className="tool-content">
            <p>React DevTools 会显示编译器优化的组件：</p>
            <div className="devtools-preview">
              <div className="devtools-component">
                <span className="component-name">ProductList</span>
                <span className="compiler-badge">Memo ✓</span>
              </div>
              <div className="devtools-component">
                <span className="component-name">CartButton</span>
                <span className="compiler-badge">Memo ✓</span>
              </div>
              <div className="devtools-component skipped">
                <span className="component-name">LegacyWidget</span>
                <span className="skip-badge">Skipped</span>
              </div>
            </div>
            <p className="tool-note">
              💡 "Skipped" 表示编译器跳过了该组件，可能需要检查
            </p>
          </div>
        </div>
        
        <div className="tool-card">
          <h4>🖥️ 编译器调试模式</h4>
          <div className="tool-content">
            <pre className="code-block">{`// vite.config.ts
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [
          ['babel-plugin-react-compiler', {
            // 启用调试日志
            logger: {
              logLevel: 'debug'
            },
            // 编译失败时显示详细信息
            panicThreshold: 'none'
          }]
        ]
      }
    })
  ]
})`}</pre>
          </div>
        </div>
        
        <div className="tool-card">
          <h4>📝 编译输出检查</h4>
          <div className="tool-content">
            <p>查看编译器生成的代码：</p>
            <pre className="code-block">{`// 在浏览器 DevTools 中
// Sources → (你的文件) → 查看编译后的代码

// 你会看到类似这样的代码：
function MyComponent(props) {
  const $ = useMemoCache(4);  // ← 编译器添加的缓存
  // ...
}`}</pre>
            <p className="tool-note">
              💡 如果没看到 useMemoCache，说明组件被跳过了
            </p>
          </div>
        </div>
      </div>
      
      <div className="common-issues">
        <h4>⚠️ 常见问题排查</h4>
        <div className="issues-table">
          <div className="issue-row">
            <div className="issue-symptom">组件被跳过 (Skipped)</div>
            <div className="issue-cause">违反了 React 规则</div>
            <div className="issue-fix">运行 ESLint 检查，修复警告</div>
          </div>
          <div className="issue-row">
            <div className="issue-symptom">行为与预期不符</div>
            <div className="issue-cause">依赖外部可变状态</div>
            <div className="issue-fix">使用 useState/useRef 管理状态</div>
          </div>
          <div className="issue-row">
            <div className="issue-symptom">编译错误</div>
            <div className="issue-cause">语法不支持或 Babel 配置问题</div>
            <div className="issue-fix">检查 Babel/TypeScript 配置</div>
          </div>
          <div className="issue-row">
            <div className="issue-symptom">性能反而下降</div>
            <div className="issue-cause">极少见，可能是特殊场景</div>
            <div className="issue-fix">使用 "use no memo" 排除该文件</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 7. 最佳实践
// ============================================

function BestPractices() {
  return (
    <div className="concept-box">
      <h3>🌟 迁移最佳实践</h3>
      
      <div className="practices-grid">
        <div className="practice-card do">
          <h4>✅ 应该做的</h4>
          <ul>
            <li>
              <strong>先修复 ESLint 警告</strong>
              <p>这是最重要的准备工作</p>
            </li>
            <li>
              <strong>保持良好的测试覆盖</strong>
              <p>测试是验证行为一致性的最佳方式</p>
            </li>
            <li>
              <strong>渐进式迁移</strong>
              <p>不要试图一次性迁移整个代码库</p>
            </li>
            <li>
              <strong>监控性能指标</strong>
              <p>使用 Lighthouse、React Profiler 对比</p>
            </li>
            <li>
              <strong>文档化例外情况</strong>
              <p>记录为什么某些文件使用 "use no memo"</p>
            </li>
          </ul>
        </div>
        
        <div className="practice-card dont">
          <h4>❌ 不应该做的</h4>
          <ul>
            <li>
              <strong>不要立即删除所有 useMemo</strong>
              <p>让编译器来决定如何处理</p>
            </li>
            <li>
              <strong>不要忽视 ESLint 警告</strong>
              <p>它们通常指向真正的问题</p>
            </li>
            <li>
              <strong>不要在生产环境首次启用</strong>
              <p>先在开发/测试环境验证</p>
            </li>
            <li>
              <strong>不要期望魔法般的性能提升</strong>
              <p>主要收益是代码简化和避免错误</p>
            </li>
            <li>
              <strong>不要跳过代码审查</strong>
              <p>迁移期间的变更需要仔细审查</p>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="timeline-estimate">
        <h4>📅 典型迁移时间线</h4>
        <div className="timeline-visual">
          <div className="timeline-phase">
            <div className="phase-duration">1-2 周</div>
            <div className="phase-name">准备评估</div>
            <div className="phase-tasks">ESLint、测试、试点选择</div>
          </div>
          <div className="timeline-arrow">→</div>
          <div className="timeline-phase">
            <div className="phase-duration">2-4 周</div>
            <div className="phase-name">局部试点</div>
            <div className="phase-tasks">小范围启用、验证、调整</div>
          </div>
          <div className="timeline-arrow">→</div>
          <div className="timeline-phase">
            <div className="phase-duration">4-8 周</div>
            <div className="phase-name">逐步扩展</div>
            <div className="phase-tasks">扩大范围、修复问题</div>
          </div>
          <div className="timeline-arrow">→</div>
          <div className="timeline-phase">
            <div className="phase-duration">持续</div>
            <div className="phase-name">全面启用</div>
            <div className="phase-tasks">监控、优化、清理</div>
          </div>
        </div>
        <p className="timeline-note">
          * 时间线取决于代码库大小和代码质量，中型项目（10-50 万行）参考
        </p>
      </div>
    </div>
  )
}

// ============================================
// 主组件
// ============================================

export default function CompilerMigration() {
  return (
    <div className="lesson-container">
      <h2>React Compiler 迁移策略与影响分析</h2>
      <p className="lesson-intro">
        了解 React Compiler 对现有代码库的影响，
        以及如何安全、渐进地迁移到编译器优化模式。
      </p>
      
      <ImpactOverview />
      <CompatiblePatterns />
      <IncompatiblePatterns />
      <ExistingOptimizations />
      <MigrationStrategy />
      <DiagnosticsAndDebugging />
      <BestPractices />
      
      <div className="lesson-summary">
        <h3>📚 本课小结</h3>
        <div className="summary-content">
          <div className="summary-item">
            <strong>影响</strong>
            <span>约 85% 代码直接兼容，15% 需要调整或重构</span>
          </div>
          <div className="summary-item">
            <strong>兼容</strong>
            <span>纯组件、标准 Hooks、现有 useMemo 都兼容</span>
          </div>
          <div className="summary-item">
            <strong>不兼容</strong>
            <span>渲染副作用、修改 props、条件 Hooks</span>
          </div>
          <div className="summary-item">
            <strong>策略</strong>
            <span>ESLint 检查 → 局部试点 → 逐步扩展 → 全面启用</span>
          </div>
          <div className="summary-item">
            <strong>工具</strong>
            <span>ESLint 插件、DevTools 集成、调试模式</span>
          </div>
        </div>
      </div>
      
      <div className="next-lesson-hint">
        <p>
          🎉 恭喜完成 React Compiler 章节！
          接下来可以继续探索其他 React 19 高级特性。
        </p>
      </div>
    </div>
  )
}

export { CompilerMigration as Lesson12_CompilerMigration }
