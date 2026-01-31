/**
 * 🎯 React 19 - ref 作为 Prop（告别 forwardRef）
 * 
 * React 19 之前，如果你想在函数组件上使用 ref，必须用 forwardRef 包裹
 * React 19 简化了这个过程：ref 现在可以直接作为 prop 传递！
 * 
 * 这是一个重大的 DX (Developer Experience) 改进
 */

import { useRef, useState, forwardRef } from 'react'

// ============================================
// 📖 Part 1: 旧方式 - forwardRef
// ============================================

// 🔴 React 18 及之前：必须使用 forwardRef
const OldInput = forwardRef<HTMLInputElement, { placeholder?: string }>(
  function OldInput({ placeholder }, ref) {
    return (
      <input
        ref={ref}
        className="custom-input"
        placeholder={placeholder}
      />
    )
  }
)

export function OldWayDemo() {
  const inputRef = useRef<HTMLInputElement>(null)

  const focusInput = () => {
    inputRef.current?.focus()
  }

  return (
    <div className="demo-box old-way">
      <h3>🔴 旧方式：forwardRef</h3>
      <p className="note">需要用 forwardRef 包裹组件</p>
      
      <div className="input-demo">
        <OldInput ref={inputRef} placeholder="点击按钮聚焦..." />
        <button onClick={focusInput}>聚焦输入框</button>
      </div>
      
      <div className="code-note">
        <pre>{`const OldInput = forwardRef(
  function OldInput({ placeholder }, ref) {
    return <input ref={ref} ... />
  }
)`}</pre>
        <span className="warning">⚠️ 语法繁琐，需要额外包裹</span>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 2: 新方式 - ref 作为 Prop
// ============================================

// 🟢 React 19：ref 直接作为 prop！
function NewInput({ 
  placeholder, 
  ref  // 🎯 ref 现在是普通的 prop！
}: { 
  placeholder?: string
  ref?: React.Ref<HTMLInputElement>
}) {
  return (
    <input
      ref={ref}
      className="custom-input"
      placeholder={placeholder}
    />
  )
}

export function NewWayDemo() {
  const inputRef = useRef<HTMLInputElement>(null)

  const focusInput = () => {
    inputRef.current?.focus()
  }

  return (
    <div className="demo-box new-way">
      <h3>🟢 新方式：ref 作为 Prop</h3>
      <p className="note">ref 直接作为普通 prop 传递</p>
      
      <div className="input-demo">
        <NewInput ref={inputRef} placeholder="点击按钮聚焦..." />
        <button onClick={focusInput}>聚焦输入框</button>
      </div>
      
      <div className="code-note">
        <pre>{`function NewInput({ placeholder, ref }) {
  return <input ref={ref} ... />
}`}</pre>
        <span className="success">✅ 简洁！像普通 prop 一样使用</span>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 3: 实际应用 - 自定义组件
// ============================================

// 自定义按钮组件
function CustomButton({ 
  children, 
  variant = 'primary',
  ref 
}: { 
  children: React.ReactNode
  variant?: 'primary' | 'secondary'
  ref?: React.Ref<HTMLButtonElement>
}) {
  return (
    <button
      ref={ref}
      className={`custom-button ${variant}`}
    >
      {children}
    </button>
  )
}

// 自定义卡片组件（暴露多个元素的 ref）
function Card({ 
  title, 
  children,
  cardRef,
  titleRef
}: { 
  title: string
  children: React.ReactNode
  cardRef?: React.Ref<HTMLDivElement>
  titleRef?: React.Ref<HTMLHeadingElement>
}) {
  return (
    <div ref={cardRef} className="card-component">
      <h4 ref={titleRef}>{title}</h4>
      <div>{children}</div>
    </div>
  )
}

export function PracticalExample() {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [log, setLog] = useState<string[]>([])

  const addLog = (msg: string) => {
    setLog(prev => [...prev.slice(-2), msg])
  }

  return (
    <div className="demo-box advanced">
      <h3>🔵 实际应用</h3>
      <p className="note">自定义组件轻松暴露 ref</p>
      
      <div className="component-demo">
        <CustomButton 
          ref={buttonRef}
          variant="primary"
        >
          自定义按钮
        </CustomButton>
        
        <button onClick={() => {
          addLog(`按钮宽度: ${buttonRef.current?.offsetWidth}px`)
        }}>
          获取按钮尺寸
        </button>
      </div>
      
      <Card 
        cardRef={cardRef}
        titleRef={titleRef}
        title="自定义卡片"
      >
        <p>卡片内容...</p>
        <button onClick={() => {
          addLog(`卡片高度: ${cardRef.current?.offsetHeight}px`)
          addLog(`标题: ${titleRef.current?.textContent}`)
        }}>
          获取卡片信息
        </button>
      </Card>
      
      {log.length > 0 && (
        <div className="log-output">
          {log.map((msg, i) => <p key={i}>{msg}</p>)}
        </div>
      )}
    </div>
  )
}

// ============================================
// 📖 Part 4: 对比总结
// ============================================

export function ComparisonSummary() {
  return (
    <div className="demo-box warning-box">
      <h3>🔄 新旧对比</h3>
      
      <div className="comparison-grid">
        <div className="compare-item">
          <h4>React 18 (forwardRef)</h4>
          <pre>{`// 定义组件
const Input = forwardRef(
  function Input(props, ref) {
    return <input ref={ref} {...props} />
  }
)

// 类型定义繁琐
const Input = forwardRef<
  HTMLInputElement,
  InputProps
>((props, ref) => { ... })`}</pre>
        </div>
        
        <div className="compare-item">
          <h4>React 19 (ref as prop)</h4>
          <pre>{`// 定义组件
function Input({ ref, ...props }) {
  return <input ref={ref} {...props} />
}

// 类型定义简单
function Input({ 
  ref 
}: { 
  ref?: React.Ref<HTMLInputElement>
}) { ... }`}</pre>
        </div>
      </div>
      
      <div className="benefits">
        <h4>✨ 优势</h4>
        <ul>
          <li>代码更简洁，减少样板代码</li>
          <li>类型推断更好</li>
          <li>与其他 props 一致的心智模型</li>
          <li>更容易传递多个 ref</li>
        </ul>
      </div>
    </div>
  )
}

// ============================================
// 📚 主组件
// ============================================
export function Lesson07_RefAsProp() {
  return (
    <div className="lesson">
      <div className="key-points">
        <h3>📚 ref 作为 Prop 核心知识点</h3>
        <ul>
          <li>
            <strong>React 19：</strong>ref 可以直接作为普通 prop 传递
          </li>
          <li>
            <strong>不再需要：</strong>forwardRef 包裹（但仍然支持）
          </li>
          <li>
            <strong>类型：</strong><code>ref?: React.Ref&lt;HTMLElement&gt;</code>
          </li>
          <li>
            <strong>多个 ref：</strong>可以用不同的 prop 名传递多个 ref
          </li>
        </ul>
      </div>
      
      <div className="demos">
        <OldWayDemo />
        <NewWayDemo />
      </div>
      
      <div className="demos">
        <PracticalExample />
        <ComparisonSummary />
      </div>
      
      <div className="next-hint">
        <p>🎉 <strong>告别 forwardRef 的繁琐！</strong></p>
        <p>React 19 让 ref 的使用变得和普通 prop 一样简单。</p>
      </div>
    </div>
  )
}
