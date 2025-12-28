import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const createTodoSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  description: z.string().max(1000, "Description too long").optional(),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Invalid date format").optional().nullable(),
})

// GET /api/todos - Fetch all todos for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const todos = await prisma.todo.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Format dates for frontend (convert ISO to datetime-local format)
    const formattedTodos = todos.map(todo => ({
      ...todo,
      dueDate: todo.dueDate ? todo.dueDate.toISOString().slice(0, 16) : null, // Convert to YYYY-MM-DDTHH:mm format
      createdAt: todo.createdAt.toISOString(),
      updatedAt: todo.updatedAt.toISOString(),
    }))

    return NextResponse.json({ todos: formattedTodos })
  } catch (error) {
    console.error("GET /api/todos error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/todos - Create a new todo
export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()

    const validationResult = createTodoSchema.safeParse(body)

    if (!validationResult.success) {
      const errorMessages = validationResult.error.issues.map(issue => issue.message)
      console.error("Validation failed:", errorMessages)
      return NextResponse.json(
        { error: errorMessages.join(", ") },
        { status: 400 }
      )
    }

    const { title, description, priority, dueDate } = validationResult.data

    // Create todo in database
    const todo = await prisma.todo.create({
      data: {
        title,
        description: description || null,
        priority: priority || "medium",
        dueDate: dueDate ? new Date(dueDate + ":00") : null, // Convert to Date object
        userId: session.user.id,
      },
    })

    // Format dates for frontend
    const formattedTodo = {
      ...todo,
      dueDate: todo.dueDate ? todo.dueDate.toISOString().slice(0, 16) : null,
      createdAt: todo.createdAt.toISOString(),
      updatedAt: todo.updatedAt.toISOString(),
    }

    return NextResponse.json({ todo: formattedTodo }, { status: 201 })
  } catch (error) {
    console.error("POST /api/todos error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
