import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { NoteEditor } from "@/components/notes/NoteEditor";
import { AuthButton } from "@/components/auth/AuthButton";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function NotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params; // ✅ Next.js 16 gerekli

  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  const note = await prisma.note.findFirst({
    where: {
      id,
      userId: session.user.id,
    },
  });

  if (!note) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400"
          >
            ← Geri
          </Link>
          <AuthButton />
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-zinc-800">
          <NoteEditor note={note} />
        </div>
      </div>
    </div>
  );
}
