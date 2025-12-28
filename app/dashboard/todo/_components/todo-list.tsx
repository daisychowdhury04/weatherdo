"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash2, Edit2, Check, X, Calendar } from "lucide-react"

interface Todo {
  id: string
  title: string
  description?: string
  completed: boolean
  priority: string
  dueDate?: string
  createdAt: string
  updatedAt: string
}

export function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [newTodo, setNewTodo] = useState("")
  const [newDescription, setNewDescription] = useState("")
  const [newPriority, setNewPriority] = useState("medium")
  const [newDueDate, setNewDueDate] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState("")
  const [editingDescription, setEditingDescription] = useState("")
  const [editingPriority, setEditingPriority] = useState("medium")
  const [editingDueDate, setEditingDueDate] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Fetch todos on component mount
  useEffect(() => {
    fetchTodos()
  }, [])

  const fetchTodos = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/todos")

      if (!response.ok) {
        throw new Error("Failed to fetch todos")
      }

      const data = await response.json()
      setTodos(data.todos || [])
    } catch (err) {
      setError("Failed to load todos")
      console.error("Error fetching todos:", err)
    } finally {
      setLoading(false)
    }
  }

  const addTodo = async () => {
    if (!newTodo.trim()) return

    try {
      const requestData: any = {
        title: newTodo.trim(),
        priority: newPriority,
      }

      // Only include description if it's not empty
      if (newDescription.trim()) {
        requestData.description = newDescription.trim()
      }

      // Only include dueDate if it's not empty
      if (newDueDate) {
        requestData.dueDate = newDueDate
      }


      const response = await fetch("/api/todos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to add todo")
      }

      const data = await response.json()
      setTodos([data.todo, ...todos])
      setNewTodo("")
      setNewDescription("")
      setNewPriority("medium")
      setNewDueDate("")
    } catch (err) {
      setError("Failed to add todo")
      console.error("Error adding todo:", err)
    }
  }

  const toggleTodo = async (id: string) => {
    try {
      const todo = todos.find(t => t.id === id)
      if (!todo) return

      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completed: !todo.completed,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update todo")
      }

      const data = await response.json()
      setTodos(todos.map(t => t.id === id ? data.todo : t))
    } catch (err) {
      setError("Failed to update todo")
      console.error("Error updating todo:", err)
    }
  }

  const deleteTodo = async (id: string) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete todo")
      }

      setTodos(todos.filter(t => t.id !== id))
    } catch (err) {
      setError("Failed to delete todo")
      console.error("Error deleting todo:", err)
    }
  }

  const startEditing = (todo: Todo) => {
    setEditingId(todo.id)
    setEditingTitle(todo.title)
    setEditingDescription(todo.description || "")
    setEditingPriority(todo.priority)
    setEditingDueDate(todo.dueDate || "")
  }

  const saveEdit = async () => {
    if (!editingTitle.trim() || !editingId) return

    try {
      const requestData: any = {
        title: editingTitle.trim(),
        priority: editingPriority,
      }

      // Only include description if it's not empty
      if (editingDescription.trim()) {
        requestData.description = editingDescription.trim()
      }

      // Only include dueDate if it's not empty
      if (editingDueDate) {
        requestData.dueDate = editingDueDate
      }


      const response = await fetch(`/api/todos/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      })

      if (!response.ok) {
        throw new Error("Failed to update todo")
      }

      const data = await response.json()
      setTodos(todos.map(t => t.id === editingId ? data.todo : t))
      setEditingId(null)
      setEditingTitle("")
      setEditingDescription("")
      setEditingPriority("medium")
      setEditingDueDate("")
    } catch (err) {
      setError("Failed to update todo")
      console.error("Error updating todo:", err)
    }
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditingTitle("")
    setEditingDescription("")
    setEditingPriority("medium")
    setEditingDueDate("")
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      case "medium": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "low": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const completedCount = todos.filter((todo) => todo.completed).length
  const totalCount = todos.length

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading todos...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-800 dark:text-red-200">{error}</p>
        </div>
      )}

      {/* Add Todo */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Add New Task</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Input
              placeholder="What needs to be done?"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addTodo()}
            />
          </div>

          <div>
            <Textarea
              placeholder="Description (optional)"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Priority</label>
              <Select value={newPriority} onValueChange={setNewPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Due Date</label>
              <Input
                type="datetime-local"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
              />
            </div>

            <div className="flex items-end">
              <Button
                onClick={addTodo}
                disabled={!newTodo.trim()}
                className="w-full cursor-pointer"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="flex gap-4 flex-wrap">
        <Badge variant="secondary">
          Total: {totalCount}
        </Badge>
        <Badge variant="default">
          Completed: {completedCount}
        </Badge>
        <Badge variant="outline">
          Pending: {totalCount - completedCount}
        </Badge>
      </div>

      {/* Todo List */}
      <div className="space-y-3">
        {todos.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-gray-500 dark:text-gray-400">
                No tasks yet. Add one above to get started!
              </p>
            </CardContent>
          </Card>
        ) : (
          todos.map((todo) => (
            <Card key={todo.id} className="transition-all hover:shadow-md">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={todo.completed}
                    onCheckedChange={() => toggleTodo(todo.id)}
                    className="cursor-pointer mt-1"
                  />

                  {editingId === todo.id ? (
                    <div className="flex-1 space-y-3">
                      <Input
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") saveEdit()
                          if (e.key === "Escape") cancelEdit()
                        }}
                        placeholder="Task title"
                        autoFocus
                      />
                      <Textarea
                        value={editingDescription}
                        onChange={(e) => setEditingDescription(e.target.value)}
                        placeholder="Description (optional)"
                        rows={2}
                      />
                      <div className="flex gap-2 flex-wrap">
                        <Select value={editingPriority} onValueChange={setEditingPriority}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                          </SelectContent>
                        </Select>
                        <Input
                          type="datetime-local"
                          value={editingDueDate}
                          onChange={(e) => setEditingDueDate(e.target.value)}
                          className="w-48"
                        />
                        <Button size="sm" onClick={saveEdit} className="cursor-pointer">
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={cancelEdit} className="cursor-pointer">
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <h3
                            className={`font-medium ${
                              todo.completed
                                ? "line-through text-gray-500 dark:text-gray-400"
                                : "text-gray-900 dark:text-white"
                            }`}
                          >
                            {todo.title}
                          </h3>
                          {todo.description && (
                            <p className={`text-sm mt-1 ${
                              todo.completed
                                ? "line-through text-gray-400 dark:text-gray-500"
                                : "text-gray-600 dark:text-gray-400"
                            }`}>
                              {todo.description}
                            </p>
                          )}
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            <Badge className={getPriorityColor(todo.priority)}>
                              {todo.priority}
                            </Badge>
                            {todo.dueDate && (
                              <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                                <Calendar className="w-3 h-3" />
                                {new Date(todo.dueDate).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => startEditing(todo)}
                            className="cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deleteTodo(todo.id)}
                            className="cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
