/**
 * 🎯 React 19 - useOptimistic 乐观更新
 * 
 * useOptimistic 让你在异步操作进行时，立即显示预期的结果
 * 如果操作失败，会自动回滚到原始状态
 * 
 * 📚 API 签名：
 * const [optimisticState, addOptimistic] = useOptimistic(state, updateFn)
 * 
 * 参数：
 * - state: 当前真实状态
 * - updateFn: (currentState, optimisticValue) => newOptimisticState
 * 
 * 返回值：
 * - optimisticState: 乐观状态（可能包含待确认的更新）
 * - addOptimistic: 触发乐观更新的函数
 */

import { useOptimistic, useState } from 'react'
import { useFormStatus } from 'react-dom'

// ============================================
// 📖 Part 1: 什么是乐观更新？
// ============================================

export function WhatIsOptimistic() {
  return (
    <div className="demo-box warning-box">
      <h3>💡 什么是乐观更新？</h3>
      
      <div className="explanation">
        <div className="scenario">
          <h4>传统方式（悲观更新）</h4>
          <ol>
            <li>用户点击"点赞"</li>
            <li>显示 Loading...</li>
            <li>等待服务器响应（1-2秒）</li>
            <li>更新 UI</li>
          </ol>
          <p className="result bad">😕 用户体验差，感觉卡顿</p>
        </div>
        
        <div className="scenario">
          <h4>乐观更新</h4>
          <ol>
            <li>用户点击"点赞"</li>
            <li><strong>立即</strong>更新 UI（假设会成功）</li>
            <li>后台发送请求</li>
            <li>如果失败，自动回滚</li>
          </ol>
          <p className="result good">😊 即时反馈，体验流畅</p>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 2: 传统方式 vs useOptimistic
// ============================================

// 模拟 API（有 30% 概率失败）
async function likePost(): Promise<boolean> {
  await new Promise(resolve => setTimeout(resolve, 1500))
  if (Math.random() < 0.3) {
    throw new Error('网络错误，请重试')
  }
  return true
}

// 🔴 传统方式
export function TraditionalLike() {
  const [likes, setLikes] = useState(42)
  const [isLiking, setIsLiking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLike = async () => {
    setIsLiking(true)
    setError(null)
    
    try {
      await likePost()
      setLikes(prev => prev + 1)  // 成功后才更新
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsLiking(false)
    }
  }

  return (
    <div className="demo-box old-way">
      <h3>🔴 传统方式（悲观更新）</h3>
      <p className="note">等待服务器响应后才更新 UI</p>
      
      <div className="like-demo">
        <span className="like-count">❤️ {likes}</span>
        <button onClick={handleLike} disabled={isLiking}>
          {isLiking ? '⏳ 处理中...' : '👍 点赞'}
        </button>
      </div>
      
      {error && <p className="error">❌ {error}</p>}
      
      <div className="code-note">
        <code>await likePost()</code><br/>
        <code>setLikes(prev =&gt; prev + 1)</code><br/>
        <span className="warning">用户要等 1.5 秒才能看到变化</span>
      </div>
    </div>
  )
}

// 🟢 使用 useOptimistic
export function OptimisticLike() {
  const [likes, setLikes] = useState(42)
  const [error, setError] = useState<string | null>(null)
  
  // 🎯 useOptimistic：立即显示乐观状态
  const [optimisticLikes, addOptimisticLike] = useOptimistic(
    likes,
    (currentLikes) => currentLikes + 1
  )

  const handleLike = async () => {
    setError(null)
    addOptimisticLike(1)  // 🎯 立即更新 UI！
    
    try {
      await likePost()
      setLikes(prev => prev + 1)  // 确认真实状态
    } catch (err) {
      // 失败时自动回滚（因为 likes 没变）
      setError((err as Error).message)
    }
  }

  return (
    <div className="demo-box new-way">
      <h3>🟢 使用 useOptimistic</h3>
      <p className="note">立即显示预期结果，失败自动回滚</p>
      
      <div className="like-demo">
        <span className="like-count">❤️ {optimisticLikes}</span>
        <button onClick={handleLike}>👍 点赞</button>
      </div>
      
      {error && <p className="error">❌ {error}（已回滚）</p>}
      
      <div className="code-note">
        <code>addOptimisticLike(1)</code> {/* 立即更新 */}<br/>
        <code>await likePost()</code><br/>
        <span className="success">✅ 用户立即看到变化！</span>
      </div>
    </div>
  )
}

// ============================================
// 📖 Part 3: useOptimistic + Form Action
// ============================================

type Message = {
  id: number
  text: string
  sending?: boolean  // 乐观状态标记
}

// 模拟发送消息
async function sendMessage(text: string): Promise<Message> {
  await new Promise(resolve => setTimeout(resolve, 1500))
  if (Math.random() < 0.2) {
    throw new Error('发送失败')
  }
  return { id: Date.now(), text }
}

export function OptimisticMessages() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: '你好！' },
    { id: 2, text: '欢迎学习 React 19' },
  ])
  
  // 🎯 乐观状态：包含正在发送的消息
  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (currentMessages, newMessage: Message) => [
      ...currentMessages,
      { ...newMessage, sending: true }  // 标记为发送中
    ]
  )
  
  async function formAction(formData: FormData) {
    const text = formData.get('message') as string
    if (!text.trim()) return
    
    const optimisticMessage = { id: Date.now(), text }
    addOptimisticMessage(optimisticMessage)  // 🎯 立即显示
    
    try {
      const confirmedMessage = await sendMessage(text)
      setMessages(prev => [...prev, confirmedMessage])
    } catch {
      // 失败时乐观消息会自动消失（回滚到 messages）
    }
  }

  return (
    <div className="demo-box reusable">
      <h3>🟣 实战：即时消息</h3>
      <p className="note">发送消息立即显示，失败自动移除</p>
      
      <div className="message-list">
        {optimisticMessages.map(msg => (
          <div 
            key={msg.id} 
            className={`message ${msg.sending ? 'sending' : ''}`}
          >
            {msg.text}
            {msg.sending && <span className="sending-indicator">发送中...</span>}
          </div>
        ))}
      </div>
      
      <form action={formAction} className="message-form">
        <MessageInput />
        <SubmitButton />
      </form>
    </div>
  )
}

