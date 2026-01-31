/**
 * Lesson 16: 自定义 Hook 设计模式与最佳实践
 * 
 * 本课程讲解：
 * 1. 自定义 Hook 基础
 * 2. 常见设计模式
 * 3. TypeScript 泛型在 Hook 中的应用
 * 4. Hook 的组合与复用
 * 5. 最佳实践与反模式
 * 6. 实战：构建实用的自定义 Hook
 */

import { 
  useState, 
  useEffect, 
  useCallback, 
  useSyncExternalStore
} from 'react'

// ============================================
// 1. 自定义 Hook 基础
// ============================================

function CustomHookBasics() {
  return (
    <div className="concept-box">
      <h3>🎣 自定义 Hook 基础</h3>
      
      <div className="hook-intro">
        <h4>📖 什么是自定义 Hook？</h4>
        <p>
          自定义 Hook 是一个<strong>以 "use" 开头的 JavaScript 函数</strong>，
          它可以调用其他 Hook。自定义 Hook 让你能够把组件逻辑提取到<strong>可复用的函数</strong>中。
        </p>
      </div>
      
      <div className="naming-convention">
        <h4>📝 命名规范</h4>
        <div className="rules-grid">
          <div className="rule-item">
            <span className="rule-icon">✅</span>
            <code>useCounter</code>
            <span className="rule-desc">以 use 开头</span>
          </div>
          <div className="rule-item">
            <span className="rule-icon">✅</span>
            <code>useLocalStorage</code>
            <span className="rule-desc">描述功能</span>
          </div>
          <div className="rule-item">
            <span className="rule-icon">✅</span>
            <code>useFetchData</code>
            <span className="rule-desc">动词+名词</span>
          </div>
          <div className="rule-item">
            <span className="rule-icon">❌</span>
            <code>counter</code>
            <span className="rule-desc">缺少 use 前缀</span>
          </div>
          <div className="rule-item">
            <span className="rule-icon">❌</span>
            <code>useData</code>
            <span className="rule-desc">太笼统</span>
          </div>
        </div>
      </div>
      
      <div className="basic-example">
        <h4>🔧 基本结构</h4>
        <pre className="code-block">{`// 最简单的自定义 Hook
function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue)
  
  const increment = useCallback(() => setCount(c => c + 1), [])
  const decrement = useCallback(() => setCount(c => c - 1), [])
  const reset = useCallback(() => setCount(initialValue), [initialValue])
  
  // 返回值：状态 + 操作方法
  return { count, increment, decrement, reset }
}

// 在组件中使用
function Counter() {
  const { count, increment, decrement, reset } = useCounter(10)
  
  return (
    <div>
      <span>{count}</span>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>Reset</button>
    </div>
  )
}`}</pre>
      </div>
      
      <div className="hook-benefits">
        <h4>✨ 自定义 Hook 的优势</h4>
        <div className="benefits-list">
          <div className="benefit">
            <span className="benefit-icon">🔄</span>
            <strong>逻辑复用</strong>
            <p>在多个组件间共享状态逻辑</p>
          </div>
          <div className="benefit">
            <span className="benefit-icon">📦</span>
            <strong>关注点分离</strong>
            <p>把复杂逻辑从组件中抽离</p>
          </div>
          <div className="benefit">
            <span className="benefit-icon">🧪</span>
            <strong>易于测试</strong>
            <p>独立测试 Hook 逻辑</p>
          </div>
          <div className="benefit">
            <span className="benefit-icon">📖</span>
            <strong>可读性</strong>
            <p>组件代码更简洁清晰</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 2. 常见设计模式
// ============================================

function DesignPatterns() {
  return (
    <div className="concept-box">
      <h3>🎨 常见设计模式</h3>
      
      <div className="pattern-section">
        <h4>模式 1：状态管理 Hook</h4>
        <p className="pattern-desc">封装复杂的状态逻辑，返回状态和更新方法</p>
        <pre className="code-block">{`// useToggle - 布尔切换
function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue)
  
  const toggle = useCallback(() => setValue(v => !v), [])
  const setTrue = useCallback(() => setValue(true), [])
  const setFalse = useCallback(() => setValue(false), [])
  
  return [value, { toggle, setTrue, setFalse }] as const
}

// 使用
const [isOpen, { toggle, setTrue, setFalse }] = useToggle()

// useArray - 数组操作
function useArray<T>(initialValue: T[] = []) {
  const [array, setArray] = useState(initialValue)
  
  const push = useCallback((item: T) => {
    setArray(arr => [...arr, item])
  }, [])
  
  const remove = useCallback((index: number) => {
    setArray(arr => arr.filter((_, i) => i !== index))
  }, [])
  
  const update = useCallback((index: number, item: T) => {
    setArray(arr => arr.map((v, i) => i === index ? item : v))
  }, [])
  
  const clear = useCallback(() => setArray([]), [])
  
  return { array, set: setArray, push, remove, update, clear }
}`}</pre>
      </div>
      
      <div className="pattern-section">
        <h4>模式 2：副作用 Hook</h4>
        <p className="pattern-desc">封装副作用逻辑，如定时器、事件监听、本地存储等</p>
        <pre className="code-block">{`// useInterval - 定时器
function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback)
  
  // 保持 callback 最新
  useEffect(() => {
    savedCallback.current = callback
  }, [callback])
  
  useEffect(() => {
    if (delay === null) return
    
    const id = setInterval(() => savedCallback.current(), delay)
    return () => clearInterval(id)
  }, [delay])
}

// useEventListener - 事件监听
function useEventListener<K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  element: Window | HTMLElement = window
) {
  const savedHandler = useRef(handler)
  
  useEffect(() => {
    savedHandler.current = handler
  }, [handler])
  
  useEffect(() => {
    const listener = (event: Event) => {
      savedHandler.current(event as WindowEventMap[K])
    }
    
    element.addEventListener(eventName, listener)
    return () => element.removeEventListener(eventName, listener)
  }, [eventName, element])
}`}</pre>
      </div>
      
      <div className="pattern-section">
        <h4>模式 3：数据获取 Hook</h4>
        <p className="pattern-desc">封装异步数据获取逻辑，处理 loading、error 状态</p>
        <pre className="code-block">{`// useFetch - 通用数据获取
interface UseFetchResult<T> {
  data: T | null
  loading: boolean
  error: Error | null
  refetch: () => void
}

function useFetch<T>(url: string): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  
  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error('Network error')
      const json = await response.json()
      setData(json)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
    } finally {
      setLoading(false)
    }
  }, [url])
  
  useEffect(() => {
    fetchData()
  }, [fetchData])
  
  return { data, loading, error, refetch: fetchData }
}

// 使用
function UserProfile({ userId }: { userId: string }) {
  const { data: user, loading, error } = useFetch<User>(\`/api/users/\${userId}\`)
  
  if (loading) return <Spinner />
  if (error) return <ErrorMessage error={error} />
  return <Profile user={user!} />
}`}</pre>
      </div>
      
      <div className="pattern-section">
        <h4>模式 4：UI 状态 Hook</h4>
        <p className="pattern-desc">封装 UI 交互逻辑，如模态框、下拉菜单等</p>
        <pre className="code-block">{`// useDisclosure - 模态框/抽屉控制
function useDisclosure(initialOpen = false) {
  const [isOpen, setIsOpen] = useState(initialOpen)
  
  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])
  const toggle = useCallback(() => setIsOpen(v => !v), [])
  
  return { isOpen, open, close, toggle }
}

// useHover - 悬停检测
function useHover<T extends HTMLElement>() {
  const [isHovered, setIsHovered] = useState(false)
  const ref = useRef<T>(null)
  
  useEffect(() => {
    const node = ref.current
    if (!node) return
    
    const handleEnter = () => setIsHovered(true)
    const handleLeave = () => setIsHovered(false)
    
    node.addEventListener('mouseenter', handleEnter)
    node.addEventListener('mouseleave', handleLeave)
    
    return () => {
      node.removeEventListener('mouseenter', handleEnter)
      node.removeEventListener('mouseleave', handleLeave)
    }
  }, [])
  
  return { ref, isHovered }
}`}</pre>
      </div>
    </div>
  )
}

// ============================================
// 3. TypeScript 泛型在 Hook 中的应用
// ============================================

function TypeScriptGenerics() {
  return (
    <div className="concept-box">
      <h3>🔷 TypeScript 泛型在 Hook 中的应用</h3>
      
      <div className="generics-intro">
        <p>
          泛型让自定义 Hook 更加灵活和类型安全。
          通过泛型，Hook 可以处理<strong>不同类型的数据</strong>，
          同时保持<strong>完整的类型推断</strong>。
        </p>
      </div>
      
      <div className="generic-pattern">
        <h4>模式 1：泛型状态 Hook</h4>
        <pre className="code-block">{`// useLocalStorage - 支持任意类型
function useLocalStorage<T>(
  key: string, 
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  // 惰性初始化
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? (JSON.parse(item) as T) : initialValue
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

// 使用 - 类型自动推断
const [user, setUser] = useLocalStorage('user', { name: '', age: 0 })
// user 的类型自动推断为 { name: string; age: number }

const [items, setItems] = useLocalStorage<string[]>('items', [])
// 显式指定类型`}</pre>
      </div>
      
      <div className="generic-pattern">
        <h4>模式 2：泛型约束（extends）</h4>
        <pre className="code-block">{`// 限制泛型必须有 id 属性
interface Identifiable {
  id: string | number
}

function useSelection<T extends Identifiable>(items: T[]) {
  const [selectedIds, setSelectedIds] = useState<Set<T['id']>>(new Set())
  
  const toggle = useCallback((id: T['id']) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])
  
  const isSelected = useCallback((id: T['id']) => {
    return selectedIds.has(id)
  }, [selectedIds])
  
  const selectedItems = useMemo(() => {
    return items.filter(item => selectedIds.has(item.id))
  }, [items, selectedIds])
  
  const selectAll = useCallback(() => {
    setSelectedIds(new Set(items.map(item => item.id)))
  }, [items])
  
  const clearSelection = useCallback(() => {
    setSelectedIds(new Set())
  }, [])
  
  return {
    selectedIds,
    selectedItems,
    toggle,
    isSelected,
    selectAll,
    clearSelection
  }
}

// 使用
interface Product {
  id: number
  name: string
  price: number
}

function ProductList({ products }: { products: Product[] }) {
  const { selectedItems, toggle, isSelected, selectAll } = useSelection(products)
  // selectedItems 类型为 Product[]
}`}</pre>
      </div>
      
      <div className="generic-pattern">
        <h4>模式 3：多个泛型参数</h4>
        <pre className="code-block">{`// useAsync - 处理异步函数
interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: Error | null
}

function useAsync<TArgs extends unknown[], TResult>(
  asyncFn: (...args: TArgs) => Promise<TResult>
) {
  const [state, setState] = useState<AsyncState<TResult>>({
    data: null,
    loading: false,
    error: null
  })
  
  const execute = useCallback(async (...args: TArgs) => {
    setState({ data: null, loading: true, error: null })
    
    try {
      const result = await asyncFn(...args)
      setState({ data: result, loading: false, error: null })
      return result
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error')
      setState({ data: null, loading: false, error })
      throw error
    }
  }, [asyncFn])
  
  return { ...state, execute }
}

// 使用
const fetchUser = async (id: number): Promise<User> => {
  const res = await fetch(\`/api/users/\${id}\`)
  return res.json()
}

function UserComponent() {
  const { data, loading, execute } = useAsync(fetchUser)
  // data 类型为 User | null
  // execute 类型为 (id: number) => Promise<User>
  
  return (
    <button onClick={() => execute(123)}>
      {loading ? 'Loading...' : data?.name}
    </button>
  )
}`}</pre>
      </div>
      
      <div className="generic-pattern">
        <h4>模式 4：条件类型</h4>
        <pre className="code-block">{`// 根据参数类型决定返回类型
type FormValue<T> = T extends boolean 
  ? boolean 
  : T extends number 
    ? string  // input 返回 string，需要转换
    : string

interface UseFormFieldOptions<T> {
  initialValue: T
  validate?: (value: T) => string | null
}

function useFormField<T extends string | number | boolean>(
  options: UseFormFieldOptions<T>
) {
  const [value, setValue] = useState<T>(options.initialValue)
  const [error, setError] = useState<string | null>(null)
  const [touched, setTouched] = useState(false)
  
  const handleChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    let newValue: T
    
    if (typeof options.initialValue === 'boolean') {
      newValue = e.target.checked as T
    } else if (typeof options.initialValue === 'number') {
      newValue = Number(e.target.value) as T
    } else {
      newValue = e.target.value as T
    }
    
    setValue(newValue)
    
    if (options.validate) {
      setError(options.validate(newValue))
    }
  }, [options])
  
  const handleBlur = useCallback(() => {
    setTouched(true)
  }, [])
  
  return {
    value,
    error: touched ? error : null,
    touched,
    onChange: handleChange,
    onBlur: handleBlur,
    setValue,
    reset: () => setValue(options.initialValue)
  }
}`}</pre>
      </div>
    </div>
  )
}

// ============================================
// 4. Hook 的组合与复用
// ============================================

function HookComposition() {
  return (
    <div className="concept-box">
      <h3>🔗 Hook 的组合与复用</h3>
      
      <div className="composition-intro">
        <p>
          自定义 Hook 的强大之处在于可以<strong>组合其他 Hook</strong>。
          通过组合，可以构建出功能更强大、更复杂的 Hook。
        </p>
      </div>
      
      <div className="composition-example">
        <h4>示例：组合多个 Hook</h4>
        <pre className="code-block">{`// 基础 Hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value)
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  
  return debouncedValue
}

// 组合 Hook：搜索功能
function useSearch<T>(
  items: T[],
  searchFn: (item: T, query: string) => boolean,
  debounceMs = 300
) {
  const [query, setQuery] = useState('')
  
  // 组合 useDebounce
  const debouncedQuery = useDebounce(query, debounceMs)
  
  // 组合 useMemo 进行过滤
  const results = useMemo(() => {
    if (!debouncedQuery) return items
    return items.filter(item => searchFn(item, debouncedQuery))
  }, [items, debouncedQuery, searchFn])
  
  // 返回状态和方法
  return {
    query,
    setQuery,
    results,
    isSearching: query !== debouncedQuery
  }
}

// 使用
function ProductSearch({ products }: { products: Product[] }) {
  const { query, setQuery, results, isSearching } = useSearch(
    products,
    (product, q) => product.name.toLowerCase().includes(q.toLowerCase())
  )
  
  return (
    <div>
      <input 
        value={query} 
        onChange={e => setQuery(e.target.value)}
        placeholder="搜索产品..."
      />
      {isSearching && <span>搜索中...</span>}
      <ul>
        {results.map(p => <li key={p.id}>{p.name}</li>)}
      </ul>
    </div>
  )
}`}</pre>
      </div>
      
      <div className="composition-example">
        <h4>示例：分页 + 数据获取</h4>
        <pre className="code-block">{`// 基础分页 Hook
function usePagination(totalItems: number, itemsPerPage = 10) {
  const [page, setPage] = useState(1)
  
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  
  const goToPage = useCallback((p: number) => {
    setPage(Math.max(1, Math.min(p, totalPages)))
  }, [totalPages])
  
  const nextPage = useCallback(() => goToPage(page + 1), [page, goToPage])
  const prevPage = useCallback(() => goToPage(page - 1), [page, goToPage])
  
  return {
    page,
    totalPages,
    itemsPerPage,
    goToPage,
    nextPage,
    prevPage,
    hasNext: page < totalPages,
    hasPrev: page > 1
  }
}

// 组合：分页数据获取
interface PaginatedResponse<T> {
  items: T[]
  total: number
}

function usePaginatedFetch<T>(
  baseUrl: string,
  itemsPerPage = 10
) {
  const [total, setTotal] = useState(0)
  const pagination = usePagination(total, itemsPerPage)
  
  const url = useMemo(() => {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(itemsPerPage)
    })
    return \`\${baseUrl}?\${params}\`
  }, [baseUrl, pagination.page, itemsPerPage])
  
  const { data, loading, error, refetch } = useFetch<PaginatedResponse<T>>(url)
  
  // 更新总数
  useEffect(() => {
    if (data) setTotal(data.total)
  }, [data])
  
  return {
    items: data?.items ?? [],
    loading,
    error,
    refetch,
    ...pagination
  }
}`}</pre>
      </div>
    </div>
  )
}

// ============================================
// 5. 最佳实践与反模式
// ============================================

function BestPractices() {
  return (
    <div className="concept-box">
      <h3>📋 最佳实践与反模式</h3>
      
      <div className="practices-section do">
        <h4>✅ 最佳实践</h4>
        
        <div className="practice-item">
          <strong>1. 单一职责</strong>
          <p>每个 Hook 只做一件事，保持功能聚焦</p>
          <pre className="code-block small">{`// ✅ 好：职责单一
function useCounter() { /* 只管计数 */ }
function useLocalStorage() { /* 只管本地存储 */ }

// ❌ 差：职责混乱
function useCounterWithLocalStorageAndAPI() { /* 太多职责 */ }`}</pre>
        </div>
        
        <div className="practice-item">
          <strong>2. 返回稳定的引用</strong>
          <p>使用 useCallback/useMemo 确保返回的函数和对象引用稳定</p>
          <pre className="code-block small">{`// ✅ 好：返回的函数引用稳定
function useCounter() {
  const [count, setCount] = useState(0)
  const increment = useCallback(() => setCount(c => c + 1), [])
  return { count, increment }
}

// ❌ 差：每次都创建新函数
function useCounter() {
  const [count, setCount] = useState(0)
  const increment = () => setCount(count + 1)  // 每次渲染新函数
  return { count, increment }
}`}</pre>
        </div>
        
        <div className="practice-item">
          <strong>3. 提供清晰的返回类型</strong>
          <p>明确定义返回类型，增强可读性和类型安全</p>
          <pre className="code-block small">{`// ✅ 好：明确的返回类型
interface UseCounterReturn {
  count: number
  increment: () => void
  decrement: () => void
  reset: () => void
}

function useCounter(initial = 0): UseCounterReturn {
  // ...
}

// 或者使用 as const 让元组类型更精确
function useToggle(initial = false) {
  const [value, setValue] = useState(initial)
  const toggle = useCallback(() => setValue(v => !v), [])
  return [value, toggle] as const  // readonly [boolean, () => void]
}`}</pre>
        </div>
        
        <div className="practice-item">
          <strong>4. 支持配置选项</strong>
          <p>使用配置对象让 Hook 更灵活</p>
          <pre className="code-block small">{`// ✅ 好：配置对象模式
interface UseDebounceOptions {
  delay?: number
  leading?: boolean
  trailing?: boolean
}

function useDebounce<T>(
  value: T, 
  options: UseDebounceOptions = {}
): T {
  const { delay = 300, leading = false, trailing = true } = options
  // ...
}`}</pre>
        </div>
      </div>
      
      <div className="practices-section dont">
        <h4>❌ 反模式</h4>
        
        <div className="antipattern-item">
          <strong>1. 条件调用 Hook</strong>
          <pre className="code-block small">{`// ❌ 错误：条件调用
function useData(shouldFetch: boolean) {
  if (shouldFetch) {
    const [data, setData] = useState(null)  // 违反 Hook 规则！
  }
}

// ✅ 正确：在 Hook 内部处理条件
function useData(shouldFetch: boolean) {
  const [data, setData] = useState(null)
  
  useEffect(() => {
    if (!shouldFetch) return
    fetchData().then(setData)
  }, [shouldFetch])
  
  return data
}`}</pre>
        </div>
        
        <div className="antipattern-item">
          <strong>2. 在 Hook 中返回 JSX</strong>
          <pre className="code-block small">{`// ❌ 错误：Hook 返回 JSX
function useModal() {
  const [isOpen, setIsOpen] = useState(false)
  
  // 不要这样做！
  const Modal = () => isOpen && <div>Modal Content</div>
  
  return { Modal, open: () => setIsOpen(true) }
}

// ✅ 正确：只返回状态和方法
function useModal() {
  const [isOpen, setIsOpen] = useState(false)
  return { 
    isOpen, 
    open: () => setIsOpen(true),
    close: () => setIsOpen(false) 
  }
}`}</pre>
        </div>
        
        <div className="antipattern-item">
          <strong>3. 过度抽象</strong>
          <pre className="code-block small">{`// ❌ 错误：过度抽象
function useValue(initial) {
  const [value, setValue] = useState(initial)
  return [value, setValue]  // 这就是 useState 本身！
}

// ✅ 正确：只在有额外价值时创建 Hook
function useCounter(initial = 0) {
  const [count, setCount] = useState(initial)
  // 提供了额外的便利方法
  const increment = useCallback(() => setCount(c => c + 1), [])
  const decrement = useCallback(() => setCount(c => c - 1), [])
  return { count, increment, decrement }
}`}</pre>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 6. 实战示例
// ============================================

// 实用 Hook 1: useDebounce
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value)
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  
  return debouncedValue
}

// 实用 Hook 2: useLocalStorage
function useLocalStorage<T>(
  key: string, 
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? (JSON.parse(item) as T) : initialValue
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

// 实用 Hook 3: useToggle
function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue)
  
  const toggle = useCallback(() => setValue(v => !v), [])
  const setTrue = useCallback(() => setValue(true), [])
  const setFalse = useCallback(() => setValue(false), [])
  
  return [value, { toggle, setTrue, setFalse }] as const
}

// 实用 Hook 4: useMediaQuery
function useMediaQuery(query: string): boolean {
  const getMatches = (query: string): boolean => {
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches
    }
    return false
  }
  
  const subscribe = useCallback((callback: () => void) => {
    const matchMedia = window.matchMedia(query)
    matchMedia.addEventListener('change', callback)
    return () => matchMedia.removeEventListener('change', callback)
  }, [query])
  
  const getSnapshot = useCallback(() => getMatches(query), [query])
  
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

// 演示组件
function PracticalExamples() {
  // useDebounce 演示
  const [searchTerm, setSearchTerm] = useState('')
  const debouncedSearch = useDebounce(searchTerm, 500)
  
  // useLocalStorage 演示
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'light')
  
  // useToggle 演示
  const [isExpanded, { toggle }] = useToggle(false)
  
  // useMediaQuery 演示
  const isMobile = useMediaQuery('(max-width: 768px)')
  
  return (
    <div className="concept-box">
      <h3>🔧 实战演示</h3>
      
      <div className="demo-grid">
        <div className="demo-card">
          <h4>useDebounce</h4>
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="输入搜索词..."
            className="demo-input"
          />
          <p className="demo-output">
            实时值: <code>{searchTerm || '(空)'}</code>
          </p>
          <p className="demo-output">
            防抖值: <code>{debouncedSearch || '(空)'}</code>
          </p>
        </div>
        
        <div className="demo-card">
          <h4>useLocalStorage</h4>
          <div className="theme-toggle">
            <button 
              onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}
              className={`theme-btn ${theme}`}
            >
              {theme === 'light' ? '🌞 Light' : '🌙 Dark'}
            </button>
          </div>
          <p className="demo-output">
            当前主题: <code>{theme}</code>
            <br />
            <small>刷新页面后仍会保留</small>
          </p>
        </div>
        
        <div className="demo-card">
          <h4>useToggle</h4>
          <button onClick={toggle} className="toggle-btn">
            {isExpanded ? '收起 ▲' : '展开 ▼'}
          </button>
          {isExpanded && (
            <div className="toggle-content">
              这是展开的内容！
            </div>
          )}
        </div>
        
        <div className="demo-card">
          <h4>useMediaQuery</h4>
          <p className="demo-output">
            当前设备: <code>{isMobile ? '📱 移动端' : '🖥️ 桌面端'}</code>
          </p>
          <small>调整浏览器窗口大小试试</small>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 7. 总结
// ============================================

function Summary() {
  return (
    <div className="lesson-summary">
      <h3>📚 本课小结</h3>
      <div className="summary-content">
        <div className="summary-item">
          <strong>自定义 Hook</strong>
          <span>以 use 开头，可调用其他 Hook 的函数</span>
        </div>
        <div className="summary-item">
          <strong>常见模式</strong>
          <span>状态管理、副作用、数据获取、UI 状态</span>
        </div>
        <div className="summary-item">
          <strong>TypeScript 泛型</strong>
          <span>提供类型安全和灵活性</span>
        </div>
        <div className="summary-item">
          <strong>Hook 组合</strong>
          <span>通过组合构建复杂功能</span>
        </div>
        <div className="summary-item">
          <strong>最佳实践</strong>
          <span>单一职责、稳定引用、明确类型</span>
        </div>
      </div>
    </div>
  )
}

// ============================================
// 主组件
// ============================================

export default function CustomHooksLesson() {
  return (
    <div className="lesson-container">
      <h2>自定义 Hook：设计模式与最佳实践</h2>
      <p className="lesson-intro">
        学习如何设计和构建可复用的自定义 Hook，
        掌握 TypeScript 泛型的应用，实现逻辑封装与复用。
      </p>
      
      <CustomHookBasics />
      <DesignPatterns />
      <TypeScriptGenerics />
      <HookComposition />
      <BestPractices />
      <PracticalExamples />
      <Summary />
      
      <div className="next-lesson-hint">
        <p>
          🎉 恭喜完成第五章！下一章我们将探索更高级的 React 模式！
        </p>
      </div>
    </div>
  )
}

export { CustomHooksLesson as Lesson16_CustomHooks }
