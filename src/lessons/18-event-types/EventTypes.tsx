/**
 * Lesson 18: React 事件对象的精确类型
 * 
 * 本课程讲解：
 * 1. React 合成事件系统概述
 * 2. 常见事件类型详解
 * 3. 事件处理器类型 vs 事件对象类型
 * 4. 表单事件的精确类型
 * 5. 自定义事件处理的类型安全
 * 6. 实战：构建类型安全的表单组件
 */

import { useState, useCallback } from 'react'

// ============================================
// 1. React 合成事件系统概述
// ============================================

function SyntheticEventBasics() {
  return (
    <section className="lesson-section">
      <h3>1. React 合成事件系统</h3>
      
      <div className="concept-intro">
        <p>
          React 使用<strong>合成事件（SyntheticEvent）</strong>包装原生 DOM 事件，
          提供跨浏览器一致性。TypeScript 为这些事件提供了精确的类型定义。
        </p>
      </div>

      <div className="event-hierarchy">
        <h4>📊 事件类型层次结构</h4>
        <div className="hierarchy-diagram">
          <div className="hierarchy-level base">
            <code>SyntheticEvent&lt;T&gt;</code>
            <span className="desc">所有 React 事件的基类</span>
          </div>
          <div className="hierarchy-children">
            <div className="hierarchy-level">
              <code>MouseEvent&lt;T&gt;</code>
              <span className="desc">鼠标事件</span>
            </div>
            <div className="hierarchy-level">
              <code>KeyboardEvent&lt;T&gt;</code>
              <span className="desc">键盘事件</span>
            </div>
            <div className="hierarchy-level">
              <code>FormEvent&lt;T&gt;</code>
              <span className="desc">表单事件</span>
            </div>
            <div className="hierarchy-level">
              <code>ChangeEvent&lt;T&gt;</code>
              <span className="desc">值变更事件</span>
            </div>
            <div className="hierarchy-level">
              <code>FocusEvent&lt;T&gt;</code>
              <span className="desc">焦点事件</span>
            </div>
            <div className="hierarchy-level more">
              <code>...</code>
              <span className="desc">更多事件类型</span>
            </div>
          </div>
        </div>
      </div>

      <div className="code-example">
        <h4>🔍 SyntheticEvent 的核心属性</h4>
        <div className="code-block">
          <pre>{`interface SyntheticEvent<T = Element, E = Event> {
  // 事件相关
  bubbles: boolean;           // 是否冒泡
  cancelable: boolean;        // 是否可取消
  defaultPrevented: boolean;  // 是否已阻止默认行为
  eventPhase: number;         // 事件阶段
  isTrusted: boolean;         // 是否由用户触发
  type: string;               // 事件类型名称
  timeStamp: number;          // 事件时间戳
  
  // 元素相关
  currentTarget: EventTarget & T;  // 绑定事件的元素
  target: EventTarget;             // 触发事件的元素
  
  // 原生事件
  nativeEvent: E;             // 原生 DOM 事件
  
  // 方法
  preventDefault(): void;     // 阻止默认行为
  stopPropagation(): void;    // 停止冒泡
  persist(): void;            // 保留事件（React 17 后不再需要）
  isDefaultPrevented(): boolean;
  isPropagationStopped(): boolean;
}`}</pre>
        </div>
      </div>

      <div className="key-point">
        <h4>💡 泛型参数 T 的作用</h4>
        <p>
          <code>SyntheticEvent&lt;T&gt;</code> 中的 <code>T</code> 指定了 
          <code>currentTarget</code> 的类型。这让我们可以安全地访问特定元素的属性。
        </p>
        <div className="code-block small">
          <pre>{`// T = HTMLInputElement
const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
  // e.currentTarget 是 HTMLInputElement 类型
  console.log(e.currentTarget.value);  // ✅ 类型安全
  console.log(e.currentTarget.checked); // ✅ 可访问 checkbox 属性
};

// T = HTMLButtonElement  
const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
  // e.currentTarget 是 HTMLButtonElement 类型
  console.log(e.currentTarget.disabled); // ✅ 可访问 button 属性
};`}</pre>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 2. 常见事件类型详解
// ============================================

function CommonEventTypes() {
  // 演示各种事件
  const [logs, setLogs] = useState<string[]>([])
  
  const addLog = (message: string) => {
    setLogs(prev => [...prev.slice(-4), message])
  }

  // 鼠标事件
  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    addLog(`MouseEnter: clientX=${e.clientX}, clientY=${e.clientY}`)
  }

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    addLog(`Click: button=${e.button}, altKey=${e.altKey}`)
  }

  // 键盘事件
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    addLog(`KeyDown: key="${e.key}", code="${e.code}"`)
  }

  // 焦点事件
  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    addLog(`Focus: ${e.currentTarget.placeholder}`)
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    addLog(`Blur: relatedTarget=${e.relatedTarget?.tagName || 'null'}`)
  }

  // 表单事件
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    addLog('Form submitted!')
  }

  // 剪贴板事件
  const handleCopy = (e: React.ClipboardEvent<HTMLInputElement>) => {
    addLog(`Copy: ${e.currentTarget.value.substring(0, 10)}...`)
  }

  // 拖拽事件
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('text/plain', 'Dragging!')
    addLog('Drag started')
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const data = e.dataTransfer.getData('text/plain')
    addLog(`Dropped: ${data}`)
  }

  return (
    <section className="lesson-section">
      <h3>2. 常见事件类型详解</h3>

      <div className="event-types-grid">
        {/* 鼠标事件 */}
        <div className="event-type-card">
          <h4>🖱️ MouseEvent</h4>
          <div className="code-block small">
            <pre>{`React.MouseEvent<HTMLButtonElement>

// 特有属性
e.clientX / e.clientY  // 视口坐标
e.pageX / e.pageY      // 页面坐标
e.screenX / e.screenY  // 屏幕坐标
e.button               // 0左 1中 2右
e.buttons              // 按下的按钮位掩码
e.altKey / e.ctrlKey   // 修饰键
e.shiftKey / e.metaKey`}</pre>
          </div>
          <div 
            className="event-demo-area mouse-area"
            onMouseEnter={handleMouseEnter}
          >
            <button onClick={handleClick}>点击测试</button>
            <span>移入此区域</span>
          </div>
        </div>

        {/* 键盘事件 */}
        <div className="event-type-card">
          <h4>⌨️ KeyboardEvent</h4>
          <div className="code-block small">
            <pre>{`React.KeyboardEvent<HTMLInputElement>

// 特有属性
e.key        // 按键值 "Enter", "a"
e.code       // 物理键 "Enter", "KeyA"
e.keyCode    // 已废弃，用 key
e.altKey     // Alt 键是否按下
e.ctrlKey    // Ctrl 键是否按下
e.shiftKey   // Shift 键是否按下
e.metaKey    // Meta(Cmd) 键
e.repeat     // 是否长按重复`}</pre>
          </div>
          <input 
            className="event-demo-input"
            placeholder="在此输入，查看键盘事件"
            onKeyDown={handleKeyDown}
          />
        </div>

        {/* 焦点事件 */}
        <div className="event-type-card">
          <h4>🎯 FocusEvent</h4>
          <div className="code-block small">
            <pre>{`React.FocusEvent<HTMLInputElement>

// 特有属性
e.relatedTarget  // 失焦：将获得焦点的元素
                 // 获焦：失去焦点的元素

// 事件类型
onFocus    // 获得焦点
onBlur     // 失去焦点
onFocusCapture  // 捕获阶段`}</pre>
          </div>
          <div className="focus-demo">
            <input 
              placeholder="输入框 1"
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
            <input 
              placeholder="输入框 2"
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
          </div>
        </div>

        {/* 表单事件 */}
        <div className="event-type-card">
          <h4>📝 FormEvent</h4>
          <div className="code-block small">
            <pre>{`React.FormEvent<HTMLFormElement>

// 主要用于表单提交
// 通常需要 preventDefault()

// 相关事件
onSubmit   // 表单提交
onReset    // 表单重置
onChange   // 值变化 (ChangeEvent)
onInput    // 输入事件`}</pre>
          </div>
          <form onSubmit={handleSubmit} className="form-demo">
            <input placeholder="表单输入" />
            <button type="submit">提交</button>
          </form>
        </div>

        {/* 剪贴板事件 */}
        <div className="event-type-card">
          <h4>📋 ClipboardEvent</h4>
          <div className="code-block small">
            <pre>{`React.ClipboardEvent<HTMLInputElement>

// 特有属性
e.clipboardData  // DataTransfer 对象

// 方法
e.clipboardData.getData('text/plain')
e.clipboardData.setData('text/plain', str)

// 事件
onCopy / onCut / onPaste`}</pre>
          </div>
          <input 
            className="event-demo-input"
            defaultValue="复制我试试"
            onCopy={handleCopy}
          />
        </div>

        {/* 拖拽事件 */}
        <div className="event-type-card">
          <h4>🔄 DragEvent</h4>
          <div className="code-block small">
            <pre>{`React.DragEvent<HTMLDivElement>

// 特有属性
e.dataTransfer  // DataTransfer 对象

// 事件生命周期
onDragStart → onDrag → onDragEnd
onDragEnter → onDragOver → onDragLeave
onDrop`}</pre>
          </div>
          <div className="drag-demo">
            <div 
              className="drag-source"
              draggable
              onDragStart={handleDragStart}
            >
              拖拽我
            </div>
            <div 
              className="drop-target"
              onDragOver={e => e.preventDefault()}
              onDrop={handleDrop}
            >
              放在这里
            </div>
          </div>
        </div>
      </div>

      {/* 事件日志 */}
      <div className="event-log">
        <h4>📜 事件日志</h4>
        <div className="log-content">
          {logs.length === 0 ? (
            <span className="empty-log">与上方元素交互查看事件...</span>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="log-item">{log}</div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}

// ============================================
// 3. 事件处理器类型 vs 事件对象类型
// ============================================

function HandlerVsEventTypes() {
  return (
    <section className="lesson-section">
      <h3>3. 事件处理器类型 vs 事件对象类型</h3>

      <div className="comparison-intro">
        <p>
          React 提供了两种方式来类型化事件处理：
          <strong>事件对象类型</strong>和<strong>事件处理器类型</strong>。
          理解它们的区别对于编写类型安全的代码至关重要。
        </p>
      </div>

      <div className="comparison-grid">
        <div className="comparison-item">
          <h4>🔹 事件对象类型</h4>
          <p className="comparison-desc">直接描述事件对象的类型</p>
          <div className="code-block">
            <pre>{`import { MouseEvent, ChangeEvent } from 'react';

// 函数参数使用事件对象类型
const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
  console.log(e.clientX, e.clientY);
};

const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
  console.log(e.target.value);
};

// 在 JSX 中使用
<button onClick={handleClick}>Click</button>
<input onChange={handleChange} />`}</pre>
          </div>
          <div className="pros-cons">
            <div className="pros">
              <strong>✅ 优点</strong>
              <ul>
                <li>更灵活，可用于任何函数</li>
                <li>可以在函数内访问事件属性</li>
                <li>适合需要事件对象的场景</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="comparison-item">
          <h4>🔹 事件处理器类型</h4>
          <p className="comparison-desc">描述完整事件处理函数的类型</p>
          <div className="code-block">
            <pre>{`import { MouseEventHandler, ChangeEventHandler } from 'react';

// 使用处理器类型标注函数
const handleClick: MouseEventHandler<HTMLButtonElement> = (e) => {
  // e 的类型自动推断为 MouseEvent<HTMLButtonElement>
  console.log(e.clientX, e.clientY);
};

const handleChange: ChangeEventHandler<HTMLInputElement> = (e) => {
  // e 的类型自动推断为 ChangeEvent<HTMLInputElement>
  console.log(e.target.value);
};

// 组件 props 中使用
interface ButtonProps {
  onClick?: MouseEventHandler<HTMLButtonElement>;
}`}</pre>
          </div>
          <div className="pros-cons">
            <div className="pros">
              <strong>✅ 优点</strong>
              <ul>
                <li>更简洁的类型标注</li>
                <li>适合作为 props 类型</li>
                <li>自动推断事件对象类型</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="handler-types-reference">
        <h4>📚 常用事件处理器类型对照表</h4>
        <table className="reference-table">
          <thead>
            <tr>
              <th>事件处理器类型</th>
              <th>对应事件对象类型</th>
              <th>常用场景</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>MouseEventHandler&lt;T&gt;</code></td>
              <td><code>MouseEvent&lt;T&gt;</code></td>
              <td>onClick, onMouseEnter</td>
            </tr>
            <tr>
              <td><code>KeyboardEventHandler&lt;T&gt;</code></td>
              <td><code>KeyboardEvent&lt;T&gt;</code></td>
              <td>onKeyDown, onKeyUp</td>
            </tr>
            <tr>
              <td><code>ChangeEventHandler&lt;T&gt;</code></td>
              <td><code>ChangeEvent&lt;T&gt;</code></td>
              <td>onChange (input)</td>
            </tr>
            <tr>
              <td><code>FormEventHandler&lt;T&gt;</code></td>
              <td><code>FormEvent&lt;T&gt;</code></td>
              <td>onSubmit, onReset</td>
            </tr>
            <tr>
              <td><code>FocusEventHandler&lt;T&gt;</code></td>
              <td><code>FocusEvent&lt;T&gt;</code></td>
              <td>onFocus, onBlur</td>
            </tr>
            <tr>
              <td><code>DragEventHandler&lt;T&gt;</code></td>
              <td><code>DragEvent&lt;T&gt;</code></td>
              <td>onDrag, onDrop</td>
            </tr>
            <tr>
              <td><code>TouchEventHandler&lt;T&gt;</code></td>
              <td><code>TouchEvent&lt;T&gt;</code></td>
              <td>onTouchStart, onTouchEnd</td>
            </tr>
            <tr>
              <td><code>WheelEventHandler&lt;T&gt;</code></td>
              <td><code>WheelEvent&lt;T&gt;</code></td>
              <td>onWheel</td>
            </tr>
            <tr>
              <td><code>PointerEventHandler&lt;T&gt;</code></td>
              <td><code>PointerEvent&lt;T&gt;</code></td>
              <td>onPointerDown, onPointerUp</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="tip-box">
        <h4>💡 选择建议</h4>
        <div className="tips-content">
          <div className="tip">
            <strong>使用事件对象类型：</strong>
            当你需要在组件内部定义事件处理函数，且需要访问事件对象时
          </div>
          <div className="tip">
            <strong>使用事件处理器类型：</strong>
            当你需要将事件处理器作为 props 传递，或作为接口/类型的一部分时
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 4. 表单事件的精确类型
// ============================================

function FormEventTypes() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    age: 0,
    role: 'user' as 'admin' | 'user' | 'guest',
    newsletter: false,
    bio: ''
  })

  // ChangeEvent 针对不同元素类型
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.currentTarget
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : 
              type === 'number' ? Number(value) : value
    }))
  }

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.currentTarget
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.currentTarget
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <section className="lesson-section">
      <h3>4. 表单事件的精确类型</h3>

      <div className="form-types-intro">
        <p>
          表单元素有多种类型，每种都需要正确的事件类型来获得完整的类型安全。
        </p>
      </div>

      <div className="form-elements-grid">
        {/* Input 类型 */}
        <div className="form-element-card">
          <h4>📝 HTMLInputElement</h4>
          <div className="code-block small">
            <pre>{`ChangeEvent<HTMLInputElement>

// 特有属性
e.currentTarget.value     // 文本值
e.currentTarget.checked   // checkbox/radio
e.currentTarget.type      // input 类型
e.currentTarget.name      // 字段名
e.currentTarget.files     // 文件列表 (file input)`}</pre>
          </div>
          <div className="form-demo">
            <label>
              文本输入：
              <input 
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                placeholder="用户名"
              />
            </label>
            <label>
              数字输入：
              <input 
                type="number"
                name="age"
                value={formData.age}
                onChange={handleInputChange}
              />
            </label>
            <label className="checkbox-label">
              <input 
                type="checkbox"
                name="newsletter"
                checked={formData.newsletter}
                onChange={handleInputChange}
              />
              订阅通讯
            </label>
          </div>
        </div>

        {/* Select 类型 */}
        <div className="form-element-card">
          <h4>📋 HTMLSelectElement</h4>
          <div className="code-block small">
            <pre>{`ChangeEvent<HTMLSelectElement>

// 特有属性
e.currentTarget.value          // 选中值
e.currentTarget.selectedIndex  // 选中索引
e.currentTarget.options        // 选项列表
e.currentTarget.multiple       // 是否多选

// 多选获取值
Array.from(e.currentTarget.selectedOptions)
  .map(opt => opt.value)`}</pre>
          </div>
          <div className="form-demo">
            <label>
              角色选择：
              <select 
                name="role"
                value={formData.role}
                onChange={handleSelectChange}
              >
                <option value="user">用户</option>
                <option value="admin">管理员</option>
                <option value="guest">访客</option>
              </select>
            </label>
          </div>
        </div>

        {/* Textarea 类型 */}
        <div className="form-element-card">
          <h4>📄 HTMLTextAreaElement</h4>
          <div className="code-block small">
            <pre>{`ChangeEvent<HTMLTextAreaElement>

// 特有属性
e.currentTarget.value       // 文本内容
e.currentTarget.rows        // 行数
e.currentTarget.cols        // 列数
e.currentTarget.maxLength   // 最大长度
e.currentTarget.selectionStart  // 选区起始
e.currentTarget.selectionEnd    // 选区结束`}</pre>
          </div>
          <div className="form-demo">
            <label>
              个人简介：
              <textarea 
                name="bio"
                value={formData.bio}
                onChange={handleTextareaChange}
                rows={3}
                placeholder="介绍一下自己..."
              />
            </label>
          </div>
        </div>
      </div>

      {/* 当前表单状态 */}
      <div className="form-state-display">
        <h4>📊 当前表单数据</h4>
        <pre>{JSON.stringify(formData, null, 2)}</pre>
      </div>

      {/* 泛型处理 */}
      <div className="generic-handler-section">
        <h4>🔷 泛型事件处理器</h4>
        <div className="code-block">
          <pre>{`// 处理多种表单元素的泛型函数
const handleGenericChange = <
  T extends HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
>(e: React.ChangeEvent<T>) => {
  const target = e.currentTarget;
  const name = target.name;
  
  // 使用类型守卫访问特定属性
  if (target instanceof HTMLInputElement) {
    const value = target.type === 'checkbox' 
      ? target.checked 
      : target.value;
    setFormData(prev => ({ ...prev, [name]: value }));
  } else {
    setFormData(prev => ({ ...prev, [name]: target.value }));
  }
};

// 一个处理器处理所有表单元素
<input onChange={handleGenericChange} />
<select onChange={handleGenericChange} />
<textarea onChange={handleGenericChange} />`}</pre>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 5. 自定义事件处理的类型安全
// ============================================

