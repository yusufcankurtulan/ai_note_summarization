"use client";

import { Note } from "@prisma/client";
import { NoteCard } from "./NoteCard";
import { useState } from "react";

interface NoteListProps {
  initialNotes: Note[];
  onDeleteNote: (id: string) => Promise<void>;
}

export function NoteList({ initialNotes, onDeleteNote }: NoteListProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Bu notu silmek istediğinize emin misiniz?")) {
      return;
    }

    setDeletingId(id);
    try {
      await onDeleteNote(id);
      setNotes(notes.filter((note) => note.id !== id));
    } catch (error) {
      alert("Not silinirken bir hata oluştu");
    } finally {
      setDeletingId(null);
    }
  };

  if (notes.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-12 text-center dark:border-gray-700 dark:bg-zinc-900">
        <p className="text-gray-500 dark:text-gray-400">
          Henüz notunuz yok. İlk notunuzu oluşturmak için yukarıdaki formu
          kullanın.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          onDelete={deletingId === note.id ? undefined : handleDelete}
        />
      ))}
    </div>
  );
}

