"use client";

import { Note } from "@prisma/client";
import { NoteForm } from "./NoteForm";
import { NoteList } from "./NoteList";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface NotesClientProps {
  initialNotes: Note[];
}

export function NotesClient({ initialNotes }: NotesClientProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCreateNote = async (data: { title: string; content: string; generateSummary?: boolean }) => {
    setLoading(true);
    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Not oluşturulamadı");
      }

      const newNote = await response.json();
      setNotes([newNote, ...notes]);
      router.refresh();
    } catch (error) {
      console.error("Error creating note:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Not silinemedi");
      }

      setNotes(notes.filter((note) => note.id !== id));
      router.refresh();
    } catch (error) {
      console.error("Error deleting note:", error);
      throw error;
    }
  };

  return (
    <>
      <NoteForm onSubmit={handleCreateNote} />
      <div className="mt-8">
        <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
          Notlarım ({notes.length})
        </h2>
        <NoteList initialNotes={notes} onDeleteNote={handleDeleteNote} />
      </div>
    </>
  );
}