function MessageInput() {
  const { pending } = useFormStatus()
  return (
    <input 
      type="text" 
      name="message" 
      placeholder="输入消息..." 
      disabled={pending}
    />
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending}>
      {pending ? '发送中...' : '发送'}
    </button>
  )
}

// ============================================
// 📖 Part 4: useOptimistic + useActionState
// ============================================

type TodoItem = {
  id: number
  text: string
  completed: boolean
  pending?: boolean
}

// 模拟 API 调用（移到组件外部）
async function toggleTodoAPI(): Promise<boolean> {
  await new Promise(resolve => setTimeout(resolve, 1000))
  // 20% 概率失败
  return Math.random() >= 0.2
}

export function OptimisticTodos() {
  const [todos, setTodos] = useState<TodoItem[]>([
    { id: 1, text: '学习 React 19', completed: false },
    { id: 2, text: '理解 useOptimistic', completed: false },
  ])
  
  const [optimisticTodos, addOptimistic] = useOptimistic(
    todos,
    (currentTodos, { id, completed }: { id: number; completed: boolean }) =>
      currentTodos.map(todo =>
        todo.id === id ? { ...todo, completed, pending: true } : todo
      )
  )

  const toggleTodo = async (id: number, completed: boolean) => {
    addOptimistic({ id, completed })
    
    const success = await toggleTodoAPI()
    
    if (!success) {
      // 失败时会自动回滚（因为 todos 没变）
      return
    }
    
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? { ...todo, completed } : todo
      )
    )
  }

  return (
    <div className="demo-box advanced">
      <h3>🔵 进阶：Todo 切换</h3>
      <p className="note">切换完成状态，立即反馈</p>
      
      <ul className="todo-list-optimistic">
        {optimisticTodos.map(todo => (
          <li 
            key={todo.id}
            className={`${todo.completed ? 'completed' : ''} ${todo.pending ? 'pending' : ''}`}
          >
            <label>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={(e) => toggleTodo(todo.id, e.target.checked)}
              />
              <span>{todo.text}</span>
              {todo.pending && <span className="pending-badge">同步中...</span>}
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ============================================
// 📚 主组件
// ============================================
export function Lesson06_UseOptimistic() {
  return (
    <div className="lesson">
      <div className="key-points">
        <h3>📚 useOptimistic 核心知识点</h3>
        <ul>
          <li>
            <strong>API：</strong>
            <code>const [optimisticState, addOptimistic] = useOptimistic(state, updateFn)</code>
          </li>
          <li>
            <strong>立即反馈：</strong>调用 addOptimistic 后 UI 立即更新
          </li>
          <li>
            <strong>自动回滚：</strong>当真实 state 没变时，乐观状态自动消失
          </li>
          <li>
            <strong>最佳实践：</strong>用 sending/pending 标记区分乐观状态和真实状态
          </li>
        </ul>
      </div>
      
      <div className="demos single">
        <WhatIsOptimistic />
      </div>
      
      <div className="demos">
        <TraditionalLike />
        <OptimisticLike />
      </div>
      
      <div className="demos">
        <OptimisticMessages />
        <OptimisticTodos />
      </div>
      
      <div className="next-hint">
        <p>🎉 <strong>useOptimistic 让交互更流畅！</strong></p>
        <p>适用场景：点赞、收藏、发送消息、切换状态等需要即时反馈的操作</p>
      </div>
    </div>
  )
}
