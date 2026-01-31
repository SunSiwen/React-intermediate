/**
 * Lesson 10: React Compiler (Forget) 设计哲学与目标
 * 
 * 本课程讲解：
 * 1. React Compiler 的起源与命名
 * 2. 设计哲学 - "默认快速"
 * 3. 核心目标 - 自动记忆化
 * 4. 编译器的工作原理（高层概述）
 * 5. 与手动优化的根本区别
 */

// ============================================
// 1. 起源与命名
// ============================================

function OriginStory() {
  return (
    <div className="concept-box">
      <h3>🎯 React Compiler 的起源</h3>
      
      <div className="timeline">
        <div className="timeline-item">
          <div className="timeline-dot">2021</div>
          <div className="timeline-content">
            <strong>项目启动</strong>
            <p>React 团队开始研发代号 "React Forget" 的项目</p>
          </div>
        </div>
        
        <div className="timeline-item">
          <div className="timeline-dot">2022</div>
          <div className="timeline-content">
            <strong>内部测试</strong>
            <p>在 Meta 内部的 Instagram 和 Facebook 应用中测试</p>
          </div>
        </div>
        
        <div className="timeline-item">
          <div className="timeline-dot">2024</div>
          <div className="timeline-content">
            <strong>React Conf 发布</strong>
            <p>正式更名为 "React Compiler"，随 React 19 一起发布</p>
          </div>
        </div>
        
        <div className="timeline-item">
          <div className="timeline-dot">2025</div>
          <div className="timeline-content">
            <strong>生产就绪</strong>
            <p>成为 React 生态的标准配置</p>
          </div>
        </div>
      </div>
      
      <div className="naming-story">
        <h4>💡 为什么叫 "Forget"？</h4>
        <div className="quote-box">
          <p>
            "我们希望开发者能够<strong>忘记</strong>性能优化这件事。
            不再需要思考何时使用 useMemo，何时使用 useCallback，
            只需要写出正确的 React 代码，编译器会处理剩下的一切。"
          </p>
          <cite>— React 核心团队</cite>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 2. 设计哲学
// ============================================

function DesignPhilosophy() {
  return (
    <div className="concept-box">
      <h3>🧠 设计哲学</h3>
      
      <div className="philosophy-grid">
        <div className="philosophy-card">
          <div className="philosophy-icon">🎯</div>
          <h4>默认快速 (Fast by Default)</h4>
          <p>
            React 应该在不需要任何手动优化的情况下就能快速运行。
            性能不应该是开发者需要"选择加入"的特性。
          </p>
        </div>
        
        <div className="philosophy-card">
          <div className="philosophy-icon">🧩</div>
          <h4>保持语义 (Semantic Preservation)</h4>
          <p>
            编译器生成的代码必须与原代码行为完全一致。
            它只是优化，不会改变程序的语义。
          </p>
        </div>
        
        <div className="philosophy-card">
          <div className="philosophy-icon">📝</div>
          <h4>符合直觉 (Intuitive Code)</h4>
          <p>
            开发者应该能写出符合直觉的代码，而不是为了性能
            而写出反直觉的模式（如到处使用 useMemo）。
          </p>
        </div>
        
        <div className="philosophy-card">
          <div className="philosophy-icon">🔄</div>
          <h4>渐进采用 (Gradual Adoption)</h4>
          <p>
            可以逐步在项目中启用编译器，不需要一次性重写整个代码库。
            对不兼容的代码可以选择性跳过。
          </p>
        </div>
      </div>
      
      <div className="core-principle">
        <h4>🌟 核心原则：尊重 React 的规则</h4>
        <div className="principle-content">
          <p>React Compiler 假设你的代码遵循 React 的规则：</p>
          <ul>
            <li><strong>组件必须是纯函数</strong> - 相同的 props 产生相同的输出</li>
            <li><strong>Hooks 调用顺序稳定</strong> - 不在条件或循环中调用</li>
            <li><strong>Props 和 State 不可变</strong> - 不直接修改，而是创建新值</li>
          </ul>
          <p className="warning-note">
            ⚠️ 如果代码违反这些规则，编译器会跳过优化或产生错误
          </p>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 3. 核心目标：自动记忆化
// ============================================

function CoreGoals() {
  return (
    <div className="concept-box">
      <h3>🎯 核心目标：自动记忆化 (Auto-Memoization)</h3>
      
      <div className="goal-comparison">
        <div className="comparison-side before">
          <h4>❌ 以前：手动记忆化</h4>
          <pre className="code-block">{`function ProductList({ products, onSelect }) {
  // 🤔 需要 useMemo 吗？
  const sortedProducts = useMemo(
    () => products.sort((a, b) => a.price - b.price),
    [products]
  )
  
  // 🤔 需要 useCallback 吗？
  const handleClick = useCallback(
    (id) => onSelect(id),
    [onSelect]
  )
  
  // 🤔 需要 memo 包裹子组件吗？
  return sortedProducts.map(p => (
    <ProductItem 
      key={p.id}
      product={p}
      onClick={handleClick}
    />
  ))
}`}</pre>
          <div className="problems-list">
            <p>😫 开发者的心智负担：</p>
            <ul>
              <li>需要判断何时优化</li>
              <li>需要正确维护依赖数组</li>
              <li>容易遗漏或过度优化</li>
              <li>代码变得冗长难读</li>
            </ul>
          </div>
        </div>
        
        <div className="comparison-side after">
          <h4>✅ 现在：自动记忆化</h4>
          <pre className="code-block">{`function ProductList({ products, onSelect }) {
  // ✨ 只需写出直观的代码
  const sortedProducts = products
    .sort((a, b) => a.price - b.price)
  
  const handleClick = (id) => onSelect(id)
  
  // 编译器自动处理优化
  return sortedProducts.map(p => (
    <ProductItem 
      key={p.id}
      product={p}
      onClick={handleClick}
    />
  ))
}

// 🎉 编译器会自动：
// - 缓存 sortedProducts 的计算
// - 稳定 handleClick 的引用
// - 跳过不必要的重渲染`}</pre>
          <div className="benefits-list">
            <p>🎉 开发者的收益：</p>
            <ul>
              <li>更少的样板代码</li>
              <li>更直观的代码风格</li>
              <li>更少的优化错误</li>
              <li>更好的默认性能</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 4. 编译器工作原理（高层概述）
// ============================================

function HowItWorks() {
  return (
    <div className="concept-box">
      <h3>⚙️ 编译器工作原理</h3>
      
      <div className="compiler-flow">
        <div className="flow-step">
          <div className="step-number">1</div>
          <div className="step-content">
            <h4>解析代码</h4>
            <p>将 React 组件转换为抽象语法树 (AST)</p>
          </div>
        </div>
        
        <div className="flow-arrow">→</div>
        
        <div className="flow-step">
          <div className="step-number">2</div>
          <div className="step-content">
            <h4>分析依赖</h4>
            <p>追踪每个值依赖于哪些变量（响应式分析）</p>
          </div>
        </div>
        
        <div className="flow-arrow">→</div>
        
        <div className="flow-step">
          <div className="step-number">3</div>
          <div className="step-content">
            <h4>插入缓存</h4>
            <p>自动为计算结果和函数添加缓存逻辑</p>
          </div>
        </div>
        
        <div className="flow-arrow">→</div>
        
        <div className="flow-step">
          <div className="step-number">4</div>
          <div className="step-content">
            <h4>输出优化代码</h4>
            <p>生成等效但更高效的 JavaScript 代码</p>
          </div>
        </div>
      </div>
      
      <div className="compilation-example">
        <h4>📝 编译示例</h4>
        <div className="example-grid">
          <div className="example-input">
            <h5>源代码</h5>
            <pre className="code-block">{`function Greeting({ name }) {
  const message = "Hello, " + name
  return <h1>{message}</h1>
}`}</pre>
          </div>
          
          <div className="example-arrow">
            <span>编译器</span>
            <span className="arrow">⟹</span>
          </div>
          
          <div className="example-output">
            <h5>编译后（简化版）</h5>
            <pre className="code-block">{`function Greeting({ name }) {
  const $ = useMemoCache(2)
  let message
  if ($[0] !== name) {
    message = "Hello, " + name
    $[0] = name
    $[1] = message
  } else {
    message = $[1]
  }
  return <h1>{message}</h1>
}`}</pre>
          </div>
        </div>
        <p className="example-note">
          💡 编译器自动追踪 <code>message</code> 依赖于 <code>name</code>，
          并只在 <code>name</code> 改变时重新计算
        </p>
      </div>
    </div>
  )
}

// ============================================
// 5. 与手动优化的根本区别
// ============================================

function FundamentalDifference() {
  return (
    <div className="concept-box">
      <h3>🔄 根本性的思维转变</h3>
      
      <div className="paradigm-shift">
        <div className="paradigm old">
          <h4>🔧 传统思维：选择性优化</h4>
          <div className="paradigm-diagram">
            <div className="diagram-box">所有代码</div>
            <div className="diagram-arrow">↓ 开发者判断</div>
            <div className="diagram-box highlight">需要优化的部分</div>
            <div className="diagram-arrow">↓ 手动添加</div>
            <div className="diagram-box">useMemo/useCallback</div>
          </div>
          <p className="paradigm-issue">
            问题：容易遗漏、判断失误、增加复杂度
          </p>
        </div>
        
        <div className="paradigm new">
          <h4>🤖 新思维：默认全部优化</h4>
          <div className="paradigm-diagram">
            <div className="diagram-box">所有代码</div>
            <div className="diagram-arrow">↓ 编译器分析</div>
            <div className="diagram-box highlight">自动添加缓存</div>
            <div className="diagram-arrow">↓ 智能判断</div>
            <div className="diagram-box">最优化的输出</div>
          </div>
          <p className="paradigm-benefit">
            收益：全面优化、无需判断、代码简洁
          </p>
        </div>
      </div>
      
      <div className="key-insight">
        <h4>💎 关键洞察</h4>
        <div className="insight-content">
          <p>
            <strong>手动优化</strong>是"选择加入"(opt-in) 模式：
            默认不优化，开发者决定哪里需要优化
          </p>
          <p>
            <strong>编译器优化</strong>是"选择退出"(opt-out) 模式：
            默认全部优化，只有违反规则的代码才会被跳过
          </p>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 6. 编译器不能做什么
// ============================================

function Limitations() {
  return (
    <div className="concept-box">
      <h3>⚠️ 编译器的边界</h3>
      
      <div className="limitation-grid">
        <div className="limitation-card success">
          <h4>✅ 编译器擅长的</h4>
          <ul>
            <li>记忆化计算结果</li>
            <li>稳定函数引用</li>
            <li>减少不必要的重渲染</li>
            <li>分析组件依赖关系</li>
          </ul>
        </div>
        
        <div className="limitation-card warning">
          <h4>❌ 编译器不能做的</h4>
          <ul>
            <li>修复算法复杂度问题（O(n²) 还是 O(n²)）</li>
            <li>优化网络请求</li>
            <li>处理违反 React 规则的代码</li>
            <li>替代合理的架构设计</li>
          </ul>
        </div>
      </div>
      
      <div className="important-note">
        <h4>📌 重要提醒</h4>
        <p>
          React Compiler 是<strong>优化工具</strong>，不是<strong>魔法</strong>。
          它能让好代码变得更快，但不能让烂代码变好。
          你仍然需要：
        </p>
        <ul>
          <li>编写遵循 React 规则的代码</li>
          <li>设计合理的组件结构</li>
          <li>选择合适的算法和数据结构</li>
          <li>合理管理应用状态</li>
        </ul>
      </div>
    </div>
  )
}

// ============================================
// 主组件
// ============================================

export default function CompilerPhilosophy() {
  return (
    <div className="lesson-container">
      <h2>React Compiler 设计哲学与目标</h2>
      <p className="lesson-intro">
        了解 React Compiler（原名 React Forget）背后的设计理念，
        以及它如何从根本上改变我们对 React 性能优化的思考方式。
      </p>
      
      <OriginStory />
      <DesignPhilosophy />
      <CoreGoals />
      <HowItWorks />
      <FundamentalDifference />
      <Limitations />
      
      <div className="lesson-summary">
        <h3>📚 本课小结</h3>
        <div className="summary-content">
          <div className="summary-item">
            <strong>起源</strong>
            <span>从 "React Forget" 到 "React Compiler"，历经 4 年研发</span>
          </div>
          <div className="summary-item">
            <strong>哲学</strong>
            <span>让开发者"忘记"优化，专注于业务逻辑</span>
          </div>
          <div className="summary-item">
            <strong>目标</strong>
            <span>自动记忆化，默认快速</span>
          </div>
          <div className="summary-item">
            <strong>原理</strong>
            <span>静态分析依赖，自动插入缓存</span>
          </div>
          <div className="summary-item">
            <strong>转变</strong>
            <span>从"选择优化"到"默认优化"</span>
          </div>
        </div>
      </div>
      
      <div className="next-lesson-hint">
        <p>
          🚀 下一课我们将学习如何在项目中实际配置和使用 React Compiler！
        </p>
      </div>
    </div>
  )
}

export { CompilerPhilosophy as Lesson10_CompilerPhilosophy }
