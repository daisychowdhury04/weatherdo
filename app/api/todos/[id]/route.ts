import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const updateTodoSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long").optional(),
  description: z.string().max(1000, "Description too long").optional(),
  completed: z.boolean().optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  dueDate: z.union([
    z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Invalid date format"),
    z.string().length(0), // Allow empty strings
    z.null()
  ]).optional().transform(val => val === "" ? null : val), // Convert empty strings to null
})

// GET /api/todos/[id] - Fetch a single todo
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const todo = await prisma.todo.findFirst({
      where: {
        id: id,
        userId: session.user?.id,
      },
    })

    if (!todo) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 })
    }

    // Format dates for frontend
    const formattedTodo = {
      ...todo,
      dueDate: todo.dueDate ? todo.dueDate.toISOString().slice(0, 16) : null,
      createdAt: todo.createdAt.toISOString(),
      updatedAt: todo.updatedAt.toISOString(),
    }

    return NextResponse.json({ todo: formattedTodo })
  } catch (error) {
    console.error("GET /api/todos/[id] error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PUT /api/todos/[id] - Update a todo
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()

    const validationResult = updateTodoSchema.safeParse(body)

    if (!validationResult.success) {
      const errorMessages = validationResult.error.issues.map(issue => issue.message)
      return NextResponse.json(
        { error: errorMessages.join(", ") },
        { status: 400 }
      )
    }

    const { id } = await params

    // Check if todo exists and belongs to user
    const existingTodo = await prisma.todo.findFirst({
      where: {
        id: id,
        userId: session.user?.id,
      },
    })

    if (!existingTodo) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 })
    }

    const updateData: any = {}

    if (validationResult.data.title !== undefined) updateData.title = validationResult.data.title
    if (validationResult.data.description !== undefined) updateData.description = validationResult.data.description
    if (validationResult.data.completed !== undefined) updateData.completed = validationResult.data.completed
    if (validationResult.data.priority !== undefined) updateData.priority = validationResult.data.priority
    if (validationResult.data.dueDate !== undefined) updateData.dueDate = validationResult.data.dueDate ? new Date(validationResult.data.dueDate + ":00") : null

    const todo = await prisma.todo.update({
      where: {
        id: id,
      },
      data: updateData,
    })

    // Format dates for frontend
    const formattedTodo = {
      ...todo,
      dueDate: todo.dueDate ? todo.dueDate.toISOString().slice(0, 16) : null,
      createdAt: todo.createdAt.toISOString(),
      updatedAt: todo.updatedAt.toISOString(),
    }

    return NextResponse.json({ todo: formattedTodo })
  } catch (error) {
    console.error("PUT /api/todos/[id] error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE /api/todos/[id] - Delete a todo
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    // Check if todo exists and belongs to user
    const existingTodo = await prisma.todo.findFirst({
      where: {
        id: id,
        userId: session.user?.id,
      },
    })

    if (!existingTodo) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 })
    }

    await prisma.todo.delete({
      where: {
        id: id,
      },
    })

    return NextResponse.json({ message: "Todo deleted successfully" })
  } catch (error) {
    console.error("DELETE /api/todos/[id] error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
