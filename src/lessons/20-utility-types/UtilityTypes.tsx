/**
 * Lesson 20: 高级类型工具（Utility Types）在组件 Props 中的应用
 * 
 * 本课程讲解：
 * 1. 内置 Utility Types 概览
 * 2. 在组件 Props 中的基础应用
 * 3. 组合使用 Utility Types
 * 4. 条件类型与映射类型
 * 5. 自定义 Utility Types
 * 6. 实战：构建灵活的组件 API
 */

import { useState, type ReactNode, type ComponentProps, type ButtonHTMLAttributes } from 'react'

// ============================================
// 1. 内置 Utility Types 概览
// ============================================

function BuiltInUtilityTypes() {
  return (
    <section className="lesson-section">
      <h3>1. 内置 Utility Types 概览</h3>
      
      <div className="concept-intro">
        <p>
          TypeScript 提供了一系列内置的<strong>类型工具</strong>（Utility Types），
          它们可以帮助我们从现有类型派生出新类型，使代码更加灵活和可复用。
        </p>
      </div>

      <div className="utility-grid">
        <div className="utility-card">
          <h4>Partial&lt;T&gt;</h4>
          <p>将所有属性变为可选</p>
          <div className="code-block">
            <pre>{`interface User {
  name: string;
  age: number;
}

type PartialUser = Partial<User>;
// { name?: string; age?: number; }`}</pre>
          </div>
        </div>

        <div className="utility-card">
          <h4>Required&lt;T&gt;</h4>
          <p>将所有属性变为必需</p>
          <div className="code-block">
            <pre>{`interface Config {
  theme?: string;
  debug?: boolean;
}

type RequiredConfig = Required<Config>;
// { theme: string; debug: boolean; }`}</pre>
          </div>
        </div>

        <div className="utility-card">
          <h4>Pick&lt;T, K&gt;</h4>
          <p>从类型中选取指定属性</p>
          <div className="code-block">
            <pre>{`interface User {
  id: number;
  name: string;
  email: string;
  avatar: string;
}

type UserPreview = Pick<User, 'id' | 'name'>;
// { id: number; name: string; }`}</pre>
          </div>
        </div>

        <div className="utility-card">
          <h4>Omit&lt;T, K&gt;</h4>
          <p>从类型中排除指定属性</p>
          <div className="code-block">
            <pre>{`interface User {
  id: number;
  name: string;
  password: string;
}

type PublicUser = Omit<User, 'password'>;
// { id: number; name: string; }`}</pre>
          </div>
        </div>

        <div className="utility-card">
          <h4>Record&lt;K, V&gt;</h4>
          <p>创建键值对类型</p>
          <div className="code-block">
            <pre>{`type Status = 'pending' | 'success' | 'error';

type StatusMessages = Record<Status, string>;
// { pending: string; success: string; error: string; }`}</pre>
          </div>
        </div>

        <div className="utility-card">
          <h4>Readonly&lt;T&gt;</h4>
          <p>将所有属性变为只读</p>
          <div className="code-block">
            <pre>{`interface Config {
  apiUrl: string;
  timeout: number;
}

type ReadonlyConfig = Readonly<Config>;
// { readonly apiUrl: string; readonly timeout: number; }`}</pre>
          </div>
        </div>

        <div className="utility-card">
          <h4>Extract&lt;T, U&gt;</h4>
          <p>提取可分配给 U 的类型</p>
          <div className="code-block">
            <pre>{`type AllTypes = string | number | boolean | null;

type StringOrNumber = Extract<AllTypes, string | number>;
// string | number`}</pre>
          </div>
        </div>

        <div className="utility-card">
          <h4>Exclude&lt;T, U&gt;</h4>
          <p>排除可分配给 U 的类型</p>
          <div className="code-block">
            <pre>{`type AllTypes = string | number | boolean | null;

type NonNullable = Exclude<AllTypes, null>;
// string | number | boolean`}</pre>
          </div>
        </div>
      </div>

      <div className="quick-reference">
        <h4>📋 快速参考表</h4>
        <table className="reference-table">
          <thead>
            <tr>
              <th>Utility Type</th>
              <th>作用</th>
              <th>常用场景</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>Partial&lt;T&gt;</code></td>
              <td>所有属性可选</td>
              <td>更新操作、表单初始值</td>
            </tr>
            <tr>
              <td><code>Required&lt;T&gt;</code></td>
              <td>所有属性必需</td>
              <td>确保配置完整</td>
            </tr>
            <tr>
              <td><code>Pick&lt;T, K&gt;</code></td>
              <td>选取属性子集</td>
              <td>创建视图模型</td>
            </tr>
            <tr>
              <td><code>Omit&lt;T, K&gt;</code></td>
              <td>排除指定属性</td>
              <td>隐藏敏感数据</td>
            </tr>
            <tr>
              <td><code>Record&lt;K, V&gt;</code></td>
              <td>创建映射类型</td>
              <td>状态映射、配置对象</td>
            </tr>
            <tr>
              <td><code>Readonly&lt;T&gt;</code></td>
              <td>所有属性只读</td>
              <td>不可变数据</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}

// ============================================
// 2. 在组件 Props 中的基础应用
// ============================================

// 基础用户类型
interface User {
  id: number
  name: string
  email: string
  avatar: string
  role: 'admin' | 'user' | 'guest'
  createdAt: Date
  settings: {
    theme: 'light' | 'dark'
    notifications: boolean
  }
}

// 使用 Pick 创建卡片 Props
type UserCardProps = Pick<User, 'name' | 'avatar' | 'role'>

function UserCard({ name, avatar, role }: UserCardProps) {
  const roleColors: Record<User['role'], string> = {
    admin: '#e53e3e',
    user: '#3182ce',
    guest: '#718096',
  }

  return (
    <div className="user-card-demo">
      <img src={avatar} alt={name} className="avatar" />
      <div className="info">
        <span className="name">{name}</span>
        <span className="role" style={{ color: roleColors[role] }}>{role}</span>
      </div>
    </div>
  )
}

// 使用 Partial 创建更新表单 Props
type UserUpdateFormProps = {
  userId: number
  initialData?: Partial<User>
  onSubmit: (data: Partial<User>) => void
}

function UserUpdateForm({ userId, initialData, onSubmit }: UserUpdateFormProps) {
  const [formData, setFormData] = useState<Partial<User>>(initialData || {})

  return (
    <form 
      className="update-form-demo"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(formData)
      }}
    >
      <p className="form-hint">用户 ID: {userId}（部分更新）</p>
      <input
        type="text"
        placeholder="姓名（可选）"
        value={formData.name || ''}
        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
      />
      <input
        type="email"
        placeholder="邮箱（可选）"
        value={formData.email || ''}
        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
      />
      <button type="submit">保存更改</button>
    </form>
  )
}