// 自定义 Button 组件
interface CustomButtonProps {
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  onDoubleClick?: React.MouseEventHandler<HTMLButtonElement>
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'danger'
}

function CustomButton({ 
  onClick, 
  onDoubleClick,
  children, 
  variant = 'primary' 
}: CustomButtonProps) {
  return (
    <button 
      className={`custom-btn ${variant}`}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
    >
      {children}
    </button>
  )
}

// 自定义 Input 组件，扩展事件
interface CustomInputProps {
  value: string
  onChange: (value: string) => void  // 简化的回调
  onEnter?: () => void
  placeholder?: string
}

function CustomInput({ 
  value, 
  onChange, 
  onEnter,
  placeholder 
}: CustomInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.currentTarget.value)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onEnter) {
      onEnter()
    }
  }

  return (
    <input 
      className="custom-input"
      value={value}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
    />
  )
}

// 复合事件处理组件
interface SearchInputProps {
  onSearch: (query: string) => void
  onClear?: () => void
  debounceMs?: number
}

function SearchInput({ onSearch, onClear, debounceMs = 300 }: SearchInputProps) {
  const [query, setQuery] = useState('')
  const [debounceTimer, setDebounceTimer] = useState<ReturnType<typeof setTimeout> | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.currentTarget.value
    setQuery(value)

    // 防抖搜索
    if (debounceTimer) clearTimeout(debounceTimer)
    const timer = setTimeout(() => {
      onSearch(value)
    }, debounceMs)
    setDebounceTimer(timer)
  }

  const handleClear = () => {
    setQuery('')
    onClear?.()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      handleClear()
    }
  }

  return (
    <div className="search-input-wrapper">
      <input 
        type="text"
        value={query}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="搜索..."
        className="search-input"
      />
      {query && (
        <button onClick={handleClear} className="clear-btn">
          ×
        </button>
      )}
    </div>
  )
}

