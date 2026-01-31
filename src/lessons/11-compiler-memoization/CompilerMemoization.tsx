/**
 * Lesson 11: React Compiler 记忆化实现原理
 * 
 * 本课程深入讲解：
 * 1. 记忆化的核心概念
 * 2. 编译器的依赖追踪机制
 * 3. useMemoCache 内部实现
 * 4. 细粒度 vs 粗粒度记忆化
 * 5. 真实编译转换示例
 */

// ============================================
// 1. 记忆化核心概念
// ============================================

function MemoizationBasics() {
  return (
    <div className="concept-box">
      <h3>🧠 什么是记忆化？</h3>
      
      <div className="definition-box">
        <p>
          <strong>记忆化 (Memoization)</strong> 是一种优化技术：
          缓存函数的计算结果，当输入相同时直接返回缓存值，避免重复计算。
        </p>
      </div>
      
      <div className="memo-diagram">
        <div className="memo-flow">
          <div className="memo-step">
            <div className="step-label">输入</div>
            <div className="step-box">f(a, b)</div>
          </div>
          <div className="memo-arrow">→</div>
          <div className="memo-step decision">
            <div className="step-label">检查缓存</div>
            <div className="step-box">a, b 变了吗？</div>
          </div>
          <div className="memo-branch">
            <div className="branch-path yes">
              <span className="branch-label">是</span>
              <div className="branch-arrow">↓</div>
              <div className="step-box compute">重新计算</div>
              <div className="branch-arrow">↓</div>
              <div className="step-box">更新缓存</div>
            </div>
            <div className="branch-path no">
              <span className="branch-label">否</span>
              <div className="branch-arrow">↓</div>
              <div className="step-box cached">返回缓存</div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="key-insight">
        <h4>💡 React 中的记忆化</h4>
        <div className="insight-grid">
          <div className="insight-item">
            <code>useMemo</code>
            <span>缓存计算结果</span>
          </div>
          <div className="insight-item">
            <code>useCallback</code>
            <span>缓存函数引用</span>
          </div>
          <div className="insight-item">
            <code>memo()</code>
            <span>缓存组件渲染</span>
          </div>
          <div className="insight-item">
            <code>Compiler</code>
            <span>自动处理以上全部！</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 2. 编译器的依赖追踪
// ============================================

function DependencyTracking() {
  return (
    <div className="concept-box">
      <h3>🔍 编译器如何追踪依赖？</h3>
      
      <div className="tracking-explanation">
        <p>
          编译器在编译时进行<strong>静态分析</strong>，
          追踪每个变量、表达式的依赖关系，构建<strong>依赖图</strong>。
        </p>
      </div>
      
      <div className="analysis-example">
        <h4>📝 依赖分析示例</h4>
        
        <div className="code-analysis">
          <div className="source-code">
            <h5>源代码</h5>
            <pre className="code-block">{`function Profile({ user, theme }) {
  // 表达式 A：依赖 user.name
  const greeting = "Hello, " + user.name
  
  // 表达式 B：依赖 user.age
  const isAdult = user.age >= 18
  
  // 表达式 C：依赖 theme
  const style = { color: theme.primary }
  
  // 表达式 D：依赖 greeting + style
  return <h1 style={style}>{greeting}</h1>
}`}</pre>
          </div>
          
          <div className="dependency-graph">
            <h5>依赖图</h5>
            <div className="graph-visual">
              <div className="graph-level props">
                <div className="graph-node prop">user</div>
                <div className="graph-node prop">theme</div>
              </div>
              <div className="graph-arrows">
                <span>↓</span>
                <span>↓</span>
              </div>
              <div className="graph-level derived">
                <div className="graph-node">greeting</div>
                <div className="graph-node">isAdult</div>
                <div className="graph-node">style</div>
              </div>
              <div className="graph-arrows">
                <span>↘</span>
                <span></span>
                <span>↙</span>
              </div>
              <div className="graph-level output">
                <div className="graph-node final">JSX 输出</div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="analysis-result">
          <h5>🎯 编译器的发现</h5>
          <ul>
            <li><code>greeting</code> 只依赖 <code>user.name</code>，不受 <code>theme</code> 影响</li>
            <li><code>isAdult</code> 只依赖 <code>user.age</code></li>
            <li><code>style</code> 只依赖 <code>theme</code>，不受 <code>user</code> 影响</li>
            <li>当只有 <code>theme</code> 变化时，无需重算 <code>greeting</code> 和 <code>isAdult</code></li>
          </ul>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 3. useMemoCache 内部机制
// ============================================

function UseMemoCache() {
  return (
    <div className="concept-box">
      <h3>⚙️ useMemoCache：编译器的秘密武器</h3>
      
      <div className="cache-intro">
        <p>
          编译器生成的代码使用一个特殊的内部 Hook：<code>useMemoCache</code>。
          它是一个<strong>槽位数组</strong>，用于存储所有需要缓存的值。
        </p>
      </div>
      
      <div className="cache-mechanism">
        <h4>📦 缓存机制</h4>
        
        <div className="mechanism-visual">
          <div className="cache-array">
            <div className="array-label">useMemoCache(6) 创建的缓存数组：</div>
            <div className="array-slots">
              <div className="slot">
                <div className="slot-index">$[0]</div>
                <div className="slot-value">user.name</div>
                <div className="slot-desc">依赖值</div>
              </div>
              <div className="slot">
                <div className="slot-index">$[1]</div>
                <div className="slot-value">"Hello, ..."</div>
                <div className="slot-desc">缓存结果</div>
              </div>
              <div className="slot">
                <div className="slot-index">$[2]</div>
                <div className="slot-value">theme</div>
                <div className="slot-desc">依赖值</div>
              </div>
              <div className="slot">
                <div className="slot-index">$[3]</div>
                <div className="slot-value">{'{color:...}'}</div>
                <div className="slot-desc">缓存结果</div>
              </div>
              <div className="slot">
                <div className="slot-index">$[4]</div>
                <div className="slot-value">...</div>
                <div className="slot-desc">更多...</div>
              </div>
              <div className="slot">
                <div className="slot-index">$[5]</div>
                <div className="slot-value">...</div>
                <div className="slot-desc">更多...</div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="cache-pattern">
          <h5>💡 缓存模式</h5>
          <pre className="code-block">{`// 编译器生成的典型模式
const $ = useMemoCache(N)  // 创建 N 个槽位

// 对于每个需要缓存的值：
let cachedValue
if ($[i] !== dependency) {  // 检查依赖是否改变
  cachedValue = compute()   // 重新计算
  $[i] = dependency         // 更新依赖槽位
  $[i+1] = cachedValue      // 更新结果槽位
} else {
  cachedValue = $[i+1]      // 使用缓存
}`}</pre>
        </div>
      </div>
      
      <div className="cache-benefits">
        <h4>✨ 为什么用数组而不是 Map？</h4>
        <div className="benefits-grid">
          <div className="benefit-item">
            <strong>🚀 极致性能</strong>
            <p>数组索引访问是 O(1)，比 Map 查找更快</p>
          </div>
          <div className="benefit-item">
            <strong>📐 编译时确定</strong>
            <p>槽位数量在编译时就已确定，无需动态分配</p>
          </div>
          <div className="benefit-item">
            <strong>🎯 精确匹配</strong>
            <p>每个表达式都有固定的槽位，无需哈希计算</p>
          </div>
          <div className="benefit-item">
            <strong>💾 内存紧凑</strong>
            <p>连续内存布局，对 CPU 缓存友好</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 4. 细粒度 vs 粗粒度记忆化
// ============================================

function GranularityComparison() {
  return (
    <div className="concept-box">
      <h3>🎚️ 细粒度 vs 粗粒度记忆化</h3>
      
      <div className="granularity-comparison">
        <div className="granularity-side coarse">
          <h4>📦 粗粒度（手动 useMemo）</h4>
          <pre className="code-block">{`function UserCard({ user, settings }) {
  // 整个计算作为一个单元缓存
  const cardData = useMemo(() => ({
    name: user.firstName + " " + user.lastName,
    age: calculateAge(user.birthday),
    theme: getTheme(settings.darkMode)
  }), [user, settings])  // 任何一个变都重算全部
  
  return <Card data={cardData} />
}`}</pre>
          <div className="granularity-issue">
            <p>⚠️ <strong>问题</strong>：即使只有 <code>settings.darkMode</code> 变化，
            也会重新计算 <code>name</code> 和 <code>age</code></p>
          </div>
        </div>
        
        <div className="granularity-side fine">
          <h4>🔬 细粒度（编译器自动）</h4>
          <pre className="code-block">{`function UserCard({ user, settings }) {
  // 编译器分别追踪每个表达式
  const name = user.firstName + " " + user.lastName
  const age = calculateAge(user.birthday)
  const theme = getTheme(settings.darkMode)
  
  const cardData = { name, age, theme }
  return <Card data={cardData} />
}

// 编译后：每个值独立缓存
// name 只在 firstName/lastName 变时重算
// age 只在 birthday 变时重算
// theme 只在 darkMode 变时重算`}</pre>
          <div className="granularity-benefit">
            <p>✅ <strong>优势</strong>：最小化重新计算，
            每个值只在其真正的依赖变化时才更新</p>
          </div>
        </div>
      </div>
      
      <div className="granularity-visual">
        <h4>📊 重渲染时的区别</h4>
        <div className="visual-comparison">
          <div className="visual-side">
            <h5>粗粒度：settings 变化时</h5>
            <div className="recompute-diagram">
              <div className="compute-item recompute">name ❌ 重算</div>
              <div className="compute-item recompute">age ❌ 重算</div>
              <div className="compute-item recompute">theme ❌ 重算</div>
            </div>
          </div>
          <div className="visual-side">
            <h5>细粒度：settings 变化时</h5>
            <div className="recompute-diagram">
              <div className="compute-item cached">name ✅ 缓存</div>
              <div className="compute-item cached">age ✅ 缓存</div>
              <div className="compute-item recompute">theme ❌ 重算</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 5. 完整编译转换示例
// ============================================

function CompilationExample() {
  return (
    <div className="concept-box">
      <h3>🔄 完整编译转换示例</h3>
      
      <div className="full-example">
        <div className="example-section source">
          <h4>📝 源代码</h4>
          <pre className="code-block">{`function ProductCard({ product, onBuy }) {
  const price = formatPrice(product.price)
  const discount = product.price * 0.1
  const finalPrice = product.price - discount
  
  const handleClick = () => {
    onBuy(product.id, finalPrice)
  }
  
  return (
    <div className="card">
      <h3>{product.name}</h3>
      <p>原价: {price}</p>
      <p>折扣价: {formatPrice(finalPrice)}</p>
      <button onClick={handleClick}>购买</button>
    </div>
  )
}`}</pre>
        </div>
        
        <div className="compilation-arrow">
          <div className="arrow-content">
            <span className="arrow-icon">⚡</span>
            <span className="arrow-text">React Compiler</span>
          </div>
        </div>
        
        <div className="example-section compiled">
          <h4>🔧 编译后代码（简化版）</h4>
          <pre className="code-block">{`function ProductCard({ product, onBuy }) {
  const $ = useMemoCache(12)
  
  // 缓存 price（依赖 product.price）
  let price
  if ($[0] !== product.price) {
    price = formatPrice(product.price)
    $[0] = product.price
    $[1] = price
  } else {
    price = $[1]
  }
  
  // 缓存 discount 和 finalPrice
  let discount, finalPrice
  if ($[2] !== product.price) {
    discount = product.price * 0.1
    finalPrice = product.price - discount
    $[2] = product.price
    $[3] = discount
    $[4] = finalPrice
  } else {
    discount = $[3]
    finalPrice = $[4]
  }
  
  // 缓存 handleClick（依赖 onBuy, product.id, finalPrice）
  let handleClick
  if ($[5] !== onBuy || $[6] !== product.id || $[7] !== finalPrice) {
    handleClick = () => onBuy(product.id, finalPrice)
    $[5] = onBuy
    $[6] = product.id
    $[7] = finalPrice
    $[8] = handleClick
  } else {
    handleClick = $[8]
  }
  
  // 缓存 JSX（依赖 product.name, price, finalPrice, handleClick）
  let jsx
  if ($[9] !== product.name || ...) {
    jsx = (
      <div className="card">
        <h3>{product.name}</h3>
        <p>原价: {price}</p>
        <p>折扣价: {formatPrice(finalPrice)}</p>
        <button onClick={handleClick}>购买</button>
      </div>
    )
    $[9] = product.name
    // ... 更新其他槽位
    $[11] = jsx
  } else {
    jsx = $[11]
  }
  
  return jsx
}`}</pre>
        </div>
      </div>
      
      <div className="compilation-insights">
        <h4>🎯 编译器做了什么？</h4>
        <div className="insights-list">
          <div className="insight-row">
            <span className="insight-num">1</span>
            <div className="insight-content">
              <strong>分配缓存槽位</strong>
              <p>分析组件需要 12 个槽位来存储所有依赖和结果</p>
            </div>
          </div>
          <div className="insight-row">
            <span className="insight-num">2</span>
            <div className="insight-content">
              <strong>追踪精确依赖</strong>
              <p>每个表达式只检查它真正依赖的值</p>
            </div>
          </div>
          <div className="insight-row">
            <span className="insight-num">3</span>
            <div className="insight-content">
              <strong>稳定函数引用</strong>
              <p>自动为 handleClick 添加类似 useCallback 的行为</p>
            </div>
          </div>
          <div className="insight-row">
            <span className="insight-num">4</span>
            <div className="insight-content">
              <strong>缓存 JSX</strong>
              <p>整个 JSX 树也被缓存，避免不必要的虚拟 DOM 创建</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 6. 编译器的智能优化
// ============================================

function SmartOptimizations() {
  return (
    <div className="concept-box">
      <h3>🧠 编译器的智能决策</h3>
      
      <div className="smart-decisions">
        <div className="decision-card">
          <h4>🎯 不是所有东西都需要缓存</h4>
          <div className="decision-example">
            <pre className="code-block">{`function Example({ x }) {
  // ✅ 原始值比较很便宜，不需要缓存
  const doubled = x * 2
  
  // ✅ 需要缓存 - 创建新对象
  const config = { value: x, doubled }
  
  // ✅ 需要缓存 - 创建新函数
  const handler = () => console.log(x)
  
  return <Child config={config} onClick={handler} />
}`}</pre>
            <p className="decision-note">
              编译器会判断：简单的数学运算不需要缓存，
              但对象和函数需要缓存以保持引用稳定
            </p>
          </div>
        </div>
        
        <div className="decision-card">
          <h4>🔗 依赖传递分析</h4>
          <div className="decision-example">
            <pre className="code-block">{`function Chain({ a }) {
  const b = a + 1      // 依赖 a
  const c = b * 2      // 依赖 b，间接依赖 a
  const d = c + 10     // 依赖 c，间接依赖 a
  
  // 编译器知道：a 变 → b, c, d 都要更新
  // 但会优化成一个检查块，而不是三个
}`}</pre>
            <p className="decision-note">
              编译器识别依赖链，将连续依赖合并为一个缓存检查
            </p>
          </div>
        </div>
        
        <div className="decision-card">
          <h4>📦 对象属性追踪</h4>
          <div className="decision-example">
            <pre className="code-block">{`function DeepTracking({ user }) {
  // 编译器追踪到具体属性级别
  const name = user.profile.name    // 只依赖 user.profile.name
  const age = user.info.age         // 只依赖 user.info.age
  
  // 如果 user.profile.name 没变，name 不会重算
  // 即使 user 对象引用变了！
}`}</pre>
            <p className="decision-note">
              深度属性追踪，避免因父对象引用变化导致的无效重算
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 7. 与手动优化的对比总结
// ============================================

function ComparisonSummary() {
  return (
    <div className="concept-box">
      <h3>📊 编译器 vs 手动优化</h3>
      
      <div className="comparison-table">
        <table>
          <thead>
            <tr>
              <th>维度</th>
              <th>手动优化</th>
              <th>React Compiler</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>粒度</td>
              <td>粗粒度（整个 useMemo 块）</td>
              <td>细粒度（每个表达式）</td>
            </tr>
            <tr>
              <td>依赖追踪</td>
              <td>手动声明，容易出错</td>
              <td>自动分析，精确追踪</td>
            </tr>
            <tr>
              <td>代码量</td>
              <td>大量样板代码</td>
              <td>零额外代码</td>
            </tr>
            <tr>
              <td>覆盖范围</td>
              <td>开发者选择性添加</td>
              <td>自动覆盖所有代码</td>
            </tr>
            <tr>
              <td>维护成本</td>
              <td>高（需要持续更新依赖）</td>
              <td>零（自动适应代码变化）</td>
            </tr>
            <tr>
              <td>JSX 缓存</td>
              <td>需要手动 memo()</td>
              <td>自动缓存 JSX 树</td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div className="final-insight">
        <h4>💎 核心洞察</h4>
        <p>
          React Compiler 不只是"自动添加 useMemo"——它实现了比手动优化
          <strong>更精细、更全面、更正确</strong>的记忆化。
          这是人类难以手动实现的优化级别。
        </p>
      </div>
    </div>
  )
}

// ============================================
// 主组件
// ============================================

export default function CompilerMemoization() {
  return (
    <div className="lesson-container">
      <h2>React Compiler 记忆化实现原理</h2>
      <p className="lesson-intro">
        深入了解 React Compiler 如何在编译时分析代码，
        并自动插入高效的记忆化逻辑。
      </p>
      
      <MemoizationBasics />
      <DependencyTracking />
      <UseMemoCache />
      <GranularityComparison />
      <CompilationExample />
      <SmartOptimizations />
      <ComparisonSummary />
      
      <div className="lesson-summary">
        <h3>📚 本课小结</h3>
        <div className="summary-content">
          <div className="summary-item">
            <strong>核心</strong>
            <span>useMemoCache 槽位数组存储依赖和缓存值</span>
          </div>
          <div className="summary-item">
            <strong>追踪</strong>
            <span>静态分析构建依赖图，精确到属性级别</span>
          </div>
          <div className="summary-item">
            <strong>粒度</strong>
            <span>细粒度记忆化，每个表达式独立缓存</span>
          </div>
          <div className="summary-item">
            <strong>智能</strong>
            <span>自动判断何时缓存，优化依赖链</span>
          </div>
          <div className="summary-item">
            <strong>优势</strong>
            <span>比手动优化更精确、更全面、更易维护</span>
          </div>
        </div>
      </div>
      
      <div className="next-lesson-hint">
        <p>
          🚀 下一课我们将学习如何在项目中实际配置 React Compiler！
        </p>
      </div>
    </div>
  )
}

export { CompilerMemoization as Lesson11_CompilerMemoization }