// 使用 Omit 排除内部属性
type PublicUserProps = Omit<User, 'settings' | 'createdAt'>

function PublicUserProfile({ id, name, email, avatar, role }: PublicUserProps) {
  return (
    <div className="public-profile-demo">
      <h4>公开资料</h4>
      <p><strong>ID:</strong> {id}</p>
      <p><strong>姓名:</strong> {name}</p>
      <p><strong>邮箱:</strong> {email}</p>
      <p><strong>头像:</strong> {avatar}</p>
      <p><strong>角色:</strong> {role}</p>
    </div>
  )
}

function PropsBasicApplication() {
  const mockUser: User = {
    id: 1,
    name: '张三',
    email: 'zhangsan@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangsan',
    role: 'admin',
    createdAt: new Date(),
    settings: { theme: 'dark', notifications: true }
  }

  return (
    <section className="lesson-section">
      <h3>2. 在组件 Props 中的基础应用</h3>

      <div className="pattern-section">
        <h4>🎯 Pick - 选取需要的属性</h4>
        <div className="code-block">
          <pre>{`// 从完整的 User 类型中选取卡片需要的属性
type UserCardProps = Pick<User, 'name' | 'avatar' | 'role'>;

function UserCard({ name, avatar, role }: UserCardProps) {
  // 只能访问 name, avatar, role
}`}</pre>
        </div>
        <div className="demo-area">
          <UserCard 
            name={mockUser.name} 
            avatar={mockUser.avatar} 
            role={mockUser.role} 
          />
        </div>
      </div>

      <div className="pattern-section">
        <h4>✏️ Partial - 部分更新场景</h4>
        <div className="code-block">
          <pre>{`// 所有属性变为可选，适合 PATCH 请求
type UserUpdateFormProps = {
  userId: number;
  initialData?: Partial<User>;  // 可以只传部分字段
  onSubmit: (data: Partial<User>) => void;
};`}</pre>
        </div>
        <div className="demo-area">
          <UserUpdateForm 
            userId={mockUser.id}
            initialData={{ name: mockUser.name }}
            onSubmit={(data) => console.log('更新数据:', data)}
          />
        </div>
      </div>

      <div className="pattern-section">
        <h4>🔒 Omit - 排除敏感或内部属性</h4>
        <div className="code-block">
          <pre>{`// 排除不应暴露的属性
type PublicUserProps = Omit<User, 'settings' | 'createdAt'>;

// 组件只能接收公开属性
function PublicUserProfile(props: PublicUserProps) { ... }`}</pre>
        </div>
        <div className="demo-area">
          <PublicUserProfile
            id={mockUser.id}
            name={mockUser.name}
            email={mockUser.email}
            avatar={mockUser.avatar}
            role={mockUser.role}
          />
        </div>
      </div>
    </section>
  )
}

