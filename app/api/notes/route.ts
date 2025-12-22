import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { generateAISummary } from "@/lib/ai-summarize";
import { generateSummaryLocal } from "@/lib/summarize";

// GET - Tüm notları getir
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const notes = await prisma.note.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json(notes);
  } catch (error) {
    console.error("Error fetching notes:", error);
    return NextResponse.json(
      { error: "Failed to fetch notes" },
      { status: 500 }
    );
  }
}

// POST - Yeni not oluştur
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, content, generateSummary: shouldGenerateSummary } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    // Özet oluştur (opsiyonel) - Uses local AI model
    let summary: string | undefined;
    if (shouldGenerateSummary) {
      try {
        // Use local AI model for summarization
        summary = await generateAISummary(content, 200, 30);
      } catch (error) {
        console.error("Error generating summary on create:", error);
        // Fallback to simple algorithm if AI model fails
        try {
          summary = generateSummaryLocal(content, 200);
        } catch (fallbackError) {
          console.error("Fallback summarization also failed:", fallbackError);
          // Özet oluşturulamazsa devam et, hata verme
        }
      }
    }

    const note = await prisma.note.create({
      data: {
        title,
        content,
        summary,
        userId: session.user.id,
      },
    });

    return NextResponse.json(note, { status: 201 });
  } catch (error) {
    console.error("Error creating note:", error);
    return NextResponse.json(
      { error: "Failed to create note" },
      { status: 500 }
    );
  }
}

