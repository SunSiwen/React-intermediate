/**
 * 🎯 React Compiler - Part 1: 手动优化的痛点
 * 
 * 在学习 React Compiler 之前，我们必须先理解：
 * 为什么我们需要 useMemo 和 useCallback？
 * 它们解决了什么问题？又带来了什么新问题？
 * 
 * 这一节我们会深入探讨手动优化的困境
 */

import { useState, useMemo, useCallback, memo } from 'react'

// ============================================
// 📖 Part 1: React 的重新渲染机制
// ============================================

export function RerenderExplanation() {
  return (
    <div className="demo-box warning-box">
      <h3>🔄 React 重新渲染的真相</h3>
      
      <div className="explanation-content">
        <div className="fact-box">
          <h4>📌 核心规则</h4>
          <p>当组件的 state 或 props 变化时，该组件及其<strong>所有子组件</strong>都会重新渲染</p>
        </div>
        
        <div className="rerender-diagram">
          <pre>{`
┌──────────────────────────────────┐
│  Parent (state 变化)              │  ← 重新渲染
│  ┌────────────┐ ┌────────────┐  │
│  │  Child A   │ │  Child B   │  │  ← 也重新渲染！
│  │  ┌──────┐  │ │  ┌──────┐  │  │
│  │  │Grand │  │ │  │Grand │  │  │  ← 也重新渲染！
│  │  │Child │  │ │  │Child │  │  │
│  │  └──────┘  │ │  └──────┘  │  │
│  └────────────┘ └────────────┘  │
└──────────────────────────────────┘
          `}</pre>
        </div>
        
        <div className="important-note">
          <p>⚠️ <strong>重新渲染 ≠ DOM 更新</strong></p>
          <p>React 会比较虚拟 DOM，只更新真正变化的部分</p>
          <p>但渲染函数本身的执行可能是昂贵的！</p>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 2: 没有优化的问题
// ============================================

// 模拟耗时计算
function expensiveCalculation(num: number): number {
  console.log('🔴 执行耗时计算...')
  let result = 0
  for (let i = 0; i < 10000000; i++) {
    result += Math.sqrt(num * i)
  }
  return Math.round(result)
}

// 耗时的子组件
function ExpensiveChild({ name }: { name: string }) {
  console.log(`🔴 ExpensiveChild 重新渲染: ${name}`)
  
  // 模拟复杂渲染
  const items = Array.from({ length: 100 }, (_, i) => (
    <span key={i} style={{ fontSize: '8px' }}>●</span>
  ))
  
  return (
    <div className="expensive-child">
      <span>{name}</span>
      <div className="dots">{items}</div>
    </div>
  )
}

export function WithoutOptimization() {
  const [count, setCount] = useState(0)
  const [text, setText] = useState('')
  
  // 🔴 问题1：每次渲染都重新计算
  const result = expensiveCalculation(count)
  
  // 🔴 问题2：每次渲染都创建新函数（这里故意展示问题）
  const _handleClick = () => {
    console.log('clicked')
  }
  void _handleClick // 防止 unused 警告
  
  console.log('🔴 Parent 渲染')
  
  return (
    <div className="demo-box old-way">
      <h3>🔴 没有优化的问题</h3>
      <p className="note">打开控制台观察重新渲染</p>
      
      <div className="controls">
        <div className="control-group">
          <button onClick={() => setCount(c => c + 1)}>
            Count: {count}
          </button>
          <span className="result">计算结果: {result.toLocaleString()}</span>
        </div>
        
        <div className="control-group">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="输入文字..."
          />
          <span className="hint">输入时也会重新计算！</span>
        </div>
      </div>
      
      <ExpensiveChild name="子组件 A" />
      <ExpensiveChild name="子组件 B" />
      
      <div className="code-note">
        <span className="warning">⚠️ 每次输入都会触发耗时计算</span><br/>
        <span className="warning">⚠️ 子组件也会不必要地重新渲染</span>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 3: useMemo 和 useCallback 的作用
// ============================================

// 使用 memo 包裹的子组件
const MemoizedChild = memo(function MemoizedChild({ 
  name, 
  onClick 
}: { 
  name: string
  onClick: () => void 
}) {
  console.log(`🟢 MemoizedChild 渲染: ${name}`)
  
  const items = Array.from({ length: 100 }, (_, i) => (
    <span key={i} style={{ fontSize: '8px' }}>●</span>
  ))
  
  return (
    <div className="expensive-child memoized" onClick={onClick}>
      <span>{name}</span>
      <div className="dots">{items}</div>
    </div>
  )
})

export function WithOptimization() {
  const [count, setCount] = useState(0)
  const [text, setText] = useState('')
  
  // 🟢 useMemo：缓存计算结果
  const result = useMemo(() => {
    return expensiveCalculation(count)
  }, [count])  // 只有 count 变化时才重新计算
  
  // 🟢 useCallback：缓存函数引用
  const handleClick = useCallback(() => {
    console.log('clicked')
  }, [])  // 空依赖，函数永不变化
  
  console.log('🟢 Parent 渲染')
  
  return (
    <div className="demo-box new-way">
      <h3>🟢 使用 useMemo + useCallback</h3>
      <p className="note">打开控制台对比效果</p>
      
      <div className="controls">
        <div className="control-group">
          <button onClick={() => setCount(c => c + 1)}>
            Count: {count}
          </button>
          <span className="result">计算结果: {result.toLocaleString()}</span>
        </div>
        
        <div className="control-group">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="输入文字..."
          />
          <span className="hint">输入时不会重新计算！</span>
        </div>
      </div>
      
      <MemoizedChild name="子组件 A" onClick={handleClick} />
      <MemoizedChild name="子组件 B" onClick={handleClick} />
      
      <div className="code-note">
        <span className="success">✅ 输入时跳过耗时计算</span><br/>
        <span className="success">✅ 子组件不会不必要地重新渲染</span>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 4: 手动优化的痛点
// ============================================

export function OptimizationPainPoints() {
  return (
    <div className="demo-box warning-box pain-points">
      <h3>😫 手动优化的痛点</h3>
      
      <div className="pain-list">
        <div className="pain-item">
          <h4>1. 依赖数组地狱</h4>
          <pre>{`// 依赖太多，容易出错
const value = useMemo(() => {
  return compute(a, b, c, d, e, f)
}, [a, b, c, d, e, f])  // 漏掉一个？过期闭包！

const handler = useCallback(() => {
  doSomething(x, y, z)
}, [x, y, z])  // 忘记更新依赖？Bug！`}</pre>
        </div>
        
        <div className="pain-item">
          <h4>2. 到处都要包裹</h4>
          <pre>{`// 一个组件可能需要这样写...
function MyComponent({ data, onUpdate }) {
  const processed = useMemo(() => process(data), [data])
  const filtered = useMemo(() => filter(processed), [processed])
  const sorted = useMemo(() => sort(filtered), [filtered])
  
  const handleA = useCallback(() => {...}, [dep1])
  const handleB = useCallback(() => {...}, [dep2])
  const handleC = useCallback(() => {...}, [dep3])
  
  // 真正的业务逻辑淹没在优化代码中...
}`}</pre>
        </div>
        
        <div className="pain-item">
          <h4>3. 优化本身有成本</h4>
          <pre>{`// useMemo/useCallback 不是免费的！
// 它们需要：
// - 额外的内存存储缓存值
// - 每次渲染比较依赖数组
// - 有时候重新计算比缓存更快

// ❌ 过度优化反而更慢
const name = useMemo(() => firstName + lastName, [firstName, lastName])`}</pre>
        </div>
        
        <div className="pain-item">
          <h4>4. 心智负担</h4>
          <ul>
            <li>什么时候该用 useMemo？</li>
            <li>什么时候该用 useCallback？</li>
            <li>子组件需要 memo 吗？</li>
            <li>依赖数组写对了吗？</li>
            <li>会不会造成过期闭包？</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 5: 常见错误示例
// ============================================

export function CommonMistakes() {
  const [count, setCount] = useState(0)
  
  return (
    <div className="demo-box advanced">
      <h3>⚠️ 常见错误</h3>
      
      <div className="mistake-examples">
        <div className="mistake">
          <h4>❌ 错误 1：漏掉依赖</h4>
          <pre>{`const [count, setCount] = useState(0)
const [multiplier, setMultiplier] = useState(2)

// ❌ 漏掉了 multiplier
const result = useMemo(() => {
  return count * multiplier
}, [count])  // multiplier 变化时不会更新！`}</pre>
        </div>
        
        <div className="mistake">
          <h4>❌ 错误 2：对象/数组依赖</h4>
          <pre>{`// ❌ options 每次渲染都是新对象
const options = { page: 1, limit: 10 }

const data = useMemo(() => {
  return fetchData(options)
}, [options])  // 每次都会重新获取！

// ✅ 正确做法：分解为原始值
const data = useMemo(() => {
  return fetchData({ page, limit })
}, [page, limit])`}</pre>
        </div>
        
        <div className="mistake">
          <h4>❌ 错误 3：useCallback 没有 memo</h4>
          <pre>{`// useCallback 单独使用是没意义的！
const handleClick = useCallback(() => {
  console.log('click')
}, [])

// ❌ 子组件没有 memo，照样重新渲染
<ChildComponent onClick={handleClick} />

// ✅ 必须配合 memo 使用
const MemoChild = memo(ChildComponent)`}</pre>
        </div>
      </div>
      
      <button onClick={() => setCount(c => c + 1)}>
        触发重渲染 ({count})
      </button>
    </div>
  )
}

// ============================================
// 📖 Part 6: 问题总结
// ============================================

export function ProblemSummary() {
  return (
    <div className="demo-box reusable">
      <h3>📝 问题总结</h3>
      
      <div className="summary-content">
        <div className="problem-box">
          <h4>手动优化的问题</h4>
          <table>
            <tbody>
              <tr>
                <td>🔴 代码臃肿</td>
                <td>业务逻辑被优化代码淹没</td>
              </tr>
              <tr>
                <td>🔴 容易出错</td>
                <td>依赖数组管理困难</td>
              </tr>
              <tr>
                <td>🔴 心智负担</td>
                <td>需要不断思考何时优化</td>
              </tr>
              <tr>
                <td>🔴 团队协作</td>
                <td>新人难以掌握，代码审查成本高</td>
              </tr>
              <tr>
                <td>🔴 过度/不足</td>
                <td>很难找到正确的平衡点</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div className="solution-preview">
          <h4>💡 理想的解决方案</h4>
          <ul>
            <li>自动识别需要缓存的值</li>
            <li>自动追踪依赖关系</li>
            <li>零心智负担</li>
            <li>零代码改动</li>
          </ul>
          <p className="highlight">这就是 <strong>React Compiler</strong> 的目标！</p>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 📚 主组件
// ============================================
export function Lesson09_ManualOptimization() {
  return (
    <div className="lesson">
      <div className="key-points">
        <h3>📚 手动优化的困境</h3>
        <ul>
          <li>
            <strong>useMemo：</strong>缓存计算结果，避免重复计算
          </li>
          <li>
            <strong>useCallback：</strong>缓存函数引用，配合 memo 使用
          </li>
          <li>
            <strong>memo：</strong>浅比较 props，跳过不必要的渲染
          </li>
          <li>
            <strong>痛点：</strong>依赖管理困难、代码臃肿、心智负担重
          </li>
        </ul>
      </div>
      
      <div className="demos single">
        <RerenderExplanation />
      </div>
      
      <div className="demos">
        <WithoutOptimization />
        <WithOptimization />
      </div>
      
      <div className="demos single">
        <OptimizationPainPoints />
      </div>
      
      <div className="demos">
        <CommonMistakes />
        <ProblemSummary />
      </div>
      
      <div className="next-hint">
        <p>🎯 <strong>下一节预告</strong></p>
        <p>React Compiler 如何自动解决这些问题？让我们一起探索！</p>
      </div>
    </div>
  )
}