// ============================================
// 3. 组合使用 Utility Types
// ============================================

// 组合示例：可编辑的只读表格
interface TableColumn<T> {
  key: keyof T
  title: string
  width?: number
  render?: (value: T[keyof T], record: T) => ReactNode
}

// 表格 Props：结合多个 Utility Types
// 教学示例类型 - 展示如何组合使用
interface DataTableProps<T extends { id: number | string }> {
  data: readonly T[]  // 只读数组
  columns: TableColumn<T>[]
  // 只选择部分事件处理器
  onRowClick?: (record: T) => void
  onRowSelect?: (selectedIds: Array<T['id']>) => void
  // 编辑功能：使用 Partial 允许部分更新
  onEdit?: (id: T['id'], changes: Partial<Omit<T, 'id'>>) => void
  // 配置项都是可选的
  config?: Partial<{
    selectable: boolean
    editable: boolean
    pagination: boolean
    pageSize: number
  }>
}

// 按钮组件：扩展原生按钮属性
interface CustomButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant: 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: ReactNode
}

function CustomButton({ 
  variant, 
  size = 'md', 
  loading, 
  icon, 
  children, 
  disabled,
  ...rest 
}: CustomButtonProps) {
  const baseClass = `custom-btn custom-btn-${variant} custom-btn-${size}`
  
  return (
    <button 
      className={baseClass}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? '⏳' : icon}
      {children}
    </button>
  )
}

// 输入框组件：使用 ComponentProps 获取原生属性
type InputProps = {
  label: string
  error?: string
} & Omit<ComponentProps<'input'>, 'className'>

function LabeledInput({ label, error, ...inputProps }: InputProps) {
  return (
    <div className="labeled-input">
      <label>{label}</label>
      <input {...inputProps} className={error ? 'input-error' : ''} />
      {error && <span className="error-text">{error}</span>}
    </div>
  )
}

function CombinedUtilityTypes() {
  return (
    <section className="lesson-section">
      <h3>3. 组合使用 Utility Types</h3>

      <div className="combo-pattern">
        <h4>🔗 Partial + Omit 组合</h4>
        <p className="pattern-desc">编辑时允许部分更新，但排除不可变字段</p>
        <div className="code-block">
          <pre>{`interface DataTableProps<T extends { id: number }> {
  data: readonly T[];
  
  // Partial + Omit 组合：部分更新，但 id 不可改
  onEdit?: (id: T['id'], changes: Partial<Omit<T, 'id'>>) => void;
}

// 使用示例
onEdit(1, { name: '新名称' }); // ✅ 只更新 name
onEdit(1, { id: 2 });          // ❌ 类型错误：不能修改 id`}</pre>
        </div>
      </div>

      <div className="combo-pattern">
        <h4>🎨 Omit + 原生属性扩展</h4>
        <p className="pattern-desc">继承原生元素属性，但覆盖或排除某些属性</p>
        <div className="code-block">
          <pre>{`// 方式1：使用 ButtonHTMLAttributes
interface CustomButtonProps 
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

// 方式2：使用 ComponentProps
type InputProps = {
  label: string;
  error?: string;
} & Omit<ComponentProps<'input'>, 'className'>;`}</pre>
        </div>
        <div className="demo-area">
          <div className="button-demo">
            <CustomButton variant="primary" size="sm">Primary SM</CustomButton>
            <CustomButton variant="secondary" size="md">Secondary MD</CustomButton>
            <CustomButton variant="danger" size="lg" loading>Loading...</CustomButton>
          </div>
          <div className="input-demo">
            <LabeledInput label="用户名" placeholder="请输入用户名" />
            <LabeledInput label="邮箱" type="email" error="邮箱格式不正确" />
          </div>
        </div>
      </div>

      <div className="combo-pattern">
        <h4>📦 Record + 联合类型</h4>
        <p className="pattern-desc">为每个变体定义对应的配置</p>
        <div className="code-block">
          <pre>{`type AlertVariant = 'info' | 'success' | 'warning' | 'error';

// 为每种变体定义样式
const alertStyles: Record<AlertVariant, { bg: string; icon: string }> = {
  info:    { bg: '#ebf8ff', icon: 'ℹ️' },
  success: { bg: '#f0fff4', icon: '✅' },
  warning: { bg: '#fffbeb', icon: '⚠️' },
  error:   { bg: '#fff5f5', icon: '❌' },
};

interface AlertProps {
  variant: AlertVariant;
  message: string;
}

function Alert({ variant, message }: AlertProps) {
  const style = alertStyles[variant]; // 类型安全的访问
  return <div style={{ background: style.bg }}>{style.icon} {message}</div>;
}`}</pre>
        </div>
        <div className="demo-area">
          <AlertDemo />
        </div>
      </div>
    </section>
  )
}

