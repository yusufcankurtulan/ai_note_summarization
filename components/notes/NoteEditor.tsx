"use client";

import { Note } from "@prisma/client";
import { NoteForm } from "./NoteForm";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface NoteEditorProps {
  note: Note;
}

export function NoteEditor({ note }: NoteEditorProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [currentNote, setCurrentNote] = useState(note);
  const [loading, setLoading] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState(false);

  const handleUpdate = async (data: { title: string; content: string; generateSummary?: boolean }) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/notes/${note.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Not güncellenemedi");
      }

      const updatedNote = await response.json();
      setCurrentNote(updatedNote);
      setIsEditing(false);
      router.refresh();
    } catch (error) {
      console.error("Error updating note:", error);
      alert("Not güncellenirken bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Bu notu silmek istediğinize emin misiniz?")) {
      return;
    }

    try {
      const response = await fetch(`/api/notes/${note.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Not silinemedi");
      }

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Error deleting note:", error);
      alert("Not silinirken bir hata oluştu");
    }
  };

  const handleGenerateSummary = async () => {
    setGeneratingSummary(true);
    try {
      const response = await fetch(`/api/notes/${note.id}/summary`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Özet oluşturulamadı" }));
        throw new Error(errorData.error || "Özet oluşturulamadı");
      }

      const updatedNote = await response.json();
      setCurrentNote(updatedNote);
      // Force a refresh to ensure the summary is visible
      router.refresh();
      // Show success message
      if (updatedNote.summary) {
        alert("Özet başarıyla oluşturuldu!");
      }
    } catch (error) {
      console.error("Error generating summary:", error);
      const errorMessage = error instanceof Error ? error.message : "Özet oluşturulurken bir hata oluştu";
      alert(`Hata: ${errorMessage}`);
    } finally {
      setGeneratingSummary(false);
    }
  };

  const formattedDate = format(
    new Date(currentNote.updatedAt),
    "d MMM yyyy, HH:mm",
    { locale: tr }
  );

  if (isEditing) {
    return (
      <div>
        <NoteForm
          note={currentNote}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditing(false)}
          showSummaryOption={true}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-start justify-between">
        <div className="flex-1">
          <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white">
            {currentNote.title}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Son güncelleme: {formattedDate}
          </p>
        </div>
        <div className="ml-4 flex gap-2">
          <button
            onClick={handleGenerateSummary}
            disabled={generatingSummary}
            className="rounded-md bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            title="AI ile özet oluştur"
          >
            {generatingSummary ? "Oluşturuluyor..." : "🤖 Özet Oluştur"}
          </button>
          <button
            onClick={() => setIsEditing(true)}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Düzenle
          </button>
          <button
            onClick={handleDelete}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            Sil
          </button>
        </div>
      </div>

      <div className="prose max-w-none dark:prose-invert">
        <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
          {currentNote.content}
        </div>
        {currentNote.summary && (
          <div className="mt-8 rounded-lg border-2 border-blue-200 bg-blue-50 p-6 shadow-sm dark:border-blue-800 dark:bg-blue-900/30">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🤖</span>
              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100">
                AI Özeti
              </h3>
            </div>
            <p className="text-base leading-relaxed text-blue-800 dark:text-blue-200">
              {currentNote.summary}
            </p>
          </div>
        )}
        {!currentNote.summary && (
          <div className="mt-8 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center dark:border-gray-600 dark:bg-gray-800/50">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Henüz özet oluşturulmadı. "🤖 Özet Oluştur" butonuna tıklayarak özet oluşturabilirsiniz.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

