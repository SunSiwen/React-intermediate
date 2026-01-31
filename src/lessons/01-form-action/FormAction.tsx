/**
 * 🎯 React 19 Actions - 表单交互的革命
 * 
 * 在 React 18 及之前，处理表单通常需要：
 * - useState 管理输入值
 * - useState 管理 loading 状态
 * - useState 管理 error 状态
 * - onSubmit 事件处理 + e.preventDefault()
 * 
 * React 19 引入了 Actions，让这一切变得简单！
 */

import { useState } from 'react'

// ============================================
// 🔴 旧方式：React 18 的传统做法
// ============================================
export function OldWay() {
  const [name, setName] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()  // 必须阻止默认行为
    setIsPending(true)
    setError(null)
    
    try {
      // 模拟 API 调用
      await new Promise(resolve => setTimeout(resolve, 1000))
      if (name.length < 2) {
        throw new Error('名字太短了！')
      }
      setResult(`欢迎, ${name}!`)
      setName('')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="demo-box old-way">
      <h3>🔴 旧方式 (React 18)</h3>
      <p className="note">需要手动管理多个状态</p>
      
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="输入你的名字"
          disabled={isPending}
        />
        <button type="submit" disabled={isPending}>
          {isPending ? '提交中...' : '提交'}
        </button>
      </form>
      
      {error && <p className="error">❌ {error}</p>}
      {result && <p className="success">✅ {result}</p>}
    </div>
  )
}

// ============================================
// 🟢 新方式：React 19 的 form action
// ============================================
export function NewWay() {
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  // 🎯 Action 函数：直接接收 FormData
  async function submitAction(formData: FormData) {
    setIsPending(true)
    setError(null)
    
    const name = formData.get('name') as string
    
    try {
      // 模拟 API 调用
      await new Promise(resolve => setTimeout(resolve, 1000))
      if (name.length < 2) {
        throw new Error('名字太短了！')
      }
      setResult(`欢迎, ${name}!`)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="demo-box new-way">
      <h3>🟢 新方式 (React 19 - form action)</h3>
      <p className="note">使用 form 的 action 属性直接绑定异步函数</p>
      
      {/* 🎯 关键变化：action 属性直接接收函数！ */}
      <form action={submitAction}>
        {/* 使用 name 属性，而不是 value+onChange */}
        <input
          type="text"
          name="name"
          placeholder="输入你的名字"
          disabled={isPending}
        />
        <button type="submit" disabled={isPending}>
          {isPending ? '提交中...' : '提交'}
        </button>
      </form>
      
      {error && <p className="error">❌ {error}</p>}
      {result && <p className="success">✅ {result}</p>}
    </div>
  )
}

// ============================================
// 📚 主要知识点展示
// ============================================
export function Lesson01_FormAction() {
  return (
    <div className="lesson">
      <div className="key-points">
        <h3>📚 核心知识点</h3>
        <ul>
          <li><code>&lt;form action=&#123;fn&#125;&gt;</code> - action 可以直接绑定函数</li>
          <li>函数接收 <code>FormData</code> 对象，自动收集表单数据</li>
          <li>不需要 <code>e.preventDefault()</code></li>
          <li>使用 <code>name</code> 属性而非受控组件模式</li>
        </ul>
      </div>
      
      <div className="demos">
        <OldWay />
        <NewWay />
      </div>
      
      <div className="next-hint">
        <p>💡 <strong>思考：</strong>新方式还是需要手动管理 isPending 和 error 状态...</p>
        <p>下一节我们将学习 <code>useActionState</code>，它会自动帮我们处理这些！</p>
      </div>
    </div>
  )
}
