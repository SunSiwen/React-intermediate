/**
 * 🎯 React 19 - useFormStatus 深度解析
 * 
 * useFormStatus 解决了一个重要问题：
 * 在子组件中获取父级 <form> 的提交状态
 * 
 * 📚 API 签名：
 * const { pending, data, method, action } = useFormStatus()
 * 
 * 返回值：
 * - pending: 表单是否正在提交
 * - data: FormData 对象（正在提交的数据）
 * - method: 提交方法 ('get' | 'post')
 * - action: 当前执行的 action 函数引用
 * 
 * ⚠️ 重要限制：
 * - 必须在 <form> 的子组件中使用
 * - 不能在包含 <form> 的同一组件中使用
 */

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

// ============================================
// 🔴 问题演示：为什么需要 useFormStatus？
// ============================================
export function ProblemDemo() {
  const [state, formAction, isPending] = useActionState(async (_prev: string | null, formData: FormData) => {
    await new Promise(resolve => setTimeout(resolve, 1500))
    return `提交成功: ${formData.get('name')}`
  }, null)

  return (
    <div className="demo-box old-way">
      <h3>🔴 问题：Prop Drilling</h3>
      <p className="note">isPending 需要层层传递给子组件</p>
      
      <form action={formAction}>
        <input type="text" name="name" placeholder="输入名字" disabled={isPending} />
        {/* 😫 必须把 isPending 传递给每个需要的子组件 */}
        <SubmitButtonWithProp isPending={isPending} />
      </form>
      
      {state && <p className="success">✅ {state}</p>}
      
      <div className="code-note">
        <code>&lt;SubmitButton isPending=&#123;isPending&#125; /&gt;</code><br/>
        <span className="warning">⚠️ 如果层级更深，props 要一直传下去</span>
      </div>
    </div>
  )
}

// 需要接收 props 的按钮组件
function SubmitButtonWithProp({ isPending }: { isPending: boolean }) {
  return (
    <button type="submit" disabled={isPending}>
      {isPending ? '提交中...' : '提交'}
    </button>
  )
}

// ============================================
// 🟢 解决方案：useFormStatus
// ============================================
export function SolutionDemo() {
  const [state, formAction] = useActionState(async (_prev: string | null, formData: FormData) => {
    await new Promise(resolve => setTimeout(resolve, 1500))
    return `提交成功: ${formData.get('name')}`
  }, null)

  return (
    <div className="demo-box new-way">
      <h3>🟢 解决方案：useFormStatus</h3>
      <p className="note">子组件自己获取表单状态，无需 props</p>
      
      <form action={formAction}>
        {/* 🎯 输入框组件自己获取 pending 状态 */}
        <FormInput />
        {/* 🎯 按钮组件自己获取 pending 状态 */}
        <SubmitButton />
      </form>
      
      {state && <p className="success">✅ {state}</p>}
      
      <div className="code-note">
        <code>&lt;SubmitButton /&gt;</code><br/>
        <span className="success">✅ 无需传递任何 props!</span>
      </div>
    </div>
  )
}

// 🎯 使用 useFormStatus 的输入框组件
function FormInput() {
  const { pending } = useFormStatus()
  
  return (
    <input 
      type="text" 
      name="name" 
      placeholder="输入名字" 
      disabled={pending}  // 自动获取状态！
    />
  )
}

// 🎯 使用 useFormStatus 的按钮组件
function SubmitButton() {
  const { pending } = useFormStatus()
  
  return (
    <button type="submit" disabled={pending}>
      {pending ? '提交中...' : '提交'}
    </button>
  )
}

// ============================================
// 🔵 进阶：useFormStatus 的完整返回值
// ============================================
export function AdvancedFormStatus() {
  const [, formAction] = useActionState(async () => {
    await new Promise(resolve => setTimeout(resolve, 2000))
    return null
  }, null)

  return (
    <div className="demo-box advanced">
      <h3>🔵 进阶：完整返回值</h3>
      <p className="note">useFormStatus 返回多个有用的值</p>
      
      <form action={formAction}>
        <input type="text" name="username" placeholder="用户名" />
        <input type="email" name="email" placeholder="邮箱" />
        <FormStatusDisplay />
        <SubmitButton />
      </form>
    </div>
  )
}

// 显示完整的表单状态
function FormStatusDisplay() {
  const status = useFormStatus()
  
  if (!status.pending) {
    return <div className="status-box">📋 等待提交...</div>
  }
  
  return (
    <div className="status-box submitting">
      <p><strong>🔄 正在提交中...</strong></p>
      <p>方法: <code>{status.method}</code></p>
      <p>数据:</p>
      <ul>
        {status.data && Array.from(status.data.entries()).map((entry) => (
          <li key={entry[0]}><code>{entry[0]}</code>: {String(entry[1])}</li>
        ))}
      </ul>
    </div>
  )
}

