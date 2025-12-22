import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { AuthButton } from "@/components/auth/AuthButton";
import { NotesClient } from "@/components/notes/NotesClient";

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  const notes = await prisma.note.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              AI Notlar
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Notlarınızı oluşturun, düzenleyin ve yönetin
            </p>
          </div>
          <AuthButton />
        </div>

        <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-zinc-800">
          <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
            Yeni Not Oluştur
          </h2>
          <NotesClient initialNotes={notes} />
        </div>
      </div>
    </div>
  );
}
