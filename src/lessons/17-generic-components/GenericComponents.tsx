/**
 * Lesson 17: 泛型组件与泛型 Hooks
 * 
 * 本课程讲解：
 * 1. 泛型组件基础 - 为什么需要泛型组件
 * 2. 泛型 Props 定义 - 类型参数与约束
 * 3. 泛型组件模式 - List、Select、Table 等
 * 4. 泛型 Hooks - 复用逻辑的类型安全
 * 5. 高级技巧 - 条件类型、推断、默认类型
 * 6. 实战演示 - 构建类型安全的通用组件
 */

import { 
  useState, 
  useCallback,
  useMemo
} from 'react'

// ============================================
// 1. 泛型组件基础
// ============================================

function GenericBasics() {
  return (
    <section className="lesson-section">
      <h3>1. 为什么需要泛型组件？</h3>
      
      <div className="concept-intro">
        <p>
          泛型组件让我们可以创建<strong>类型安全且可复用</strong>的组件，
          它能够根据传入的数据类型自动推断相关类型，避免使用 <code>any</code>。
        </p>
      </div>

      <div className="comparison-grid">
        <div className="comparison-item bad">
          <h4>❌ 不使用泛型</h4>
          <div className="code-block">
            <pre>{`// 使用 any - 丢失类型信息
interface ListProps {
  items: any[];
  renderItem: (item: any) => React.ReactNode;
}

function List({ items, renderItem }: ListProps) {
  return (
    <ul>
      {items.map((item, i) => (
        <li key={i}>{renderItem(item)}</li>
      ))}
    </ul>
  );
}

// 使用时：item 是 any，没有类型提示
<List 
  items={users} 
  renderItem={(item) => item.name} // item: any 😢
/>`}</pre>
          </div>
        </div>

        <div className="comparison-item good">
          <h4>✅ 使用泛型</h4>
          <div className="code-block">
            <pre>{`// 使用泛型 - 保留类型信息
interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
}

function List<T>({ items, renderItem }: ListProps<T>) {
  return (
    <ul>
      {items.map((item, i) => (
        <li key={i}>{renderItem(item)}</li>
      ))}
    </ul>
  );
}

// 使用时：item 自动推断为 User 类型
<List 
  items={users} 
  renderItem={(item) => item.name} // item: User ✅
/>`}</pre>
          </div>
        </div>
      </div>

      <div className="key-point">
        <h4>💡 泛型的核心价值</h4>
        <div className="value-grid">
          <div className="value-item">
            <span className="value-icon">🔒</span>
            <strong>类型安全</strong>
            <p>编译时捕获类型错误</p>
          </div>
          <div className="value-item">
            <span className="value-icon">🔄</span>
            <strong>代码复用</strong>
            <p>一个组件适用多种类型</p>
          </div>
          <div className="value-item">
            <span className="value-icon">💡</span>
            <strong>智能提示</strong>
            <p>IDE 自动补全和检查</p>
          </div>
          <div className="value-item">
            <span className="value-icon">📝</span>
            <strong>自文档化</strong>
            <p>类型即文档</p>
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 2. 泛型组件语法详解
// ============================================

function GenericSyntax() {
  return (
    <section className="lesson-section">
      <h3>2. 泛型组件语法详解</h3>

      <div className="syntax-section">
        <h4>📝 基本语法形式</h4>
        
        <div className="syntax-examples">
          <div className="syntax-example">
            <h5>函数声明式</h5>
            <div className="code-block">
              <pre>{`// 函数声明 + 泛型
function GenericComponent<T>(props: Props<T>) {
  return <div>{/* ... */}</div>;
}

// 多个类型参数
function Component<T, K extends keyof T>(
  props: { data: T; key: K }
) {
  return <div>{/* ... */}</div>;
}`}</pre>
            </div>
          </div>

          <div className="syntax-example">
            <h5>箭头函数式</h5>
            <div className="code-block">
              <pre>{`// 箭头函数 + 泛型（注意 TSX 中的逗号）
const GenericComponent = <T,>(props: Props<T>) => {
  return <div>{/* ... */}</div>;
};

// 为什么需要逗号？
// <T> 会被解析为 JSX 标签
// <T,> 告诉 TypeScript 这是泛型`}</pre>
            </div>
          </div>

          <div className="syntax-example">
            <h5>带约束的泛型</h5>
            <div className="code-block">
              <pre>{`// extends 约束类型必须满足的条件
interface HasId {
  id: string | number;
}

function ItemList<T extends HasId>(
  props: { items: T[] }
) {
  return (
    <ul>
      {props.items.map(item => (
        <li key={item.id}>{/* 可以安全访问 id */}</li>
      ))}
    </ul>
  );
}`}</pre>
            </div>
          </div>

          <div className="syntax-example">
            <h5>默认类型参数</h5>
            <div className="code-block">
              <pre>{`// 提供默认类型
interface ListProps<T = string> {
  items: T[];
  renderItem?: (item: T) => React.ReactNode;
}

function List<T = string>({ items, renderItem }: ListProps<T>) {
  return (
    <ul>
      {items.map((item, i) => (
        <li key={i}>
          {renderItem ? renderItem(item) : String(item)}
        </li>
      ))}
    </ul>
  );
}

// 不指定类型时使用默认类型 string
<List items={['a', 'b', 'c']} />`}</pre>
            </div>
          </div>
        </div>
      </div>

      <div className="tip-box">
        <h4>⚠️ TSX 中的泛型陷阱</h4>
        <div className="code-block">
          <pre>{`// ❌ 错误：<T> 被解析为 JSX
const Component = <T>(props: Props<T>) => { ... }

// ✅ 方案1：添加逗号
const Component = <T,>(props: Props<T>) => { ... }

// ✅ 方案2：添加 extends
const Component = <T extends unknown>(props: Props<T>) => { ... }

// ✅ 方案3：使用 function 关键字
function Component<T>(props: Props<T>) { ... }`}</pre>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 3. 常见泛型组件模式
// ============================================

// 示例数据类型
interface User {
  id: number
  name: string
  email: string
  role: 'admin' | 'user'
}

interface Product {
  id: number
  name: string
  price: number
  category: string
}

// 泛型 List 组件
interface GenericListProps<T> {
  items: T[]
  renderItem: (item: T, index: number) => React.ReactNode
  keyExtractor: (item: T) => string | number
  emptyMessage?: string
}

function GenericList<T>({ 
  items, 
  renderItem, 
  keyExtractor,
  emptyMessage = '暂无数据'
}: GenericListProps<T>) {
  if (items.length === 0) {
    return <div className="empty-list">{emptyMessage}</div>
  }
  
  return (
    <ul className="generic-list">
      {items.map((item, index) => (
        <li key={keyExtractor(item)} className="generic-list-item">
          {renderItem(item, index)}
        </li>
      ))}
    </ul>
  )
}

// 泛型 Select 组件
interface GenericSelectProps<T> {
  options: T[]
  value: T | null
  onChange: (value: T) => void
  getLabel: (option: T) => string
  getValue: (option: T) => string | number
  placeholder?: string
}

function GenericSelect<T>({
  options,
  value,
  onChange,
  getLabel,
  getValue,
  placeholder = '请选择...'
}: GenericSelectProps<T>) {
  const selectedValue = value ? getValue(value) : ''
  
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOption = options.find(
      opt => String(getValue(opt)) === e.target.value
    )
    if (selectedOption) {
      onChange(selectedOption)
    }
  }
  
  return (
    <select 
      className="generic-select"
      value={selectedValue}
      onChange={handleChange}
    >
      <option value="">{placeholder}</option>
      {options.map(option => (
        <option key={getValue(option)} value={getValue(option)}>
          {getLabel(option)}
        </option>
      ))}
    </select>
  )
}

// 泛型 Table 组件
interface Column<T> {
  key: string
  header: string
  render: (item: T) => React.ReactNode
  width?: string
}

interface GenericTableProps<T> {
  data: T[]
  columns: Column<T>[]
  keyExtractor: (item: T) => string | number
}

function GenericTable<T>({ 
  data, 
  columns, 
  keyExtractor 
}: GenericTableProps<T>) {
  return (
    <table className="generic-table">
      <thead>
        <tr>
          {columns.map(col => (
            <th key={col.key} style={{ width: col.width }}>
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map(item => (
          <tr key={keyExtractor(item)}>
            {columns.map(col => (
              <td key={col.key}>{col.render(item)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function GenericPatterns() {
  // 示例数据
  const users: User[] = [
    { id: 1, name: '张三', email: 'zhang@example.com', role: 'admin' },
    { id: 2, name: '李四', email: 'li@example.com', role: 'user' },
    { id: 3, name: '王五', email: 'wang@example.com', role: 'user' },
  ]

  const products: Product[] = [
    { id: 1, name: 'MacBook Pro', price: 12999, category: '电脑' },
    { id: 2, name: 'iPhone 15', price: 7999, category: '手机' },
    { id: 3, name: 'AirPods Pro', price: 1999, category: '配件' },
  ]

  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  // Table 列定义 - 完全类型安全
  const userColumns: Column<User>[] = [
    { key: 'name', header: '姓名', render: u => u.name },
    { key: 'email', header: '邮箱', render: u => u.email },
    { key: 'role', header: '角色', render: u => (
      <span className={`role-badge ${u.role}`}>
        {u.role === 'admin' ? '管理员' : '用户'}
      </span>
    )},
  ]

  const productColumns: Column<Product>[] = [
    { key: 'name', header: '商品', render: p => p.name },
    { key: 'price', header: '价格', render: p => `¥${p.price.toLocaleString()}` },
    { key: 'category', header: '分类', render: p => (
      <span className="category-tag">{p.category}</span>
    )},
  ]

  return (
    <section className="lesson-section">
      <h3>3. 常见泛型组件模式</h3>

      <div className="pattern-demo">
        <h4>🔷 泛型 List 组件</h4>
        <div className="code-block small">
          <pre>{`<GenericList<User>
  items={users}
  keyExtractor={u => u.id}
  renderItem={u => <span>{u.name} - {u.email}</span>}
/>`}</pre>
        </div>
        <div className="demo-result">
          <GenericList<User>
            items={users}
            keyExtractor={u => u.id}
            renderItem={u => (
              <span className="user-item">
                <strong>{u.name}</strong> - {u.email}
              </span>
            )}
          />
        </div>
      </div>

      <div className="pattern-demo">
        <h4>🔷 泛型 Select 组件</h4>
        <div className="demo-grid">
          <div className="demo-item">
            <p>选择用户：</p>
            <GenericSelect<User>
              options={users}
              value={selectedUser}
              onChange={setSelectedUser}
              getLabel={u => `${u.name} (${u.role})`}
              getValue={u => u.id}
              placeholder="选择用户..."
            />
            {selectedUser && (
              <div className="selection-info">
                已选择：{selectedUser.name} ({selectedUser.email})
              </div>
            )}
          </div>
          <div className="demo-item">
            <p>选择商品：</p>
            <GenericSelect<Product>
              options={products}
              value={selectedProduct}
              onChange={setSelectedProduct}
              getLabel={p => `${p.name} - ¥${p.price}`}
              getValue={p => p.id}
              placeholder="选择商品..."
            />
            {selectedProduct && (
              <div className="selection-info">
                已选择：{selectedProduct.name} (¥{selectedProduct.price})
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pattern-demo">
        <h4>🔷 泛型 Table 组件</h4>
        <div className="code-block small">
          <pre>{`const userColumns: Column<User>[] = [
  { key: 'name', header: '姓名', render: u => u.name },
  { key: 'email', header: '邮箱', render: u => u.email },
  { key: 'role', header: '角色', render: u => <Badge>{u.role}</Badge> },
];

<GenericTable<User>
  data={users}
  columns={userColumns}
  keyExtractor={u => u.id}
/>`}</pre>
        </div>
        
        <div className="tables-demo">
          <div className="table-section">
            <h5>用户表格</h5>
            <GenericTable<User>
              data={users}
              columns={userColumns}
              keyExtractor={u => u.id}
            />
          </div>
          <div className="table-section">
            <h5>商品表格</h5>
            <GenericTable<Product>
              data={products}
              columns={productColumns}
              keyExtractor={p => p.id}
            />
          </div>
        </div>
      </div>

      <div className="key-insight">
        <h4>💡 关键洞察</h4>
        <p>
          同一个泛型组件可以用于不同类型的数据（User、Product），
          而 TypeScript 会在编译时确保类型安全。
          例如，<code>userColumns</code> 中的 <code>render</code> 函数
          会自动获得 <code>User</code> 类型的参数提示。
        </p>
      </div>
    </section>
  )
}

// ============================================
// 4. 泛型 Hooks
// ============================================

// 泛型 useLocalStorage Hook
function useLocalStorage<T>(
  key: string, 
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    setStoredValue(prev => {
      const valueToStore = value instanceof Function ? value(prev) : value
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
      return valueToStore
    })
  }, [key])

  return [storedValue, setValue]
}

// 泛型 useArray Hook
function useArray<T>(initialArray: T[] = []) {
  const [array, setArray] = useState<T[]>(initialArray)

  const push = useCallback((element: T) => {
    setArray(arr => [...arr, element])
  }, [])

  const filter = useCallback((callback: (element: T) => boolean) => {
    setArray(arr => arr.filter(callback))
  }, [])

  const update = useCallback((index: number, newElement: T) => {
    setArray(arr => arr.map((el, i) => (i === index ? newElement : el)))
  }, [])

  const remove = useCallback((index: number) => {
    setArray(arr => arr.filter((_, i) => i !== index))
  }, [])

  const clear = useCallback(() => {
    setArray([])
  }, [])

  return { array, set: setArray, push, filter, update, remove, clear }
}

// 泛型 useMap Hook
function useMap<K, V>(initialMap: Map<K, V> = new Map()) {
  const [map, setMap] = useState<Map<K, V>>(new Map(initialMap))

  const set = useCallback((key: K, value: V) => {
    setMap(prev => new Map(prev).set(key, value))
  }, [])

  const remove = useCallback((key: K) => {
    setMap(prev => {
      const next = new Map(prev)
      next.delete(key)
      return next
    })
  }, [])

  const clear = useCallback(() => {
    setMap(new Map())
  }, [])

  const get = useCallback((key: K): V | undefined => {
    return map.get(key)
  }, [map])

  return { 
    map, 
    set, 
    get,
    remove, 
    clear, 
    has: (key: K) => map.has(key),
    size: map.size 
  }
}

function GenericHooks() {
  // useLocalStorage 演示
  interface Settings {
    theme: 'light' | 'dark'
    fontSize: number
    notifications: boolean
  }

  const [settings, setSettings] = useLocalStorage<Settings>('app-settings', {
    theme: 'light',
    fontSize: 14,
    notifications: true
  })

  // useArray 演示
  interface Todo {
    id: number
    text: string
    done: boolean
  }

  const todoArray = useArray<Todo>([
    { id: 1, text: '学习泛型组件', done: true },
    { id: 2, text: '练习泛型 Hooks', done: false },
  ])

  const [newTodo, setNewTodo] = useState('')

  const addTodo = () => {
    if (newTodo.trim()) {
      todoArray.push({
        id: Date.now(),
        text: newTodo,
        done: false
      })
      setNewTodo('')
    }
  }

  // useMap 演示
  const scores = useMap<string, number>()

  return (
    <section className="lesson-section">
      <h3>4. 泛型 Hooks</h3>

      <div className="hooks-intro">
        <p>
          泛型 Hooks 让我们可以创建<strong>类型安全且可复用</strong>的状态逻辑，
          类型会根据使用时传入的参数自动推断。
        </p>
      </div>

      <div className="hook-demo">
        <h4>🔷 useLocalStorage&lt;T&gt;</h4>
        <div className="code-block small">
          <pre>{`function useLocalStorage<T>(
  key: string, 
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void]

// 使用
const [settings, setSettings] = useLocalStorage<Settings>(
  'app-settings',
  { theme: 'light', fontSize: 14 }
);`}</pre>
        </div>
        <div className="demo-area">
          <h5>设置演示（自动持久化）</h5>
          <div className="settings-demo">
            <label>
              主题：
              <select 
                value={settings.theme}
                onChange={e => setSettings(s => ({ 
                  ...s, 
                  theme: e.target.value as 'light' | 'dark' 
                }))}
              >
                <option value="light">浅色</option>
                <option value="dark">深色</option>
              </select>
            </label>
            <label>
              字号：
              <input 
                type="range" 
                min="12" 
                max="20" 
                value={settings.fontSize}
                onChange={e => setSettings(s => ({ 
                  ...s, 
                  fontSize: Number(e.target.value) 
                }))}
              />
              {settings.fontSize}px
            </label>
            <label>
              <input 
                type="checkbox"
                checked={settings.notifications}
                onChange={e => setSettings(s => ({ 
                  ...s, 
                  notifications: e.target.checked 
                }))}
              />
              启用通知
            </label>
          </div>
          <div className="setting-result">
            当前设置：<code>{JSON.stringify(settings)}</code>
          </div>
        </div>
      </div>

      <div className="hook-demo">
        <h4>🔷 useArray&lt;T&gt;</h4>
        <div className="code-block small">
          <pre>{`function useArray<T>(initialArray: T[] = []) {
  return { 
    array, 
    push, 
    filter, 
    update, 
    remove, 
    clear 
  };
}

// 使用
const todos = useArray<Todo>([]);
todos.push({ id: 1, text: '新任务', done: false });`}</pre>
        </div>
        <div className="demo-area">
          <h5>待办事项演示</h5>
          <div className="todo-input">
            <input 
              value={newTodo}
              onChange={e => setNewTodo(e.target.value)}
              placeholder="添加新任务..."
              onKeyDown={e => e.key === 'Enter' && addTodo()}
            />
            <button onClick={addTodo}>添加</button>
          </div>
          <ul className="todo-list">
            {todoArray.array.map((todo, index) => (
              <li key={todo.id} className={todo.done ? 'done' : ''}>
                <input 
                  type="checkbox"
                  checked={todo.done}
                  onChange={() => todoArray.update(index, { 
                    ...todo, 
                    done: !todo.done 
                  })}
                />
                <span>{todo.text}</span>
                <button 
                  className="delete-btn"
                  onClick={() => todoArray.remove(index)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          {todoArray.array.length > 0 && (
            <button className="clear-btn" onClick={todoArray.clear}>
              清空所有
            </button>
          )}
        </div>
      </div>

      <div className="hook-demo">
        <h4>🔷 useMap&lt;K, V&gt;</h4>
        <div className="code-block small">
          <pre>{`function useMap<K, V>(initialMap: Map<K, V> = new Map()) {
  return { map, set, get, remove, clear, has, size };
}

// 使用 - 两个类型参数
const scores = useMap<string, number>();
scores.set('Alice', 95);
scores.get('Alice'); // number | undefined`}</pre>
        </div>
        <div className="demo-area">
          <h5>分数管理演示</h5>
          <div className="score-controls">
            <button onClick={() => scores.set('Alice', Math.floor(Math.random() * 40) + 60)}>
              添加/更新 Alice
            </button>
            <button onClick={() => scores.set('Bob', Math.floor(Math.random() * 40) + 60)}>
              添加/更新 Bob
            </button>
            <button onClick={() => scores.set('Charlie', Math.floor(Math.random() * 40) + 60)}>
              添加/更新 Charlie
            </button>
            <button onClick={scores.clear} className="clear-btn">清空</button>
          </div>
          <div className="score-display">
            {scores.size === 0 ? (
              <p className="empty-hint">点击按钮添加分数</p>
            ) : (
              <table className="score-table">
                <thead>
                  <tr><th>姓名</th><th>分数</th><th>操作</th></tr>
                </thead>
                <tbody>
                  {Array.from(scores.map.entries()).map(([name, score]) => (
                    <tr key={name}>
                      <td>{name}</td>
                      <td>{score}</td>
                      <td>
                        <button onClick={() => scores.remove(name)}>删除</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 5. 高级泛型技巧
// ============================================

function AdvancedGenerics() {
  return (
    <section className="lesson-section">
      <h3>5. 高级泛型技巧</h3>

      <div className="technique-section">
        <h4>🔹 keyof 与索引访问类型</h4>
        <div className="code-block">
          <pre>{`// 创建类型安全的属性选择器
interface SelectProps<T, K extends keyof T> {
  data: T[];
  labelKey: K;
  valueKey: K;
  onChange: (item: T) => void;
}

// T[K] - 索引访问类型
function FormField<T, K extends keyof T>({
  obj,
  field,
  onChange
}: {
  obj: T;
  field: K;
  onChange: (value: T[K]) => void;
}) {
  const value = obj[field]; // 类型是 T[K]
  // ...
}

// 使用
<FormField 
  obj={user} 
  field="name"  // 只能是 User 的属性名
  onChange={(v) => {}} // v 的类型是 string
/>`}</pre>
        </div>
      </div>

      <div className="technique-section">
        <h4>🔹 条件类型</h4>
        <div className="code-block">
          <pre>{`// 根据条件返回不同类型
type LoadingState<T> = 
  T extends undefined 
    ? { loading: true } 
    : { loading: false; data: T };

// 在组件中使用
interface AsyncComponentProps<T> {
  data: T | undefined;
  render: (data: T) => React.ReactNode;
}

function AsyncComponent<T>({ data, render }: AsyncComponentProps<T>) {
  if (data === undefined) {
    return <Loading />;
  }
  return <>{render(data)}</>;
}`}</pre>
        </div>
      </div>

      <div className="technique-section">
        <h4>🔹 infer 类型推断</h4>
        <div className="code-block">
          <pre>{`// 从 Promise 中提取类型
type Awaited<T> = T extends Promise<infer U> ? U : T;

// 从函数返回值提取类型
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

// 从数组中提取元素类型
type ElementOf<T> = T extends (infer E)[] ? E : never;

// 实际应用
type UserResponse = Awaited<Promise<User>>; // User
type Items = ElementOf<Product[]>; // Product`}</pre>
        </div>
      </div>

      <div className="technique-section">
        <h4>🔹 泛型约束组合</h4>
        <div className="code-block">
          <pre>{`// 多重约束
interface Identifiable {
  id: string | number;
}

interface Nameable {
  name: string;
}

// T 必须同时满足两个接口
function displayItem<T extends Identifiable & Nameable>(item: T) {
  console.log(\`\${item.id}: \${item.name}\`);
}

// 使用约束确保类型安全
interface SortableListProps<T extends { id: number }> {
  items: T[];
  sortBy: keyof T;
  onSort: (sorted: T[]) => void;
}

// 泛型组件
function SortableList<T extends { id: number }>({ 
  items, 
  sortBy 
}: SortableListProps<T>) {
  const sorted = [...items].sort((a, b) => {
    // 可以安全地访问 sortBy 属性
    return String(a[sortBy]).localeCompare(String(b[sortBy]));
  });
  // ...
}`}</pre>
        </div>
      </div>

      <div className="technique-section">
        <h4>🔹 映射类型与泛型</h4>
        <div className="code-block">
          <pre>{`// 创建表单状态类型
type FormState<T> = {
  [K in keyof T]: {
    value: T[K];
    error: string | null;
    touched: boolean;
  };
};

// 使用
interface LoginForm {
  email: string;
  password: string;
}

type LoginFormState = FormState<LoginForm>;
// {
//   email: { value: string; error: string | null; touched: boolean };
//   password: { value: string; error: string | null; touched: boolean };
// }

// 泛型 Hook 使用映射类型
function useForm<T extends object>(initial: T) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  
  const setField = <K extends keyof T>(field: K, value: T[K]) => {
    setValues(prev => ({ ...prev, [field]: value }));
  };
  
  return { values, errors, setField, setErrors };
}`}</pre>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 6. 实战：构建可复用组件库
// ============================================

// 更复杂的泛型组件示例：可编辑表格
interface EditableColumn<T> {
  key: keyof T
  header: string
  editable?: boolean
  render?: (value: T[keyof T], item: T) => React.ReactNode
  validate?: (value: string) => string | null
}

interface EditableTableProps<T extends { id: string | number }> {
  data: T[]
  columns: EditableColumn<T>[]
  onUpdate: (id: T['id'], field: keyof T, value: T[keyof T]) => void
  onDelete?: (id: T['id']) => void
}

function EditableTable<T extends { id: string | number }>({
  data,
  columns,
  onUpdate,
  onDelete
}: EditableTableProps<T>) {
  const [editingCell, setEditingCell] = useState<{
    id: T['id']
    field: keyof T
  } | null>(null)
  const [editValue, setEditValue] = useState('')

  const startEdit = (id: T['id'], field: keyof T, currentValue: unknown) => {
    setEditingCell({ id, field })
    setEditValue(String(currentValue))
  }

  const saveEdit = () => {
    if (editingCell) {
      onUpdate(editingCell.id, editingCell.field, editValue as T[keyof T])
      setEditingCell(null)
    }
  }

  const cancelEdit = () => {
    setEditingCell(null)
    setEditValue('')
  }

  return (
    <table className="editable-table">
      <thead>
        <tr>
          {columns.map(col => (
            <th key={String(col.key)}>{col.header}</th>
          ))}
          {onDelete && <th>操作</th>}
        </tr>
      </thead>
      <tbody>
        {data.map(item => (
          <tr key={String(item.id)}>
            {columns.map(col => {
              const isEditing = editingCell?.id === item.id && 
                               editingCell?.field === col.key
              const value = item[col.key]

              return (
                <td key={String(col.key)}>
                  {isEditing ? (
                    <div className="edit-cell">
                      <input
                        value={editValue}
                        onChange={e => setEditValue(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') saveEdit()
                          if (e.key === 'Escape') cancelEdit()
                        }}
                        autoFocus
                      />
                      <button onClick={saveEdit}>✓</button>
                      <button onClick={cancelEdit}>✗</button>
                    </div>
                  ) : (
                    <div 
                      className={col.editable ? 'editable-cell' : ''}
                      onClick={() => col.editable && startEdit(item.id, col.key, value)}
                    >
                      {col.render ? col.render(value, item) : String(value)}
                      {col.editable && <span className="edit-hint">✏️</span>}
                    </div>
                  )}
                </td>
              )
            })}
            {onDelete && (
              <td>
                <button 
                  className="delete-row-btn"
                  onClick={() => onDelete(item.id)}
                >
                  删除
                </button>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// 复合 Select 组件
interface ComboBoxProps<T> {
  options: T[]
  value: T | null
  onChange: (value: T | null) => void
  getLabel: (item: T) => string
  filterFn?: (item: T, query: string) => boolean
  placeholder?: string
  allowCreate?: boolean
  onCreate?: (label: string) => T
}

function ComboBox<T>({
  options,
  value,
  onChange,
  getLabel,
  filterFn,
  placeholder = '搜索...',
  allowCreate,
  onCreate
}: ComboBoxProps<T>) {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  const defaultFilter = useCallback((item: T, q: string) => 
    getLabel(item).toLowerCase().includes(q.toLowerCase())
  , [getLabel])

  const filteredOptions = useMemo(() => {
    if (!query) return options
    return options.filter(item => 
      (filterFn || defaultFilter)(item, query)
    )
  }, [options, query, filterFn, defaultFilter])

  const handleSelect = (item: T) => {
    onChange(item)
    setQuery(getLabel(item))
    setIsOpen(false)
  }

  const handleCreate = () => {
    if (allowCreate && onCreate && query) {
      const newItem = onCreate(query)
      onChange(newItem)
      setIsOpen(false)
    }
  }

  return (
    <div className="combo-box">
      <input
        value={value ? getLabel(value) : query}
        onChange={e => {
          setQuery(e.target.value)
          onChange(null)
          setIsOpen(true)
        }}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
      />
      {isOpen && (
        <div className="combo-dropdown">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((item, i) => (
              <div 
                key={i} 
                className="combo-option"
                onClick={() => handleSelect(item)}
              >
                {getLabel(item)}
              </div>
            ))
          ) : allowCreate && query ? (
            <div className="combo-create" onClick={handleCreate}>
              创建 "{query}"
            </div>
          ) : (
            <div className="combo-empty">无匹配结果</div>
          )}
        </div>
      )}
    </div>
  )
}

function PracticalExamples() {
  // EditableTable 演示数据
  interface Employee {
    id: number
    name: string
    department: string
    salary: number
  }

  const [employees, setEmployees] = useState<Employee[]>([
    { id: 1, name: '张三', department: '技术部', salary: 15000 },
    { id: 2, name: '李四', department: '产品部', salary: 12000 },
    { id: 3, name: '王五', department: '设计部', salary: 10000 },
  ])

  const employeeColumns: EditableColumn<Employee>[] = [
    { key: 'name', header: '姓名', editable: true },
    { key: 'department', header: '部门', editable: true },
    { 
      key: 'salary', 
      header: '薪资', 
      editable: true,
      render: (v) => `¥${Number(v).toLocaleString()}`
    },
  ]

  const handleUpdate = (
    id: number, 
    field: keyof Employee, 
    value: Employee[keyof Employee]
  ) => {
    setEmployees(prev => prev.map(emp => 
      emp.id === id 
        ? { ...emp, [field]: field === 'salary' ? Number(value) : value }
        : emp
    ))
  }

  const handleDelete = (id: number) => {
    setEmployees(prev => prev.filter(emp => emp.id !== id))
  }

  // ComboBox 演示
  interface City {
    id: number
    name: string
    province: string
  }

  const cities: City[] = [
    { id: 1, name: '北京', province: '北京' },
    { id: 2, name: '上海', province: '上海' },
    { id: 3, name: '深圳', province: '广东' },
    { id: 4, name: '杭州', province: '浙江' },
    { id: 5, name: '成都', province: '四川' },
  ]

  const [selectedCity, setSelectedCity] = useState<City | null>(null)

  return (
    <section className="lesson-section">
      <h3>6. 实战：构建可复用组件库</h3>

      <div className="practical-demo">
        <h4>🔷 可编辑表格 EditableTable&lt;T&gt;</h4>
        <p className="demo-desc">
          点击带有 ✏️ 图标的单元格进行编辑，Enter 保存，Escape 取消
        </p>
        <div className="code-block small">
          <pre>{`interface EditableTableProps<T extends { id: string | number }> {
  data: T[];
  columns: EditableColumn<T>[];
  onUpdate: (id: T['id'], field: keyof T, value: T[keyof T]) => void;
  onDelete?: (id: T['id']) => void;
}`}</pre>
        </div>
        <EditableTable<Employee>
          data={employees}
          columns={employeeColumns}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      </div>

      <div className="practical-demo">
        <h4>🔷 组合框 ComboBox&lt;T&gt;</h4>
        <p className="demo-desc">
          支持搜索过滤、键盘导航、自定义创建
        </p>
        <div className="code-block small">
          <pre>{`interface ComboBoxProps<T> {
  options: T[];
  value: T | null;
  onChange: (value: T | null) => void;
  getLabel: (item: T) => string;
  filterFn?: (item: T, query: string) => boolean;
  allowCreate?: boolean;
  onCreate?: (label: string) => T;
}`}</pre>
        </div>
        <div className="combo-demo">
          <ComboBox<City>
            options={cities}
            value={selectedCity}
            onChange={setSelectedCity}
            getLabel={c => `${c.name} (${c.province})`}
            placeholder="搜索城市..."
          />
          {selectedCity && (
            <div className="selected-info">
              已选择：{selectedCity.name}，{selectedCity.province}
            </div>
          )}
        </div>
      </div>

      <div className="summary-box">
        <h4>📝 泛型组件设计要点</h4>
        <ul>
          <li><strong>从简单开始</strong>：先实现功能，再抽象泛型</li>
          <li><strong>合理约束</strong>：使用 extends 限制类型范围</li>
          <li><strong>类型推断</strong>：让 TypeScript 自动推断，减少手动标注</li>
          <li><strong>回调类型</strong>：确保回调函数参数类型正确传递</li>
          <li><strong>默认类型</strong>：为常见场景提供合理的默认类型</li>
        </ul>
      </div>
    </section>
  )
}

// ============================================
// 主组件
// ============================================

export function Lesson17_GenericComponents() {
  const [activeSection, setActiveSection] = useState(0)

  const sections = [
    { id: 'basics', title: '泛型基础', component: GenericBasics },
    { id: 'syntax', title: '语法详解', component: GenericSyntax },
    { id: 'patterns', title: '组件模式', component: GenericPatterns },
    { id: 'hooks', title: '泛型 Hooks', component: GenericHooks },
    { id: 'advanced', title: '高级技巧', component: AdvancedGenerics },
    { id: 'practical', title: '实战演练', component: PracticalExamples },
  ]

  const ActiveComponent = sections[activeSection].component

  return (
    <div className="lesson-container">
      <h2>Lesson 17: 泛型组件与泛型 Hooks</h2>
      
      <div className="lesson-intro">
        <p>
          泛型是 TypeScript 最强大的特性之一，它让我们能够创建<strong>类型安全且高度可复用</strong>的组件和 Hooks。
          本课将深入讲解如何在 React 中有效地使用泛型。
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

export default Lesson17_GenericComponents