// Alert 组件演示
type AlertVariant = 'info' | 'success' | 'warning' | 'error'

const alertStyles: Record<AlertVariant, { bg: string; border: string; icon: string }> = {
  info:    { bg: '#ebf8ff', border: '#90cdf4', icon: 'ℹ️' },
  success: { bg: '#f0fff4', border: '#9ae6b4', icon: '✅' },
  warning: { bg: '#fffbeb', border: '#fbd38d', icon: '⚠️' },
  error:   { bg: '#fff5f5', border: '#feb2b2', icon: '❌' },
}

function AlertDemo() {
  return (
    <div className="alert-demo">
      {(Object.keys(alertStyles) as AlertVariant[]).map(variant => (
        <div 
          key={variant}
          className="alert-item"
          style={{ 
            background: alertStyles[variant].bg,
            borderColor: alertStyles[variant].border
          }}
        >
          <span>{alertStyles[variant].icon}</span>
          <span>这是一条 {variant} 提示消息</span>
        </div>
      ))}
    </div>
  )
}

// ============================================
// 4. 条件类型与映射类型
// ============================================

function ConditionalAndMappedTypes() {
  return (
    <section className="lesson-section">
      <h3>4. 条件类型与映射类型</h3>

      <div className="advanced-type-section">
        <h4>🔀 条件类型（Conditional Types）</h4>
        <p className="type-desc">根据条件选择不同的类型</p>
        <div className="code-block">
          <pre>{`// 基础语法：T extends U ? X : Y
type IsString<T> = T extends string ? true : false;

type A = IsString<string>;  // true
type B = IsString<number>;  // false

// 实际应用：根据 Props 类型决定返回值
type AsyncProps<T> = {
  data: T;
  loading: boolean;
  error: Error | null;
};

// 如果 T 是数组，提供额外的方法
type ListProps<T> = T extends unknown[] 
  ? AsyncProps<T> & { 
      isEmpty: boolean; 
      count: number; 
    }
  : AsyncProps<T>;`}</pre>
        </div>
      </div>

      <div className="advanced-type-section">
        <h4>🗺️ 映射类型（Mapped Types）</h4>
        <p className="type-desc">遍历类型的所有属性并转换</p>
        <div className="code-block">
          <pre>{`// Partial 的实现原理
type MyPartial<T> = {
  [K in keyof T]?: T[K];
};

// Required 的实现原理
type MyRequired<T> = {
  [K in keyof T]-?: T[K];  // -? 移除可选标记
};

// Readonly 的实现原理
type MyReadonly<T> = {
  readonly [K in keyof T]: T[K];
};

// 自定义：将所有属性变为 getter 函数
type Getters<T> = {
  [K in keyof T as \`get\${Capitalize<string & K>}\`]: () => T[K];
};

interface Person {
  name: string;
  age: number;
}

type PersonGetters = Getters<Person>;
// { getName: () => string; getAge: () => number; }`}</pre>
        </div>
      </div>

      <div className="advanced-type-section">
        <h4>🎯 infer 关键字</h4>
        <p className="type-desc">在条件类型中推断类型</p>
        <div className="code-block">
          <pre>{`// 提取函数返回值类型（ReturnType 的实现）
type MyReturnType<T> = T extends (...args: unknown[]) => infer R ? R : never;

// 提取 Promise 的值类型
type Awaited<T> = T extends Promise<infer U> ? Awaited<U> : T;

// 提取数组元素类型
type ArrayElement<T> = T extends (infer E)[] ? E : never;

// 提取组件 Props 类型
type PropsOf<T> = T extends React.ComponentType<infer P> ? P : never;

// 使用示例
function UserCard(props: { name: string; age: number }) { ... }
type UserCardProps = PropsOf<typeof UserCard>;
// { name: string; age: number; }`}</pre>
        </div>
      </div>

      <div className="advanced-type-section">
        <h4>🔧 模板字面量类型</h4>
        <p className="type-desc">使用字符串模板创建类型</p>
        <div className="code-block">
          <pre>{`// 事件处理器命名
type EventName = 'click' | 'focus' | 'blur';
type EventHandler = \`on\${Capitalize<EventName>}\`;
// 'onClick' | 'onFocus' | 'onBlur'

// CSS 属性前缀
type CSSProperty = 'margin' | 'padding';
type CSSDirection = 'Top' | 'Right' | 'Bottom' | 'Left';
type CSSSpacing = \`\${CSSProperty}\${CSSDirection}\`;
// 'marginTop' | 'marginRight' | ... | 'paddingLeft'

// HTTP 方法
type HttpMethod = 'get' | 'post' | 'put' | 'delete';
type ApiEndpoint = \`/api/\${string}\`;
type ApiRoute = \`\${Uppercase<HttpMethod>} \${ApiEndpoint}\`;
// 'GET /api/...' | 'POST /api/...' | ...`}</pre>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 5. 自定义 Utility Types
// ============================================

// 深度 Partial - 递归地将所有属性变为可选
type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T

// 深度 Readonly - 递归地将所有属性变为只读
type DeepReadonly<T> = T extends object
  ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
  : T

// 可空类型 - 允许值为 null
type Nullable<T> = T | null

// 非空类型（移除 null 和 undefined）
type NonNullableProps<T> = {
  [K in keyof T]: NonNullable<T[K]>
}

// 只保留特定类型的属性
type PickByType<T, U> = {
  [K in keyof T as T[K] extends U ? K : never]: T[K]
}

// 排除特定类型的属性
type OmitByType<T, U> = {
  [K in keyof T as T[K] extends U ? never : K]: T[K]
}

// 将属性名转换为事件处理器名
type EventHandlers<T> = {
  [K in keyof T as `on${Capitalize<string & K>}Change`]?: (value: T[K]) => void
}

// 可选属性转必需，必需属性转可选
type Flip<T> = {
  [K in keyof T as undefined extends T[K] ? K : never]-?: T[K]
} & {
  [K in keyof T as undefined extends T[K] ? never : K]?: T[K]
}

function CustomUtilityTypes() {
  return (
    <section className="lesson-section">
      <h3>5. 自定义 Utility Types</h3>

      <div className="custom-utility">
        <h4>🌊 DeepPartial - 深度可选</h4>
        <div className="code-block">
          <pre>{`// 递归地将所有嵌套属性变为可选
type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T;

interface Config {
  database: {
    host: string;
    port: number;
    credentials: {
      username: string;
      password: string;
    };
  };
}

// 可以只传部分嵌套配置
const partialConfig: DeepPartial<Config> = {
  database: {
    credentials: {
      username: 'admin'  // 只设置 username
    }
  }
};`}</pre>
        </div>
      </div>

      <div className="custom-utility">
        <h4>🔍 PickByType - 按类型选取属性</h4>
        <div className="code-block">
          <pre>{`// 只保留特定类型的属性
type PickByType<T, U> = {
  [K in keyof T as T[K] extends U ? K : never]: T[K]
};

interface Mixed {
  id: number;
  name: string;
  age: number;
  email: string;
  isActive: boolean;
}

type StringProps = PickByType<Mixed, string>;
// { name: string; email: string; }

type NumberProps = PickByType<Mixed, number>;
// { id: number; age: number; }`}</pre>
        </div>
      </div>

      <div className="custom-utility">
        <h4>📣 EventHandlers - 自动生成事件处理器类型</h4>
        <div className="code-block">
          <pre>{`// 为每个属性生成 onChange 处理器
type EventHandlers<T> = {
  [K in keyof T as \`on\${Capitalize<string & K>}Change\`]?: 
    (value: T[K]) => void
};

interface FormFields {
  name: string;
  age: number;
  email: string;
}

type FormHandlers = EventHandlers<FormFields>;
// {
//   onNameChange?: (value: string) => void;
//   onAgeChange?: (value: number) => void;
//   onEmailChange?: (value: string) => void;
// }

// 组合使用
type FormProps = FormFields & EventHandlers<FormFields>;`}</pre>
        </div>
        <div className="demo-area">
          <FormWithHandlersDemo />
        </div>
      </div>

      <div className="custom-utility">
        <h4>🛡️ StrictProps - 严格模式 Props</h4>
        <div className="code-block">
          <pre>{`// 确保必需属性不能为 undefined
type StrictProps<T> = {
  [K in keyof T]-?: NonNullable<T[K]>
};

// 区分受控和非受控组件
type ControlledInput<T> = {
  value: T;
  onChange: (value: T) => void;
};

type UncontrolledInput<T> = {
  defaultValue?: T;
  ref?: React.Ref<HTMLInputElement>;
};

// 互斥类型：只能是受控或非受控
type InputMode<T> = 
  | (ControlledInput<T> & { defaultValue?: never })
  | (UncontrolledInput<T> & { value?: never; onChange?: never });`}</pre>
        </div>
      </div>
    </section>
  )
}

// 表单处理器演示组件
interface FormFieldsType {
  name: string
  age: number
}

type FormHandlersType = {
  [K in keyof FormFieldsType as `on${Capitalize<string & K>}Change`]?: 
    (value: FormFieldsType[K]) => void
}

type FormPropsType = FormFieldsType & FormHandlersType

function FormWithHandlersDemo() {
  const [values, setValues] = useState<FormFieldsType>({ name: '', age: 0 })
  const [logs, setLogs] = useState<string[]>([])

  const handlers: FormHandlersType = {
    onNameChange: (value) => {
      setValues(prev => ({ ...prev, name: value }))
      setLogs(prev => [...prev.slice(-4), `onNameChange("${value}")`])
    },
    onAgeChange: (value) => {
      setValues(prev => ({ ...prev, age: value }))
      setLogs(prev => [...prev.slice(-4), `onAgeChange(${value})`])
    },
  }

  const props: FormPropsType = { ...values, ...handlers }

  return (
    <div className="handlers-demo">
      <div className="form-side">
        <h5>表单</h5>
        <input 
          type="text" 
          placeholder="姓名"
          value={props.name}
          onChange={(e) => props.onNameChange?.(e.target.value)}
        />
        <input 
          type="number" 
          placeholder="年龄"
          value={props.age || ''}
          onChange={(e) => props.onAgeChange?.(Number(e.target.value))}
        />
      </div>
      <div className="log-side">
        <h5>事件日志</h5>
        <div className="event-logs">
          {logs.map((log, i) => (
            <code key={i}>{log}</code>
          ))}
        </div>
      </div>
    </div>
  )
}

// ============================================
// 6. 实战：构建灵活的组件 API
// ============================================

// 模态框组件的完整类型设计
interface ModalBaseProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  closeOnOverlayClick?: boolean
  closeOnEscape?: boolean
}

// 带确认按钮的模态框
interface ConfirmModalProps extends ModalBaseProps {
  variant: 'confirm'
  message: string
  onConfirm: () => void
  confirmText?: string
  cancelText?: string
  confirmVariant?: 'primary' | 'danger'
}

// 带表单的模态框
interface FormModalProps<T extends object> extends ModalBaseProps {
  variant: 'form'
  initialValues: T
  onSubmit: (values: T) => void | Promise<void>
  validate?: (values: T) => Partial<Record<keyof T, string>>
  submitText?: string
  children: (props: {
    values: T
    errors: Partial<Record<keyof T, string>>
    setValue: <K extends keyof T>(key: K, value: T[K]) => void
  }) => ReactNode
}

// 信息展示模态框
interface InfoModalProps extends ModalBaseProps {
  variant: 'info'
  content: ReactNode
}

// 联合类型：判别联合 - 展示多态组件模式
type ModalProps<T extends object = Record<string, unknown>> = 
  | ConfirmModalProps 
  | FormModalProps<T> 
  | InfoModalProps

// 列表组件的类型设计
interface ListItemBase {
  id: string | number
}

// 可配置的列表组件 Props
interface ListProps<T extends ListItemBase> {
  items: T[]
  renderItem: (item: T, index: number) => ReactNode
  keyExtractor?: (item: T) => string | number
  
  // 可选功能
  loading?: boolean
  emptyMessage?: string
  
  // 分页
  pagination?: {
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
  }
  
  // 选择
  selection?: {
    selectedIds: Set<T['id']>
    onSelect: (id: T['id']) => void
    onSelectAll: () => void
    onClearSelection: () => void
  }
  
  // 排序
  sorting?: {
    sortKey: keyof T
    sortOrder: 'asc' | 'desc'
    onSort: (key: keyof T) => void
  }
}

// 表单字段的类型设计
type FieldType = 'text' | 'number' | 'email' | 'password' | 'select' | 'checkbox'

interface FieldConfig<T extends FieldType> {
  type: T
  label: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  
  // 条件类型：根据字段类型添加特定属性
  options: T extends 'select' 
    ? { value: string; label: string }[]
    : never
  min: T extends 'number' ? number : never
  max: T extends 'number' ? number : never
  pattern: T extends 'text' | 'email' | 'password' ? string : never
}

// 使用 Partial 简化 - 展示实际应用
type TextFieldConfig = Partial<FieldConfig<'text'>> & { type: 'text'; label: string }
type NumberFieldConfig = Partial<FieldConfig<'number'>> & { type: 'number'; label: string }
type SelectFieldConfig = Partial<FieldConfig<'select'>> & { 
  type: 'select'
  label: string
  options: { value: string; label: string }[]
}

function PracticalExample() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalType, setModalType] = useState<'confirm' | 'form' | 'info'>('confirm')

  return (
    <section className="lesson-section">
      <h3>6. 实战：构建灵活的组件 API</h3>

      <div className="practical-section">
        <h4>🎭 判别联合实现多态组件</h4>
        <p className="section-desc">
          使用 <code>variant</code> 属性区分不同类型的组件，TypeScript 会自动收窄类型
        </p>
        <div className="code-block">
          <pre>{`// 定义不同变体的 Props
interface ConfirmModalProps extends ModalBaseProps {
  variant: 'confirm';
  message: string;
  onConfirm: () => void;
}

interface FormModalProps<T> extends ModalBaseProps {
  variant: 'form';
  initialValues: T;
  onSubmit: (values: T) => void;
}

interface InfoModalProps extends ModalBaseProps {
  variant: 'info';
  content: ReactNode;
}

// 联合类型
type ModalProps<T> = ConfirmModalProps | FormModalProps<T> | InfoModalProps;

// 使用时自动类型收窄
function Modal<T extends object>(props: ModalProps<T>) {
  switch (props.variant) {
    case 'confirm':
      // TypeScript 知道这里有 message 和 onConfirm
      return <ConfirmDialog message={props.message} onConfirm={props.onConfirm} />;
    case 'form':
      // TypeScript 知道这里有 initialValues 和 onSubmit
      return <FormDialog initialValues={props.initialValues} onSubmit={props.onSubmit} />;
    case 'info':
      // TypeScript 知道这里有 content
      return <InfoDialog content={props.content} />;
  }
}`}</pre>
        </div>
        <div className="demo-area">
          <div className="modal-demo-controls">
            <button onClick={() => { setModalType('confirm'); setIsModalOpen(true); }}>
              打开确认对话框
            </button>
            <button onClick={() => { setModalType('form'); setIsModalOpen(true); }}>
              打开表单对话框
            </button>
            <button onClick={() => { setModalType('info'); setIsModalOpen(true); }}>
              打开信息对话框
            </button>
          </div>
          {isModalOpen && (
            <div className="modal-preview">
              <div className="modal-content">
                <h5>
                  {modalType === 'confirm' && '确认操作'}
                  {modalType === 'form' && '表单输入'}
                  {modalType === 'info' && '信息提示'}
                </h5>
                <p>
                  {modalType === 'confirm' && '你确定要执行此操作吗？'}
                  {modalType === 'form' && '请填写表单信息'}
                  {modalType === 'info' && '这是一条重要的信息提示'}
                </p>
                <div className="modal-actions">
                  <button onClick={() => setIsModalOpen(false)}>关闭</button>
                  {modalType === 'confirm' && <button className="confirm">确认</button>}
                  {modalType === 'form' && <button className="submit">提交</button>}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="practical-section">
        <h4>📋 可配置的列表组件</h4>
        <div className="code-block">
          <pre>{`interface ListProps<T extends { id: string | number }> {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  
  // 可选的分页配置
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
  };
  
  // 可选的选择配置
  selection?: {
    selectedIds: Set<T['id']>;
    onSelect: (id: T['id']) => void;
    onSelectAll: () => void;
  };
  
  // 可选的排序配置
  sorting?: {
    sortKey: keyof T;
    sortOrder: 'asc' | 'desc';
    onSort: (key: keyof T) => void;
  };
}

// 使用示例
<List
  items={users}
  renderItem={(user) => <UserRow user={user} />}
  pagination={{ page: 1, pageSize: 10, total: 100, onPageChange: setPage }}
  selection={{ selectedIds, onSelect: handleSelect, onSelectAll: handleSelectAll }}
/>`}</pre>
        </div>
      </div>

      <div className="practical-section">
        <h4>🎯 类型安全的表单配置</h4>
        <div className="code-block">
          <pre>{`// 根据字段类型条件性添加属性
type FieldConfig<T extends FieldType> = {
  type: T;
  label: string;
  required?: boolean;
} & (
  T extends 'select' 
    ? { options: { value: string; label: string }[] }
    : object
) & (
  T extends 'number'
    ? { min?: number; max?: number }
    : object
) & (
  T extends 'text' | 'email' | 'password'
    ? { pattern?: string; minLength?: number; maxLength?: number }
    : object
);

// 表单配置
const formConfig: FieldConfig<'text' | 'number' | 'select'>[] = [
  { type: 'text', label: '姓名', required: true, minLength: 2 },
  { type: 'number', label: '年龄', min: 0, max: 150 },
  { type: 'select', label: '角色', options: [
    { value: 'admin', label: '管理员' },
    { value: 'user', label: '用户' },
  ]},
];`}</pre>
        </div>
      </div>

      <div className="summary-section">
        <h4>💡 Utility Types 最佳实践</h4>
        <div className="best-practices">
          <div className="practice-item">
            <span className="practice-icon">✅</span>
            <div>
              <strong>从基础类型派生</strong>
              <p>定义一个完整的基础类型，使用 Pick/Omit 创建变体</p>
            </div>
          </div>
          <div className="practice-item">
            <span className="practice-icon">✅</span>
            <div>
              <strong>使用判别联合</strong>
              <p>通过 variant/type 属性区分不同组件变体，获得类型收窄</p>
            </div>
          </div>
          <div className="practice-item">
            <span className="practice-icon">✅</span>
            <div>
              <strong>扩展原生属性</strong>
              <p>使用 ComponentProps + Omit 继承原生元素属性</p>
            </div>
          </div>
          <div className="practice-item">
            <span className="practice-icon">✅</span>
            <div>
              <strong>可选配置对象</strong>
              <p>使用 Partial 包装配置对象，提供灵活的 API</p>
            </div>
          </div>
          <div className="practice-item">
            <span className="practice-icon">⚠️</span>
            <div>
              <strong>避免过度抽象</strong>
              <p>类型应该帮助开发，而不是增加理解负担</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 主组件
// ============================================

export function Lesson20_UtilityTypes() {
  return (
    <div className="lesson-container">
      <h2>Lesson 20: 高级类型工具在组件 Props 中的应用</h2>
      
      <div className="lesson-intro">
        <p>
          TypeScript 的 <strong>Utility Types</strong> 是构建灵活、类型安全组件 API 的强大工具。
          本课程将深入讲解如何在 React 组件中有效运用这些类型工具。
        </p>
      </div>

      <BuiltInUtilityTypes />
      <PropsBasicApplication />
      <CombinedUtilityTypes />
      <ConditionalAndMappedTypes />
      <CustomUtilityTypes />
      <PracticalExample />
    </div>
  )
}

// ============================================
// 导出教学用类型定义（用于外部参考）
// ============================================
export type {
  DataTableProps,
  DeepPartial,
  DeepReadonly,
  Nullable,
  NonNullableProps,
  PickByType,
  OmitByType,
  EventHandlers,
  Flip,
  ModalProps,
  ListProps,
  TextFieldConfig,
  NumberFieldConfig,
  SelectFieldConfig,
}
