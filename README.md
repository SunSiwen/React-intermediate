# React 19 新特性学习教程 🚀

一个交互式的 React 19 中级教程应用，涵盖 Actions、并发渲染、React Compiler、TypeScript 高级应用等核心内容。

![React](https://img.shields.io/badge/React-19.2.0-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-7.3-646CFF?logo=vite)

## ✨ 特性

- 📚 **20 节课程** - 从 Actions 到 TypeScript 高级应用
- 🎯 **交互式演示** - 每节课都有可运行的代码示例
- 🔧 **React Compiler** - 体验自动记忆化优化
- 💎 **TypeScript 优先** - 完整的类型安全实践
- 🎨 **精美 UI** - 清晰的视觉设计和导航

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 📖 课程目录

### 第一章：Actions（表单交互的革命）

| 课程 | 标题           | 核心内容                              |
| ---- | -------------- | ------------------------------------- |
| 01   | Form Action    | `<form action={fn}>` 直接绑定异步函数 |
| 02   | useActionState | 管理 Action 状态、错误处理、乐观更新  |
| 03   | useFormStatus  | 子组件获取父表单提交状态              |

### 第二章：并发与 use() Hook

| 课程 | 标题       | 核心内容                            |
| ---- | ---------- | ----------------------------------- |
| 04   | use() Hook | 在组件中直接使用 Promise 和 Context |
| 05   | 并发渲染   | Suspense 边界、渲染优先级、流式渲染 |

### 第三章：DX 增强与优化

| 课程 | 标题          | 核心内容                                |
| ---- | ------------- | --------------------------------------- |
| 06   | useOptimistic | 乐观更新模式、即时 UI 反馈              |
| 07   | ref 作为 Prop | 无需 forwardRef 的 ref 传递             |
| 08   | Asset Loading | 资源预加载、`<link>` 和 `<script>` 提升 |

### 第四章：React Compiler

| 课程 | 标题           | 核心内容                             |
| ---- | -------------- | ------------------------------------ |
| 09   | 手动优化痛点   | useMemo/useCallback 的问题与心智负担 |
| 10   | 设计哲学与目标 | Compiler 的核心理念与工作原理        |
| 11   | 记忆化实现原理 | 自动生成的缓存结构与依赖追踪         |
| 12   | 迁移策略与影响 | 渐进式迁移、兼容性与注意事项         |

### 第五章：高级 Hooks 与状态管理

| 课程 | 标题                   | 核心内容                           |
| ---- | ---------------------- | ---------------------------------- |
| 13   | useReducer vs useState | 复杂状态逻辑、状态机模式           |
| 14   | Context 与性能陷阱     | Context 优化、状态切分、选择性订阅 |
| 15   | 手动性能优化           | memo/useMemo/useCallback 最佳实践  |
| 16   | 自定义 Hook            | 逻辑复用、组合模式、Hook 设计原则  |

### 第六章：TypeScript 高级应用

| 课程 | 标题             | 核心内容                                              |
| ---- | ---------------- | ----------------------------------------------------- |
| 17   | 泛型组件与 Hooks | `GenericList<T>`、`useLocalStorage<T>`、`useMap<K,V>` |
| 18   | 事件类型         | SyntheticEvent 体系、事件处理器精确类型               |
| 19   | Zod 运行时校验   | Schema 定义、表单/API 校验、`z.infer` 类型推断        |
| 20   | Utility Types    | `Partial`、`Pick`、`Omit`、条件类型、映射类型         |

## 🛠️ 技术栈

- **React 19.2.0** - 最新的 React 版本
- **TypeScript 5.9** - 严格模式 + 高级类型
- **Vite 7.3** - 极速开发体验
- **React Compiler** - 自动性能优化
- **Zod** - 运行时类型校验

## 📁 项目结构

```
src/
├── App.tsx          # 主应用，章节/课程导航
├── App.css          # 全局样式
├── lessons/         # 课程目录
│   ├── 01-form-action/
│   ├── 02-useActionState/
│   ├── 03-useFormStatus/
│   ├── ...
│   └── 20-utility-types/
└── main.tsx         # 入口文件
```

## 🎯 学习建议

1. **按顺序学习** - 课程难度递进，建议从第一章开始
2. **动手实践** - 修改示例代码，观察效果变化
3. **阅读注释** - 代码中包含详细的中文注释
4. **对比理解** - 特别关注 "问题" vs "解决方案" 的对比

## 📝 许可证

MIT License

---

**Happy Learning! 🎉**
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
globalIgnores(['dist']),
{
files: ['**/*.{ts,tsx}'],
extends: [
// Other configs...
// Enable lint rules for React
reactX.configs['recommended-typescript'],
// Enable lint rules for React DOM
reactDom.configs.recommended,
],
languageOptions: {
parserOptions: {
project: ['./tsconfig.node.json', './tsconfig.app.json'],
tsconfigRootDir: import.meta.dirname,
},
// other options...
},
},
])

```

```