// ============================================
// ⚠️ 常见错误示范
// ============================================
export function CommonMistake() {
  // ❌ 错误！useFormStatus 必须在 form 的子组件中使用
  // const { pending } = useFormStatus()  // 这里无法获取任何表单状态

  return (
    <div className="demo-box warning-box">
      <h3>⚠️ 常见错误</h3>
      <p className="note">useFormStatus 的使用限制</p>
      
      <div className="mistake-example">
        <h4>❌ 错误用法：</h4>
        <pre>{`function MyForm() {
  // ❌ 在包含 form 的组件中调用
  const { pending } = useFormStatus()
  
  return (
    <form action={...}>
      <button disabled={pending}>提交</button>
    </form>
  )
}`}</pre>
        
        <h4>✅ 正确用法：</h4>
        <pre>{`function MyForm() {
  return (
    <form action={...}>
      <SubmitButton />  {/* 子组件中使用 */}
    </form>
  )
}

function SubmitButton() {
  // ✅ 在 form 的子组件中调用
  const { pending } = useFormStatus()
  return <button disabled={pending}>提交</button>
}`}</pre>
      </div>
    </div>
  )
}

// ============================================
// 🟣 实战：创建可复用的表单组件库
// ============================================
export function ReusableComponents() {
  const [state, formAction] = useActionState(async (_prev: { message: string } | null, formData: FormData) => {
    await new Promise(resolve => setTimeout(resolve, 1500))
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    
    if (password.length < 6) {
      return { message: '密码至少 6 位' }
    }
    
    return { message: `登录成功: ${email}` }
  }, null)

  return (
    <div className="demo-box reusable">
      <h3>🟣 实战：可复用组件库</h3>
      <p className="note">这些组件可以在任何表单中使用</p>
      
      <form action={formAction} className="login-form">
        <FormField label="邮箱" name="email" type="email" placeholder="your@email.com" />
        <FormField label="密码" name="password" type="password" placeholder="至少6位" />
        <FormSubmitButton>登录</FormSubmitButton>
      </form>
      
      {state && (
        <p className={state.message.includes('成功') ? 'success' : 'error'}>
          {state.message.includes('成功') ? '✅' : '❌'} {state.message}
        </p>
      )}
    </div>
  )
}

// 🎯 可复用的表单字段组件
function FormField({ 
  label, 
  name, 
  type = 'text',
  placeholder 
}: { 
  label: string
  name: string
  type?: string
  placeholder?: string
}) {
  const { pending } = useFormStatus()
  
  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        disabled={pending}
      />
    </div>
  )
}

// 🎯 可复用的提交按钮组件
function FormSubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus()
  
  return (
    <button type="submit" disabled={pending} className="submit-btn">
      {pending ? (
        <>
          <span className="spinner"></span>
          处理中...
        </>
      ) : children}
    </button>
  )
}

// ============================================
// 📚 知识点总结
// ============================================
export function Lesson03_UseFormStatus() {
  return (
    <div className="lesson">
      <div className="key-points">
        <h3>📚 useFormStatus 核心知识点</h3>
        <ul>
          <li>
            <strong>API 签名：</strong>
            <code>const &#123; pending, data, method, action &#125; = useFormStatus()</code>
          </li>
          <li>
            <strong>核心作用：</strong>在子组件中获取父级 form 的提交状态
          </li>
          <li>
            <strong>pending：</strong>表单是否正在提交（最常用）
          </li>
          <li>
            <strong>data：</strong>正在提交的 FormData（用于显示提交内容）
          </li>
          <li>
            <strong>⚠️ 限制：</strong>必须在 &lt;form&gt; 的子组件中使用，不能在同一组件
          </li>
        </ul>
      </div>
      
      <div className="comparison-table">
        <h3>🔄 useActionState vs useFormStatus</h3>
        <table>
          <thead>
            <tr>
              <th>特性</th>
              <th>useActionState</th>
              <th>useFormStatus</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>用途</td>
              <td>管理 action 状态和结果</td>
              <td>获取表单提交状态</td>
            </tr>
            <tr>
              <td>使用位置</td>
              <td>任何组件</td>
              <td>必须在 form 子组件</td>
            </tr>
            <tr>
              <td>返回 isPending</td>
              <td>✅ 是</td>
              <td>✅ 是 (叫 pending)</td>
            </tr>
            <tr>
              <td>返回结果数据</td>
              <td>✅ state</td>
              <td>❌ 无</td>
            </tr>
            <tr>
              <td>返回表单数据</td>
              <td>❌ 无</td>
              <td>✅ data</td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div className="demos">
        <ProblemDemo />
        <SolutionDemo />
      </div>
      
      <div className="demos">
        <AdvancedFormStatus />
        <CommonMistake />
      </div>
      
      <div className="demos single">
        <ReusableComponents />
      </div>
      
      <div className="next-hint">
        <p>🎉 <strong>恭喜！</strong>你已经掌握了 React 19 Actions 的核心内容！</p>
        <p>📝 <strong>总结：</strong></p>
        <ul>
          <li><code>form action</code> - 革命性的表单提交方式</li>
          <li><code>useActionState</code> - 自动管理 action 状态</li>
          <li><code>useFormStatus</code> - 子组件获取表单状态</li>
        </ul>
      </div>
    </div>
  )
}
