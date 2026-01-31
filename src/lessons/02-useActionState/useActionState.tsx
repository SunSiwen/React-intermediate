/**
 * 🎯 React 19 - useActionState 深度解析
 * 
 * useActionState 是 React 19 最重要的新 Hook 之一
 * 它解决了表单处理中最繁琐的问题：状态管理
 * 
 * 📚 API 签名：
 * const [state, formAction, isPending] = useActionState(actionFn, initialState)
 * 
 * 参数：
 * - actionFn: (previousState, formData) => newState  异步 action 函数
 * - initialState: 初始状态值
 * 
 * 返回值：
 * - state: 当前状态（action 的返回值）
 * - formAction: 绑定到 form action 的函数
 * - isPending: 是否正在执行
 */

import { useActionState, useState } from 'react'

// ============================================
// 🔴 对比：不使用 useActionState
// ============================================
export function WithoutUseActionState() {
  // 😫 需要手动管理 3 个状态
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  async function handleAction(formData: FormData) {
    setIsPending(true)  // 手动设置
    setError(null)      // 手动清除
    
    try {
      const email = formData.get('email') as string
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      if (!email.includes('@')) {
        throw new Error('请输入有效的邮箱地址')
      }
      
      setResult({ success: true, message: `订阅成功: ${email}` })
    } catch (err) {
      setError((err as Error).message)
      setResult(null)
    } finally {
      setIsPending(false)  // 手动重置
    }
  }

  return (
    <div className="demo-box old-way">
      <h3>🔴 不使用 useActionState</h3>
      <p className="note">需要 3 个 useState + try/catch/finally</p>
      
      <form action={handleAction}>
        <input type="email" name="email" placeholder="输入邮箱" disabled={isPending} />
        <button type="submit" disabled={isPending}>
          {isPending ? '订阅中...' : '订阅'}
        </button>
      </form>
      
      {error && <p className="error">❌ {error}</p>}
      {result?.success && <p className="success">✅ {result.message}</p>}
      
      <div className="code-note">
        <code>const [result, setResult] = useState(null)</code><br/>
        <code>const [error, setError] = useState(null)</code><br/>
        <code>const [isPending, setIsPending] = useState(false)</code>
      </div>
    </div>
  )
}

// ============================================
// 🟢 使用 useActionState（基础用法）
// ============================================

// 定义状态类型
type FormState = {
  success: boolean
  message: string
} | null

export function WithUseActionState() {
  // 🎯 一个 Hook 搞定所有状态！
  const [state, formAction, isPending] = useActionState(subscribeAction, null)

  // Action 函数：注意第一个参数是 previousState
  async function subscribeAction(
    _previousState: FormState,  // 👈 React 自动传入上一次的状态（这里暂未使用）
    formData: FormData
  ): Promise<FormState> {
    const email = formData.get('email') as string
    
    // 模拟网络请求
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // 验证
    if (!email.includes('@')) {
      return { success: false, message: '请输入有效的邮箱地址' }
    }
    
    // 成功
    return { success: true, message: `订阅成功: ${email}` }
  }

  return (
    <div className="demo-box new-way">
      <h3>🟢 使用 useActionState</h3>
      <p className="note">一个 Hook 自动管理所有状态</p>
      
      {/* formAction 直接绑定到 action */}
      <form action={formAction}>
        <input type="email" name="email" placeholder="输入邮箱" disabled={isPending} />
        <button type="submit" disabled={isPending}>
          {isPending ? '订阅中...' : '订阅'}
        </button>
      </form>
      
      {state?.success === false && <p className="error">❌ {state.message}</p>}
      {state?.success === true && <p className="success">✅ {state.message}</p>}
      
      <div className="code-note">
        <code>const [state, formAction, isPending] = useActionState(fn, null)</code>
      </div>
    </div>
  )
}

// ============================================
// 🔵 进阶：利用 previousState 实现累积状态
// ============================================

type TodoState = {
  todos: string[]
  lastAdded: string | null
}

export function UseActionStateAdvanced() {
  const [state, formAction, isPending] = useActionState(addTodoAction, {
    todos: [],
    lastAdded: null
  })

  async function addTodoAction(
    previousState: TodoState,
    formData: FormData
  ): Promise<TodoState> {
    const todo = formData.get('todo') as string
    
    await new Promise(resolve => setTimeout(resolve, 500))
    
    if (!todo.trim()) {
      return previousState  // 返回原状态，不做改变
    }
    
    // 🎯 利用 previousState 累积状态
    return {
      todos: [...previousState.todos, todo],
      lastAdded: todo
    }
  }

  return (
    <div className="demo-box advanced">
      <h3>🔵 进阶：累积状态</h3>
      <p className="note">previousState 让你可以基于历史状态更新</p>
      
      <form action={formAction}>
        <input type="text" name="todo" placeholder="添加待办事项" disabled={isPending} />
        <button type="submit" disabled={isPending}>
          {isPending ? '添加中...' : '添加'}
        </button>
      </form>
      
      {state.lastAdded && (
        <p className="success">✅ 刚添加: {state.lastAdded}</p>
      )}
      
      <ul className="todo-list">
        {state.todos.map((todo, i) => (
          <li key={i}>{todo}</li>
        ))}
      </ul>
      
      <div className="code-note">
        <code>previousState.todos → [...todos, newTodo]</code>
      </div>
    </div>
  )
}

// ============================================
// 📚 知识点总结
// ============================================
export function Lesson02_UseActionState() {
  return (
    <div className="lesson">
      <div className="key-points">
        <h3>📚 useActionState 核心知识点</h3>
        <ul>
          <li>
            <strong>API 签名：</strong>
            <code>const [state, formAction, isPending] = useActionState(fn, initialState)</code>
          </li>
          <li>
            <strong>Action 函数签名：</strong>
            <code>(previousState, formData) =&gt; newState</code>
          </li>
          <li>
            <strong>自动管理：</strong> isPending 状态自动更新，无需手动 try/catch
          </li>
          <li>
            <strong>状态累积：</strong> previousState 参数让你可以基于历史状态更新
          </li>
          <li>
            <strong>错误处理：</strong> 通过返回值表示错误状态，而非抛出异常
          </li>
        </ul>
      </div>
      
      <div className="comparison-table">
        <h3>🔄 新旧对比</h3>
        <table>
          <thead>
            <tr>
              <th>方面</th>
              <th>旧方式</th>
              <th>useActionState</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>状态管理</td>
              <td>多个 useState</td>
              <td>一个 Hook 全搞定</td>
            </tr>
            <tr>
              <td>Loading 状态</td>
              <td>手动设置 isPending</td>
              <td>自动提供 isPending</td>
            </tr>
            <tr>
              <td>错误处理</td>
              <td>try/catch + setError</td>
              <td>返回值包含错误信息</td>
            </tr>
            <tr>
              <td>代码量</td>
              <td>~20 行</td>
              <td>~10 行</td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div className="demos">
        <WithoutUseActionState />
        <WithUseActionState />
      </div>
      
      <div className="demos single">
        <UseActionStateAdvanced />
      </div>
      
      <div className="next-hint">
        <p>💡 <strong>思考：</strong>目前按钮的 disabled 状态需要在父组件处理...</p>
        <p>如果按钮是独立的子组件呢？下一节 <code>useFormStatus</code> 将解决这个问题！</p>
      </div>
    </div>
  )
}
