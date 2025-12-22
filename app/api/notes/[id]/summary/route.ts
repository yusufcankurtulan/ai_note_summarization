// app/api/notes/[id]/summary/route.ts
export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { generateAISummary } from "@/lib/ai-summarize";
import { generateSummaryLocal } from "@/lib/summarize"; // Fallback option

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // unwrap params (Next.js 16+ requires this)
    const { id } = await context.params;

    // oturum kontrolü
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // notun kullanıcıya ait olup olmadığını kontrol et
    const note = await prisma.note.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!note) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    // içerik boşsa hızlı dönüş
    if (!note.content) {
      return NextResponse.json({ error: "Note content empty" }, { status: 400 });
    }

    // ÖZET OLUŞTURMA
    // Uses local AI model (transformer) - completely free, private, no API needed!
    // Falls back to simple extractive algorithm if AI model fails
    let summary: string;
    
    try {
      // Try using the local AI transformer model (best quality)
      summary = await generateAISummary(note.content, 200, 30);
    } catch (error) {
      console.log("AI model failed, using simple extractive summarization as fallback");
      console.error("AI model error:", error);
      // Fallback to simple extractive summarization
      summary = generateSummaryLocal(note.content, 200);
    }

    // veritabanında güncelle
    const updatedNote = await prisma.note.update({
      where: { id },
      data: { summary },
    });

    return NextResponse.json(updatedNote);
  } catch (err) {
    console.error("Summary route error:", err);
    // Return more detailed error message
    const errorMessage = err instanceof Error ? err.message : "Failed to generate summary";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
