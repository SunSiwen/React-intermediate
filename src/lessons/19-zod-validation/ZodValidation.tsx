/**
 * Lesson 19: 结合 Zod 进行运行时类型校验
 * 
 * 本课程讲解：
 * 1. 为什么需要运行时类型校验
 * 2. Zod 基础 - Schema 定义与验证
 * 3. 复杂类型与组合
 * 4. 从 Zod Schema 推断 TypeScript 类型
 * 5. 在 React 表单中使用 Zod
 * 6. API 响应校验
 * 7. 实战：构建类型安全的数据层
 */

import { useState, useCallback } from 'react'
import { z } from 'zod'

// ============================================
// 1. 为什么需要运行时类型校验
// ============================================

function WhyRuntimeValidation() {
  return (
    <section className="lesson-section">
      <h3>1. 为什么需要运行时类型校验？</h3>
      
      <div className="concept-intro">
        <p>
          TypeScript 的类型检查只在<strong>编译时</strong>生效。
          对于来自外部的数据（API、用户输入、localStorage），
          我们需要<strong>运行时</strong>验证来确保数据符合预期。
        </p>
      </div>

      <div className="problem-showcase">
        <h4>⚠️ 问题场景</h4>
        <div className="code-block">
          <pre>{`// TypeScript 类型定义
interface User {
  id: number;
  name: string;
  email: string;
}

// 从 API 获取数据
const response = await fetch('/api/user');
const user: User = await response.json();

// 问题：TypeScript 信任这个类型断言
// 但 API 可能返回：
// - { id: "123", name: null, email: undefined }
// - { userId: 1, username: "test" }
// - 完全不同的结构

// 运行时可能崩溃！
console.log(user.name.toUpperCase()); // 💥 如果 name 是 null`}</pre>
        </div>
      </div>

      <div className="solution-showcase">
        <h4>✅ Zod 解决方案</h4>
        <div className="code-block">
          <pre>{`import { z } from 'zod';

// 定义 Schema（运行时验证规则）
const UserSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
});

// 从 Schema 推断类型（编译时类型）
type User = z.infer<typeof UserSchema>;

// 安全地解析数据
const response = await fetch('/api/user');
const data = await response.json();

const result = UserSchema.safeParse(data);
if (result.success) {
  // result.data 是类型安全的 User
  console.log(result.data.name.toUpperCase()); // ✅ 安全
} else {
  // result.error 包含详细错误信息
  console.error(result.error.issues);
}`}</pre>
        </div>
      </div>

      <div className="zod-benefits">
        <h4>💡 Zod 的核心优势</h4>
        <div className="benefits-grid">
          <div className="benefit-item">
            <span className="benefit-icon">🔄</span>
            <strong>类型推断</strong>
            <p>从 Schema 自动生成 TypeScript 类型</p>
          </div>
          <div className="benefit-item">
            <span className="benefit-icon">🛡️</span>
            <strong>运行时安全</strong>
            <p>验证外部数据的结构和类型</p>
          </div>
          <div className="benefit-item">
            <span className="benefit-icon">📝</span>
            <strong>详细错误</strong>
            <p>提供清晰的验证错误信息</p>
          </div>
          <div className="benefit-item">
            <span className="benefit-icon">🔧</span>
            <strong>数据转换</strong>
            <p>在验证同时进行数据转换</p>
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 2. Zod 基础 - Schema 定义与验证
// ============================================

function ZodBasics() {
  const [testInput, setTestInput] = useState('{"name": "张三", "age": 25}')
  const [validationResult, setValidationResult] = useState<{
    success: boolean
    data?: unknown
    error?: string
  } | null>(null)

  // 基础 Schema
  const PersonSchema = z.object({
    name: z.string().min(2, '姓名至少2个字符'),
    age: z.number().min(0, '年龄不能为负').max(150, '年龄不合理'),
  })

  const validateInput = () => {
    try {
      const parsed = JSON.parse(testInput)
      const result = PersonSchema.safeParse(parsed)
      if (result.success) {
        setValidationResult({ success: true, data: result.data })
      } else {
        setValidationResult({ 
          success: false, 
          error: result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('\n')
        })
      }
    } catch {
      setValidationResult({ success: false, error: '无效的 JSON 格式' })
    }
  }

  return (
    <section className="lesson-section">
      <h3>2. Zod 基础 - Schema 定义与验证</h3>

      <div className="basics-section">
        <h4>📝 基本类型 Schema</h4>
        <div className="code-block">
          <pre>{`import { z } from 'zod';

// 原始类型
const stringSchema = z.string();
const numberSchema = z.number();
const booleanSchema = z.boolean();
const dateSchema = z.date();
const bigintSchema = z.bigint();
const symbolSchema = z.symbol();

// 带约束的字符串
z.string().min(1)           // 最小长度
z.string().max(100)         // 最大长度
z.string().length(5)        // 精确长度
z.string().email()          // 邮箱格式
z.string().url()            // URL 格式
z.string().uuid()           // UUID 格式
z.string().regex(/^[a-z]+$/) // 正则匹配
z.string().startsWith('https://')
z.string().endsWith('.com')

// 带约束的数字
z.number().min(0)           // 最小值
z.number().max(100)         // 最大值
z.number().int()            // 整数
z.number().positive()       // 正数
z.number().negative()       // 负数
z.number().multipleOf(5)    // 5的倍数`}</pre>
        </div>
      </div>

      <div className="basics-section">
        <h4>📦 对象 Schema</h4>
        <div className="code-block">
          <pre>{`// 基本对象
const UserSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
});

// 可选字段
const ProfileSchema = z.object({
  nickname: z.string().optional(),  // string | undefined
  bio: z.string().nullable(),       // string | null
  avatar: z.string().nullish(),     // string | null | undefined
});

// 默认值
const SettingsSchema = z.object({
  theme: z.enum(['light', 'dark']).default('light'),
  fontSize: z.number().default(14),
});

// 扩展与合并
const BaseSchema = z.object({ id: z.number() });
const ExtendedSchema = BaseSchema.extend({
  name: z.string(),
  createdAt: z.date(),
});

// 选取与省略
const PartialUser = UserSchema.pick({ name: true, email: true });
const WithoutEmail = UserSchema.omit({ email: true });

// 部分可选
const PartialSchema = UserSchema.partial();  // 所有字段可选
const DeepPartial = UserSchema.deepPartial(); // 深度可选`}</pre>
        </div>
      </div>

      <div className="basics-section">
        <h4>📋 数组与元组</h4>
        <div className="code-block">
          <pre>{`// 数组
const StringArraySchema = z.array(z.string());
const NumberArray = z.number().array();  // 等价写法

// 带约束的数组
z.array(z.string()).min(1)      // 至少1个元素
z.array(z.string()).max(10)     // 最多10个元素
z.array(z.string()).length(3)   // 精确3个元素
z.array(z.string()).nonempty()  // 非空数组

// 元组（固定长度和类型）
const PointSchema = z.tuple([z.number(), z.number()]);
// 类型：[number, number]

const MixedTuple = z.tuple([
  z.string(),   // 第一个元素
  z.number(),   // 第二个元素
  z.boolean(),  // 第三个元素
]);
// 类型：[string, number, boolean]`}</pre>
        </div>
      </div>

      {/* 交互式验证演示 */}
      <div className="interactive-demo">
        <h4>🎮 交互式验证</h4>
        <p className="demo-desc">
          Schema: <code>{`z.object({ name: z.string().min(2), age: z.number().min(0).max(150) })`}</code>
        </p>
        <div className="demo-area">
          <textarea
            value={testInput}
            onChange={e => setTestInput(e.target.value)}
            rows={4}
            placeholder='输入 JSON 数据...'
          />
          <button onClick={validateInput} className="validate-btn">
            验证
          </button>
          {validationResult && (
            <div className={`result-box ${validationResult.success ? 'success' : 'error'}`}>
              {validationResult.success ? (
                <>
                  <strong>✅ 验证通过</strong>
                  <pre>{JSON.stringify(validationResult.data, null, 2)}</pre>
                </>
              ) : (
                <>
                  <strong>❌ 验证失败</strong>
                  <pre>{validationResult.error}</pre>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

// ============================================
// 3. 复杂类型与组合
// ============================================

function ComplexTypes() {
  return (
    <section className="lesson-section">
      <h3>3. 复杂类型与组合</h3>

      <div className="complex-section">
        <h4>🔀 联合类型与交叉类型</h4>
        <div className="code-block">
          <pre>{`// 联合类型 (Union)
const StatusSchema = z.union([
  z.literal('pending'),
  z.literal('approved'),
  z.literal('rejected'),
]);
// 类型：'pending' | 'approved' | 'rejected'

// 简写：枚举
const StatusEnum = z.enum(['pending', 'approved', 'rejected']);

// 判别联合 (Discriminated Union)
const ResponseSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('success'), data: z.string() }),
  z.object({ type: z.literal('error'), message: z.string() }),
]);
// 类型：
// | { type: 'success'; data: string }
// | { type: 'error'; message: string }

// 交叉类型 (Intersection)
const PersonSchema = z.object({ name: z.string() });
const EmployeeSchema = z.object({ employeeId: z.number() });

const WorkerSchema = z.intersection(PersonSchema, EmployeeSchema);
// 等价于
const WorkerSchema2 = PersonSchema.and(EmployeeSchema);
// 类型：{ name: string; employeeId: number }`}</pre>
        </div>
      </div>

      <div className="complex-section">
        <h4>🔄 递归类型</h4>
        <div className="code-block">
          <pre>{`// 递归 Schema - 用于树形结构
interface Category {
  name: string;
  subcategories: Category[];
}

const CategorySchema: z.ZodType<Category> = z.lazy(() =>
  z.object({
    name: z.string(),
    subcategories: z.array(CategorySchema),
  })
);

// 示例数据
const categoryData = {
  name: '电子产品',
  subcategories: [
    {
      name: '手机',
      subcategories: [
        { name: 'iPhone', subcategories: [] },
        { name: 'Android', subcategories: [] },
      ],
    },
    { name: '电脑', subcategories: [] },
  ],
};

CategorySchema.parse(categoryData); // ✅ 验证通过`}</pre>
        </div>
      </div>

      <div className="complex-section">
        <h4>🎨 数据转换</h4>
        <div className="code-block">
          <pre>{`// transform - 验证后转换
const TrimmedString = z.string().transform(s => s.trim());
TrimmedString.parse('  hello  '); // 'hello'

// 类型转换
const StringToNumber = z.string().transform(s => parseInt(s, 10));
StringToNumber.parse('42'); // 42 (number)

// coerce - 强制类型转换
z.coerce.number().parse('42');      // 42
z.coerce.boolean().parse('true');   // true
z.coerce.date().parse('2024-01-01'); // Date 对象

// preprocess - 预处理
const NumberFromString = z.preprocess(
  (val) => typeof val === 'string' ? parseInt(val, 10) : val,
  z.number()
);

// 复杂转换示例
const UserInputSchema = z.object({
  name: z.string().transform(s => s.trim()),
  email: z.string().email().toLowerCase(),
  age: z.coerce.number().min(0),
  tags: z.string()
    .transform(s => s.split(',').map(t => t.trim()))
    .pipe(z.array(z.string().min(1))),
});

// 输入
const input = {
  name: '  张三  ',
  email: 'Test@Example.COM',
  age: '25',
  tags: 'react, typescript, zod',
};

// 输出
UserInputSchema.parse(input);
// {
//   name: '张三',
//   email: 'test@example.com',
//   age: 25,
//   tags: ['react', 'typescript', 'zod']
// }`}</pre>
        </div>
      </div>

      <div className="complex-section">
        <h4>🔍 自定义验证</h4>
        <div className="code-block">
          <pre>{`// refine - 自定义验证规则
const PasswordSchema = z.string()
  .min(8, '密码至少8位')
  .refine(
    (val) => /[A-Z]/.test(val),
    { message: '密码必须包含大写字母' }
  )
  .refine(
    (val) => /[0-9]/.test(val),
    { message: '密码必须包含数字' }
  );

// superRefine - 更复杂的验证逻辑
const FormSchema = z.object({
  password: z.string().min(8),
  confirmPassword: z.string(),
}).superRefine((data, ctx) => {
  if (data.password !== data.confirmPassword) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: '两次密码不一致',
      path: ['confirmPassword'],
    });
  }
});

// 异步验证
const UniqueEmailSchema = z.string().email().refine(
  async (email) => {
    const exists = await checkEmailExists(email);
    return !exists;
  },
  { message: '该邮箱已被注册' }
);

// 使用 parseAsync
await UniqueEmailSchema.parseAsync('test@example.com');`}</pre>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 4. 从 Zod Schema 推断 TypeScript 类型
// ============================================

function TypeInference() {
  return (
    <section className="lesson-section">
      <h3>4. 从 Schema 推断 TypeScript 类型</h3>

      <div className="inference-intro">
        <p>
          Zod 的核心优势之一是可以从 Schema 自动推断 TypeScript 类型，
          实现<strong>单一数据源</strong>——Schema 同时定义验证规则和类型。
        </p>
      </div>

      <div className="inference-section">
        <h4>📐 z.infer - 基本类型推断</h4>
        <div className="code-block">
          <pre>{`import { z } from 'zod';

// 定义 Schema
const UserSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(['admin', 'user', 'guest']),
  createdAt: z.date(),
  profile: z.object({
    avatar: z.string().url().optional(),
    bio: z.string().max(500).nullable(),
  }),
  tags: z.array(z.string()),
});

// 推断类型
type User = z.infer<typeof UserSchema>;

// 等价于手写：
// type User = {
//   id: number;
//   name: string;
//   email: string;
//   role: 'admin' | 'user' | 'guest';
//   createdAt: Date;
//   profile: {
//     avatar?: string | undefined;
//     bio: string | null;
//   };
//   tags: string[];
// };`}</pre>
        </div>
      </div>

      <div className="inference-section">
        <h4>🔄 输入类型 vs 输出类型</h4>
        <div className="code-block">
          <pre>{`// 当使用 transform 时，输入和输出类型可能不同
const FormSchema = z.object({
  age: z.string().transform(s => parseInt(s, 10)),
  date: z.string().transform(s => new Date(s)),
});

// 输入类型（验证前）
type FormInput = z.input<typeof FormSchema>;
// { age: string; date: string }

// 输出类型（验证后）
type FormOutput = z.output<typeof FormSchema>;
// { age: number; date: Date }

// z.infer 默认是 output 类型
type FormData = z.infer<typeof FormSchema>;
// { age: number; date: Date }`}</pre>
        </div>
      </div>

      <div className="inference-section">
        <h4>🏗️ 实际应用模式</h4>
        <div className="code-block">
          <pre>{`// 1. API 响应类型
const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    users: z.array(UserSchema),
    total: z.number(),
  }),
});

type ApiResponse = z.infer<typeof ApiResponseSchema>;

// 2. 表单数据类型
const CreateUserSchema = UserSchema.omit({ 
  id: true, 
  createdAt: true 
});

type CreateUserInput = z.infer<typeof CreateUserSchema>;

// 3. 更新操作类型（所有字段可选）
const UpdateUserSchema = UserSchema.partial().omit({ 
  id: true 
});

type UpdateUserInput = z.infer<typeof UpdateUserSchema>;

// 4. 组合使用
const PaginatedSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    page: z.number(),
    pageSize: z.number(),
    total: z.number(),
  });

const PaginatedUsersSchema = PaginatedSchema(UserSchema);
type PaginatedUsers = z.infer<typeof PaginatedUsersSchema>;`}</pre>
        </div>
      </div>

      <div className="best-practice-box">
        <h4>💡 最佳实践</h4>
        <ul>
          <li><strong>Schema 作为唯一数据源：</strong>不要同时维护 Schema 和手写类型</li>
          <li><strong>导出 Schema 和类型：</strong>两者都可能在其他地方使用</li>
          <li><strong>使用有意义的命名：</strong>Schema 用 Schema 后缀，类型用描述性名称</li>
          <li><strong>按功能组织：</strong>相关的 Schema 放在一起（如 user.schema.ts）</li>
        </ul>
      </div>
    </section>
  )
}

// ============================================
// 5. 在 React 表单中使用 Zod
// ============================================

// 注册表单 Schema
const RegisterFormSchema = z.object({
  username: z.string()
    .min(3, '用户名至少3个字符')
    .max(20, '用户名最多20个字符')
    .regex(/^[a-zA-Z0-9_]+$/, '只能包含字母、数字和下划线'),
  email: z.string()
    .email('请输入有效的邮箱地址'),
  password: z.string()
    .min(8, '密码至少8个字符')
    .regex(/[A-Z]/, '密码必须包含大写字母')
    .regex(/[0-9]/, '密码必须包含数字'),
  confirmPassword: z.string(),
  age: z.coerce.number()
    .min(18, '必须年满18岁')
    .max(120, '年龄不合理'),
  terms: z.literal(true, {
    message: '必须同意服务条款',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: '两次密码不一致',
  path: ['confirmPassword'],
})

type RegisterFormData = z.infer<typeof RegisterFormSchema>

// 表单字段错误类型
type FieldErrors = Partial<Record<keyof RegisterFormData, string>>

function ZodWithForms() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    terms: false,
  })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitted, setSubmitted] = useState<RegisterFormData | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    // 清除该字段的错误
    if (errors[name as keyof RegisterFormData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // 转换数据格式
    const dataToValidate = {
      ...formData,
      age: formData.age,  // coerce 会自动转换
    }

    const result = RegisterFormSchema.safeParse(dataToValidate)
    
    if (result.success) {
      setErrors({})
      setSubmitted(result.data)
    } else {
      // 将 Zod 错误转换为字段错误映射
      const fieldErrors: FieldErrors = {}
      result.error.issues.forEach(issue => {
        const field = issue.path[0] as keyof RegisterFormData
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message
        }
      })
      setErrors(fieldErrors)
    }
  }

  return (
    <section className="lesson-section">
      <h3>5. 在 React 表单中使用 Zod</h3>

      <div className="form-zod-intro">
        <p>
          Zod 非常适合用于表单验证，可以定义复杂的验证规则，
          并提供详细的错误信息。
        </p>
      </div>

      <div className="form-schema-code">
        <h4>📝 表单 Schema 定义</h4>
        <div className="code-block small">
          <pre>{`const RegisterFormSchema = z.object({
  username: z.string()
    .min(3, '用户名至少3个字符')
    .max(20, '用户名最多20个字符')
    .regex(/^[a-zA-Z0-9_]+$/, '只能包含字母、数字和下划线'),
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string()
    .min(8, '密码至少8个字符')
    .regex(/[A-Z]/, '密码必须包含大写字母')
    .regex(/[0-9]/, '密码必须包含数字'),
  confirmPassword: z.string(),
  age: z.coerce.number().min(18, '必须年满18岁'),
  terms: z.literal(true, {
    errorMap: () => ({ message: '必须同意服务条款' }),
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: '两次密码不一致',
  path: ['confirmPassword'],
});`}</pre>
        </div>
      </div>

      <div className="form-demo-area">
        <h4>🎮 注册表单演示</h4>
        <div className="form-container">
          <form onSubmit={handleSubmit} className="zod-form">
            <div className={`form-group ${errors.username ? 'has-error' : ''}`}>
              <label>用户名</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="3-20个字符，字母数字下划线"
              />
              {errors.username && <span className="error">{errors.username}</span>}
            </div>

            <div className={`form-group ${errors.email ? 'has-error' : ''}`}>
              <label>邮箱</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com"
              />
              {errors.email && <span className="error">{errors.email}</span>}
            </div>

            <div className={`form-group ${errors.password ? 'has-error' : ''}`}>
              <label>密码</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="至少8位，包含大写和数字"
              />
              {errors.password && <span className="error">{errors.password}</span>}
            </div>

            <div className={`form-group ${errors.confirmPassword ? 'has-error' : ''}`}>
              <label>确认密码</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="再次输入密码"
              />
              {errors.confirmPassword && <span className="error">{errors.confirmPassword}</span>}
            </div>

            <div className={`form-group ${errors.age ? 'has-error' : ''}`}>
              <label>年龄</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="18"
              />
              {errors.age && <span className="error">{errors.age}</span>}
            </div>

            <div className={`form-group checkbox ${errors.terms ? 'has-error' : ''}`}>
              <label>
                <input
                  type="checkbox"
                  name="terms"
                  checked={formData.terms}
                  onChange={handleChange}
                />
                我同意服务条款
              </label>
              {errors.terms && <span className="error">{errors.terms}</span>}
            </div>

            <button type="submit" className="submit-btn">注册</button>
          </form>

          {submitted && (
            <div className="success-result">
              <h5>✅ 验证通过！</h5>
              <pre>{JSON.stringify(submitted, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

// ============================================
// 6. API 响应校验
// ============================================

// 模拟 API Schema
const ApiUserSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(['admin', 'user']),
})

const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.array(ApiUserSchema),
  meta: z.object({
    total: z.number(),
    page: z.number(),
  }),
})

type ApiUser = z.infer<typeof ApiUserSchema>

// 类型定义示例 - 用于说明如何从 Schema 推导类型
// 实际使用时: const response: z.infer<typeof ApiResponseSchema> = ...
// type ApiResponse = z.infer<typeof ApiResponseSchema>

// 自定义 Hook：带类型校验的 fetch
function useValidatedFetch<T>(schema: z.ZodType<T>) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchData = useCallback(async (mockData: unknown) => {
    setLoading(true)
    setError(null)
    
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const result = schema.safeParse(mockData)
    
    if (result.success) {
      setData(result.data)
    } else {
      setError(result.error.issues.map(i => 
        `${i.path.join('.')}: ${i.message}`
      ).join('; '))
    }
    
    setLoading(false)
  }, [schema])

  return { data, error, loading, fetchData }
}

function ApiValidation() {
  const { data, error, loading, fetchData } = useValidatedFetch(ApiResponseSchema)

  // 有效的模拟数据
  const validMockData = {
    success: true,
    data: [
      { id: 1, name: '张三', email: 'zhang@example.com', role: 'admin' },
      { id: 2, name: '李四', email: 'li@example.com', role: 'user' },
    ],
    meta: { total: 2, page: 1 },
  }

  // 无效的模拟数据
  const invalidMockData = {
    success: true,
    data: [
      { id: '1', name: null, email: 'invalid-email', role: 'superadmin' },
    ],
    meta: { total: 'two' },
  }

  return (
    <section className="lesson-section">
      <h3>6. API 响应校验</h3>

      <div className="api-intro">
        <p>
          在调用 API 时使用 Zod 验证响应数据，可以在运行时捕获数据结构问题，
          提供更好的错误处理和类型安全。
        </p>
      </div>

      <div className="api-pattern">
        <h4>🔧 类型安全的 Fetch 封装</h4>
        <div className="code-block">
          <pre>{`// 通用的类型安全 fetch 函数
async function safeFetch<T>(
  url: string,
  schema: z.ZodType<T>
): Promise<{ data: T } | { error: string }> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return { error: \`HTTP \${response.status}\` };
    }
    
    const json = await response.json();
    const result = schema.safeParse(json);
    
    if (result.success) {
      return { data: result.data };
    } else {
      console.error('API 响应验证失败:', result.error);
      return { 
        error: '服务器返回了意外的数据格式' 
      };
    }
  } catch (e) {
    return { error: '网络请求失败' };
  }
}

// 使用
const result = await safeFetch('/api/users', ApiResponseSchema);
if ('data' in result) {
  // result.data 是类型安全的 ApiResponse
  console.log(result.data.data[0].name);
} else {
  console.error(result.error);
}`}</pre>
        </div>
      </div>

      <div className="api-demo">
        <h4>🎮 API 验证演示</h4>
        <div className="demo-buttons">
          <button 
            onClick={() => fetchData(validMockData)}
            disabled={loading}
            className="demo-btn valid"
          >
            获取有效数据
          </button>
          <button 
            onClick={() => fetchData(invalidMockData)}
            disabled={loading}
            className="demo-btn invalid"
          >
            获取无效数据
          </button>
        </div>

        <div className="api-result">
          {loading && <div className="loading">加载中...</div>}
          {error && (
            <div className="api-error">
              <strong>❌ 验证错误</strong>
              <p>{error}</p>
            </div>
          )}
          {data && (
            <div className="api-success">
              <strong>✅ 数据验证通过</strong>
              <div className="users-list">
                {data.data.map((user: ApiUser) => (
                  <div key={user.id} className="user-card">
                    <span className="user-name">{user.name}</span>
                    <span className="user-email">{user.email}</span>
                    <span className={`user-role ${user.role}`}>{user.role}</span>
                  </div>
                ))}
              </div>
              <div className="meta-info">
                共 {data.meta.total} 条，第 {data.meta.page} 页
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="error-handling-tips">
        <h4>💡 错误处理建议</h4>
        <ul>
          <li><strong>开发环境：</strong>打印详细的验证错误到控制台，方便调试</li>
          <li><strong>生产环境：</strong>向用户显示友好错误信息，将详细错误发送到监控系统</li>
          <li><strong>错误恢复：</strong>考虑使用默认值或部分数据，而不是完全失败</li>
          <li><strong>版本兼容：</strong>Schema 设计要考虑 API 版本演进，使用 optional 和 default</li>
        </ul>
      </div>
    </section>
  )
}

// ============================================
// 7. 实战：构建类型安全的数据层
// ============================================

function PracticalExample() {
  return (
    <section className="lesson-section">
      <h3>7. 实战：构建类型安全的数据层</h3>

      <div className="practical-intro">
        <p>
          综合运用 Zod 构建一个完整的类型安全数据层架构，
          从 Schema 定义到 API 调用再到组件使用。
        </p>
      </div>

      <div className="architecture-overview">
        <h4>🏗️ 架构概览</h4>
        <div className="arch-diagram">
          <div className="arch-layer">
            <div className="layer-title">Schema 层</div>
            <div className="layer-content">
              <code>schemas/user.schema.ts</code>
              <p>定义数据结构和验证规则</p>
            </div>
          </div>
          <div className="arch-arrow">↓</div>
          <div className="arch-layer">
            <div className="layer-title">API 层</div>
            <div className="layer-content">
              <code>api/user.api.ts</code>
              <p>封装 API 调用，验证响应</p>
            </div>
          </div>
          <div className="arch-arrow">↓</div>
          <div className="arch-layer">
            <div className="layer-title">Hook 层</div>
            <div className="layer-content">
              <code>hooks/useUser.ts</code>
              <p>提供状态管理和数据获取</p>
            </div>
          </div>
          <div className="arch-arrow">↓</div>
          <div className="arch-layer">
            <div className="layer-title">组件层</div>
            <div className="layer-content">
              <code>components/UserList.tsx</code>
              <p>使用类型安全的数据</p>
            </div>
          </div>
        </div>
      </div>

      <div className="code-walkthrough">
        <h4>📝 完整代码示例</h4>
        
        <div className="code-file">
          <h5>schemas/user.schema.ts</h5>
          <div className="code-block">
            <pre>{`import { z } from 'zod';

// 基础 User Schema
export const UserSchema = z.object({
  id: z.number(),
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(['admin', 'user', 'guest']),
  avatar: z.string().url().optional(),
  createdAt: z.string().transform(s => new Date(s)),
});

// 创建用户的输入 Schema
export const CreateUserSchema = UserSchema.omit({ 
  id: true, 
  createdAt: true 
});

// 更新用户的输入 Schema
export const UpdateUserSchema = CreateUserSchema.partial();

// API 响应 Schema
export const UserListResponseSchema = z.object({
  users: z.array(UserSchema),
  pagination: z.object({
    page: z.number(),
    pageSize: z.number(),
    total: z.number(),
  }),
});

// 导出类型
export type User = z.infer<typeof UserSchema>;
export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
export type UserListResponse = z.infer<typeof UserListResponseSchema>;`}</pre>
          </div>
        </div>

        <div className="code-file">
          <h5>api/user.api.ts</h5>
          <div className="code-block">
            <pre>{`import { z } from 'zod';
import { 
  UserSchema, 
  UserListResponseSchema,
  CreateUserSchema,
  type CreateUserInput,
} from '../schemas/user.schema';

// 通用请求函数
async function request<T>(
  url: string,
  schema: z.ZodType<T>,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(url, options);
  
  if (!response.ok) {
    throw new Error(\`HTTP \${response.status}\`);
  }
  
  const json = await response.json();
  return schema.parse(json); // 验证并返回
}

// API 函数
export const userApi = {
  getUsers: (page = 1) => 
    request(\`/api/users?page=\${page}\`, UserListResponseSchema),
  
  getUser: (id: number) => 
    request(\`/api/users/\${id}\`, UserSchema),
  
  createUser: (data: CreateUserInput) => {
    // 验证输入
    const validated = CreateUserSchema.parse(data);
    return request('/api/users', UserSchema, {
      method: 'POST',
      body: JSON.stringify(validated),
    });
  },
};`}</pre>
          </div>
        </div>

        <div className="code-file">
          <h5>hooks/useUsers.ts</h5>
          <div className="code-block">
            <pre>{`import { useState, useEffect, useCallback } from 'react';
import { userApi } from '../api/user.api';
import type { User, UserListResponse } from '../schemas/user.schema';

export function useUsers() {
  const [data, setData] = useState<UserListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchUsers = useCallback(async (page = 1) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await userApi.getUsers(page);
      setData(response);
    } catch (e) {
      setError(e instanceof Error ? e : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return { 
    users: data?.users ?? [],
    pagination: data?.pagination,
    loading, 
    error,
    refetch: fetchUsers,
  };
}`}</pre>
          </div>
        </div>
      </div>

      <div className="summary-benefits">
        <h4>✨ 这种架构的好处</h4>
        <div className="benefits-summary">
          <div className="benefit">
            <strong>🔒 端到端类型安全</strong>
            <p>从 API 响应到组件渲染，全程类型安全</p>
          </div>
          <div className="benefit">
            <strong>🛡️ 运行时保护</strong>
            <p>自动验证 API 响应，防止意外数据结构</p>
          </div>
          <div className="benefit">
            <strong>📝 单一数据源</strong>
            <p>Schema 同时定义类型和验证规则，避免重复</p>
          </div>
          <div className="benefit">
            <strong>🔧 易于维护</strong>
            <p>修改 Schema 自动更新类型和验证逻辑</p>
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================
// 主组件
// ============================================

export function Lesson19_ZodValidation() {
  const [activeSection, setActiveSection] = useState(0)

  const sections = [
    { id: 'why', title: '为什么需要', component: WhyRuntimeValidation },
    { id: 'basics', title: 'Zod 基础', component: ZodBasics },
    { id: 'complex', title: '复杂类型', component: ComplexTypes },
    { id: 'infer', title: '类型推断', component: TypeInference },
    { id: 'forms', title: '表单验证', component: ZodWithForms },
    { id: 'api', title: 'API 校验', component: ApiValidation },
    { id: 'practical', title: '实战架构', component: PracticalExample },
  ]

  const ActiveComponent = sections[activeSection].component

  return (
    <div className="lesson-container">
      <h2>Lesson 19: 结合 Zod 进行运行时类型校验</h2>
      
      <div className="lesson-intro">
        <p>
          Zod 是一个 TypeScript-first 的运行时类型校验库，
          它让你可以定义 Schema，自动推断类型，并在运行时验证数据。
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

export default Lesson19_ZodValidation
