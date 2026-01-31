import { useState } from 'react'
import './App.css'
import { Lesson01_FormAction } from './lessons/01-form-action/FormAction'
import { Lesson02_UseActionState } from './lessons/02-useActionState/useActionState'
import { Lesson03_UseFormStatus } from './lessons/03-useFormStatus/useFormStatus'
import { Lesson04_UseHook } from './lessons/04-use-hook/UseHook'
import { Lesson05_Concurrent } from './lessons/05-concurrent/Concurrent'
import { Lesson06_UseOptimistic } from './lessons/06-useOptimistic/useOptimistic'
import { Lesson07_RefAsProp } from './lessons/07-ref-as-prop/RefAsProp'
import { Lesson08_AssetLoading } from './lessons/08-asset-loading/AssetLoading'
import { Lesson09_ManualOptimization } from './lessons/09-manual-optimization/ManualOptimization'
import { Lesson10_CompilerPhilosophy } from './lessons/10-compiler-philosophy/CompilerPhilosophy'
import { Lesson11_CompilerMemoization } from './lessons/11-compiler-memoization/CompilerMemoization'
import { Lesson12_CompilerMigration } from './lessons/12-compiler-migration/CompilerMigration'
import { Lesson13_UseReducerVsUseState } from './lessons/13-usereducer-vs-usestate/UseReducerVsUseState'
import { Lesson14_ContextPerformance } from './lessons/14-context-performance/ContextPerformance'
import { Lesson15_ManualOptimizationGuide } from './lessons/15-manual-optimization/ManualOptimizationGuide'
import { Lesson16_CustomHooks } from './lessons/16-custom-hooks/CustomHooks'
import { Lesson17_GenericComponents } from './lessons/17-generic-components/GenericComponents'
import { Lesson18_EventTypes } from './lessons/18-event-types/EventTypes'
import { Lesson19_ZodValidation } from './lessons/19-zod-validation/ZodValidation'
import { Lesson20_UtilityTypes } from './lessons/20-utility-types/UtilityTypes'

type LessonKey = 'lesson01' | 'lesson02' | 'lesson03' | 'lesson04' | 'lesson05' | 'lesson06' | 'lesson07' | 'lesson08' | 'lesson09' | 'lesson10' | 'lesson11' | 'lesson12' | 'lesson13' | 'lesson14' | 'lesson15' | 'lesson16' | 'lesson17' | 'lesson18' | 'lesson19' | 'lesson20'

type ChapterKey = 'actions' | 'concurrent' | 'enhancements' | 'compiler' | 'state' | 'typescript'

const chapters: Record<ChapterKey, { title: string; lessons: LessonKey[] }> = {
  actions: {
    title: '第一章：Actions（表单交互的革命）',
    lessons: ['lesson01', 'lesson02', 'lesson03']
  },
  concurrent: {
    title: '第二章：并发与 use() Hook',
    lessons: ['lesson04', 'lesson05']
  },
  enhancements: {
    title: '第三章：DX 增强与优化',
    lessons: ['lesson06', 'lesson07', 'lesson08']
  },
  compiler: {
    title: '第四章：React Compiler',
    lessons: ['lesson09', 'lesson10', 'lesson11', 'lesson12']
  },
  state: {
    title: '第五章：高级 Hooks 与状态管理',
    lessons: ['lesson13', 'lesson14', 'lesson15', 'lesson16']
  },
  typescript: {
    title: '第六章：TypeScript 高级应用',
    lessons: ['lesson17', 'lesson18', 'lesson19', 'lesson20']
  }
}

const lessons = {
  lesson01: { title: '1. Form Action', component: Lesson01_FormAction },
  lesson02: { title: '2. useActionState', component: Lesson02_UseActionState },
  lesson03: { title: '3. useFormStatus', component: Lesson03_UseFormStatus },
  lesson04: { title: '4. use() Hook', component: Lesson04_UseHook },
  lesson05: { title: '5. 并发渲染', component: Lesson05_Concurrent },
  lesson06: { title: '6. useOptimistic', component: Lesson06_UseOptimistic },
  lesson07: { title: '7. ref 作为 Prop', component: Lesson07_RefAsProp },
  lesson08: { title: '8. Asset Loading', component: Lesson08_AssetLoading },
  lesson09: { title: '9. 手动优化痛点', component: Lesson09_ManualOptimization },
  lesson10: { title: '10. 设计哲学与目标', component: Lesson10_CompilerPhilosophy },
  lesson11: { title: '11. 记忆化实现原理', component: Lesson11_CompilerMemoization },
  lesson12: { title: '12. 迁移策略与影响', component: Lesson12_CompilerMigration },
  lesson13: { title: '13. useReducer vs useState', component: Lesson13_UseReducerVsUseState },
  lesson14: { title: '14. Context 与性能陷阱', component: Lesson14_ContextPerformance },
  lesson15: { title: '15. 手动性能优化', component: Lesson15_ManualOptimizationGuide },
  lesson16: { title: '16. 自定义 Hook', component: Lesson16_CustomHooks },
  lesson17: { title: '17. 泛型组件与 Hooks', component: Lesson17_GenericComponents },
  lesson18: { title: '18. 事件类型', component: Lesson18_EventTypes },
  lesson19: { title: '19. Zod 运行时校验', component: Lesson19_ZodValidation },
  lesson20: { title: '20. Utility Types', component: Lesson20_UtilityTypes },
}

const chapterLabels: Record<ChapterKey, string> = {
  actions: '📝 Actions',
  concurrent: '⚡ 并发',
  enhancements: '✨ DX',
  compiler: '🚀 Compiler',
  state: '🎯 状态管理',
  typescript: '💎 TypeScript'
}

function App() {
  const [activeChapter, setActiveChapter] = useState<ChapterKey>('typescript')
  const [activeLesson, setActiveLesson] = useState<LessonKey>('lesson20')
  const ActiveComponent = lessons[activeLesson].component

  const handleChapterChange = (chapter: ChapterKey) => {
    setActiveChapter(chapter)
    setActiveLesson(chapters[chapter].lessons[0])
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>React 19 新特性学习 🚀</h1>
        
        <nav className="chapter-nav">
          {(Object.keys(chapters) as ChapterKey[]).map((key) => (
            <button
              key={key}
              className={activeChapter === key ? 'active' : ''}
              onClick={() => handleChapterChange(key)}
            >
              {chapterLabels[key]}
            </button>
          ))}
        </nav>
        
        <h2>{chapters[activeChapter].title}</h2>
      </header>
      
      <nav className="lesson-nav">
        {chapters[activeChapter].lessons.map((key) => (
          <button
            key={key}
            className={activeLesson === key ? 'active' : ''}
            onClick={() => setActiveLesson(key)}
          >
            {lessons[key].title}
          </button>
        ))}
      </nav>
      
      <main className="lesson-content">
        <ActiveComponent />
      </main>
    </div>
  )
}

export default App
