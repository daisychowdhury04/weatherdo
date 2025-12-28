import { TodoList } from "./_components/todo-list"

export default function TodoPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Todo List
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage your tasks and stay organized
        </p>
      </div>

      <TodoList />
    </div>
  )
}