function CustomEventHandling() {
  const [logs, setLogs] = useState<string[]>([])
  const [inputValue, setInputValue] = useState('')

  const addLog = useCallback((msg: string) => {
    setLogs(prev => [...prev.slice(-4), msg])
  }, [])

  return (
    <section className="lesson-section">
      <h3>5. 自定义事件处理的类型安全</h3>

      <div className="custom-events-intro">
        <p>
          创建可复用组件时，需要设计类型安全的事件 props。
          有两种常见模式：<strong>传递原生事件</strong>和<strong>简化回调</strong>。
        </p>
      </div>

      <div className="patterns-comparison">
        <div className="pattern-card">
          <h4>模式1：传递原生事件处理器</h4>
          <div className="code-block small">
            <pre>{`interface ButtonProps {
  // 使用 React 的事件处理器类型
  onClick?: MouseEventHandler<HTMLButtonElement>;
  onDoubleClick?: MouseEventHandler<HTMLButtonElement>;
}

// 组件内部直接传递给元素
<button onClick={onClick} onDoubleClick={onDoubleClick} />`}</pre>
          </div>
          <p className="pattern-desc">
            <strong>适用场景：</strong>需要访问完整事件对象的场景
          </p>
        </div>

        <div className="pattern-card">
          <h4>模式2：简化回调</h4>
          <div className="code-block small">
            <pre>{`interface InputProps {
  // 只暴露需要的数据
  onChange: (value: string) => void;
  onEnter?: () => void;
}

// 组件内部转换事件
const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
  onChange(e.currentTarget.value);  // 只传递值
};`}</pre>
          </div>
          <p className="pattern-desc">
            <strong>适用场景：</strong>封装实现细节，简化使用
          </p>
        </div>
      </div>

      <div className="custom-demo">
        <h4>🎯 组件演示</h4>
        
        <div className="demo-grid">
          <div className="demo-section">
            <h5>CustomButton（传递原生事件）</h5>
            <div className="button-demo">
              <CustomButton 
                variant="primary"
                onClick={(e) => addLog(`点击位置: (${e.clientX}, ${e.clientY})`)}
                onDoubleClick={() => addLog('双击触发！')}
              >
                点击/双击我
              </CustomButton>
              <CustomButton 
                variant="secondary"
                onClick={() => addLog('次要按钮点击')}
              >
                次要按钮
              </CustomButton>
              <CustomButton 
                variant="danger"
                onClick={() => addLog('危险操作！')}
              >
                危险按钮
              </CustomButton>
            </div>
          </div>

          <div className="demo-section">
            <h5>CustomInput（简化回调）</h5>
            <CustomInput 
              value={inputValue}
              onChange={setInputValue}
              onEnter={() => addLog(`提交: ${inputValue}`)}
              placeholder="输入后按 Enter"
            />
            <p className="input-value">当前值: {inputValue}</p>
          </div>

          <div className="demo-section">
            <h5>SearchInput（复合事件）</h5>
            <SearchInput 
              onSearch={(q) => addLog(`搜索: "${q}"`)}
              onClear={() => addLog('清空搜索')}
              debounceMs={500}
            />
          </div>
        </div>

        <div className="event-log compact">
          <h5>事件日志</h5>
          <div className="log-content">
            {logs.length === 0 ? (
              <span className="empty-log">与上方组件交互...</span>
            ) : (
              logs.map((log, i) => (
                <div key={i} className="log-item">{log}</div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 6. 实战：类型安全的表单组件
// ============================================

// 泛型表单字段类型
interface FormFieldProps<T> {
  label: string
  name: keyof T
  value: T[keyof T]
  onChange: (name: keyof T, value: T[keyof T]) => void
  type?: 'text' | 'email' | 'number' | 'password'
  error?: string
}

function FormField<T>({ 
  label, 
  name, 
  value, 
  onChange, 
  type = 'text',
  error 
}: FormFieldProps<T>) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = type === 'number' 
      ? Number(e.currentTarget.value) as T[keyof T]
      : e.currentTarget.value as T[keyof T]
    onChange(name, newValue)
  }

  return (
    <div className={`form-field ${error ? 'has-error' : ''}`}>
      <label>{label}</label>
      <input 
        type={type}
        name={String(name)}
        value={String(value)}
        onChange={handleChange}
      />
      {error && <span className="error-message">{error}</span>}
    </div>
  )
}

// 泛型表单 Hook
interface UseFormReturn<T> {
  values: T
  errors: Partial<Record<keyof T, string>>
  handleChange: (name: keyof T, value: T[keyof T]) => void
  handleSubmit: (onSubmit: (values: T) => void) => React.FormEventHandler<HTMLFormElement>
  setError: (name: keyof T, error: string) => void
  clearErrors: () => void
  reset: () => void
}

function useForm<T extends object>(initialValues: T): UseFormReturn<T> {
  const [values, setValues] = useState<T>(initialValues)
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({})

  const handleChange = useCallback((name: keyof T, value: T[keyof T]) => {
    setValues(prev => ({ ...prev, [name]: value }))
    // 清除该字段的错误
    setErrors(prev => ({ ...prev, [name]: undefined }))
  }, [])

  const handleSubmit = useCallback((onSubmit: (values: T) => void) => {
    return (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      onSubmit(values)
    }
  }, [values])

  const setError = useCallback((name: keyof T, error: string) => {
    setErrors(prev => ({ ...prev, [name]: error }))
  }, [])

  const clearErrors = useCallback(() => {
    setErrors({})
  }, [])

  const reset = useCallback(() => {
    setValues(initialValues)
    setErrors({})
  }, [initialValues])

  return { values, errors, handleChange, handleSubmit, setError, clearErrors, reset }
}

// 实战演示组件
interface UserFormData {
  username: string
  email: string
  age: number
  password: string
}

function PracticalFormDemo() {
  const [submitted, setSubmitted] = useState<UserFormData | null>(null)
  
  const form = useForm<UserFormData>({
    username: '',
    email: '',
    age: 18,
    password: ''
  })

  const validateAndSubmit = (values: UserFormData) => {
    let hasError = false

    if (values.username.length < 3) {
      form.setError('username', '用户名至少3个字符')
      hasError = true
    }

    if (!values.email.includes('@')) {
      form.setError('email', '请输入有效的邮箱')
      hasError = true
    }

    if (values.age < 0 || values.age > 150) {
      form.setError('age', '请输入有效的年龄')
      hasError = true
    }

    if (values.password.length < 6) {
      form.setError('password', '密码至少6个字符')
      hasError = true
    }

    if (!hasError) {
      setSubmitted(values)
    }
  }

  return (
    <section className="lesson-section">
      <h3>6. 实战：类型安全的表单组件</h3>

      <div className="practical-intro">
        <p>
          综合运用事件类型知识，构建一个完全类型安全的表单系统，
          包括泛型表单字段组件和泛型表单 Hook。
        </p>
      </div>

      <div className="practical-code">
        <h4>🔧 核心实现</h4>
        <div className="code-block">
          <pre>{`// 泛型表单字段组件
interface FormFieldProps<T> {
  label: string;
  name: keyof T;  // 只能是 T 的键
  value: T[keyof T];
  onChange: (name: keyof T, value: T[keyof T]) => void;
  type?: 'text' | 'email' | 'number' | 'password';
  error?: string;
}

// 泛型表单 Hook
function useForm<T extends Record<string, unknown>>(initialValues: T) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  
  const handleChange = (name: keyof T, value: T[keyof T]) => {
    setValues(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = (onSubmit: (values: T) => void) => {
    return (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      onSubmit(values);
    };
  };
  
  return { values, errors, handleChange, handleSubmit, ... };
}`}</pre>
        </div>
      </div>

      <div className="practical-demo-area">
        <h4>🎮 在线演示</h4>
        <div className="form-demo-container">
          <form onSubmit={form.handleSubmit(validateAndSubmit)} className="typed-form">
            <FormField<UserFormData>
              label="用户名"
              name="username"
              value={form.values.username}
              onChange={form.handleChange}
              error={form.errors.username}
            />
            <FormField<UserFormData>
              label="邮箱"
              name="email"
              type="email"
              value={form.values.email}
              onChange={form.handleChange}
              error={form.errors.email}
            />
            <FormField<UserFormData>
              label="年龄"
              name="age"
              type="number"
              value={form.values.age}
              onChange={form.handleChange}
              error={form.errors.age}
            />
            <FormField<UserFormData>
              label="密码"
              name="password"
              type="password"
              value={form.values.password}
              onChange={form.handleChange}
              error={form.errors.password}
            />
            <div className="form-actions">
              <button type="submit" className="submit-btn">提交</button>
              <button type="button" onClick={form.reset} className="reset-btn">重置</button>
            </div>
          </form>

          {submitted && (
            <div className="submit-result">
              <h5>✅ 提交成功！</h5>
              <pre>{JSON.stringify(submitted, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>

      <div className="type-safety-benefits">
        <h4>💡 类型安全的好处</h4>
        <ul>
          <li>
            <strong>字段名自动补全：</strong>
            <code>name="username"</code> 只能是 UserFormData 的键
          </li>
          <li>
            <strong>值类型匹配：</strong>
            <code>value</code> 类型与字段类型一致
          </li>
          <li>
            <strong>回调类型正确：</strong>
            <code>handleChange</code> 参数类型完全匹配
          </li>
          <li>
            <strong>编译时错误检测：</strong>
            错误的字段名或类型会立即报错
          </li>
        </ul>
      </div>
    </section>
  )
}

// ============================================
// 主组件
// ============================================

export function Lesson18_EventTypes() {
  const [activeSection, setActiveSection] = useState(0)

  const sections = [
    { id: 'basics', title: '合成事件', component: SyntheticEventBasics },
    { id: 'common', title: '常见类型', component: CommonEventTypes },
    { id: 'handler', title: '处理器类型', component: HandlerVsEventTypes },
    { id: 'form', title: '表单事件', component: FormEventTypes },
    { id: 'custom', title: '自定义事件', component: CustomEventHandling },
    { id: 'practical', title: '实战演练', component: PracticalFormDemo },
  ]

  const ActiveComponent = sections[activeSection].component

  return (
    <div className="lesson-container">
      <h2>Lesson 18: React 事件对象的精确类型</h2>
      
      <div className="lesson-intro">
        <p>
          掌握 React 事件类型系统是编写类型安全组件的关键。
          本课将全面讲解各种事件类型及其正确使用方式。
        </p>
      </div>

      <nav className="section-nav">
        {sections.map((section, index) => (
          <button
            key={section.id}
            className={`nav-btn ${activeSection === index ? 'active' : ''}`}
            onClick={() => setActiveSection(index)}
          >
            {section.title}
          </button>
        ))}
      </nav>

      <ActiveComponent />

      <div className="lesson-nav">
        <button
          className="nav-btn"
          disabled={activeSection === 0}
          onClick={() => setActiveSection(prev => prev - 1)}
        >
          ← 上一节
        </button>
        <span className="nav-progress">
          {activeSection + 1} / {sections.length}
        </span>
        <button
          className="nav-btn"
          disabled={activeSection === sections.length - 1}
          onClick={() => setActiveSection(prev => prev + 1)}
        >
          下一节 →
        </button>
      </div>
    </div>
  )
}

export default Lesson18_EventTypes
