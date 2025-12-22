"use client";

import { Note } from "@prisma/client";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import Link from "next/link";

interface NoteCardProps {
  note: Note;
  onDelete?: (id: string) => void;
}

export function NoteCard({ note, onDelete }: NoteCardProps) {
  const formattedDate = format(new Date(note.updatedAt), "d MMM yyyy, HH:mm", {
    locale: tr,
  });

  return (
    <div className="group relative rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-zinc-800">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <Link href={`/notes/${note.id}`} className="block">
            <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400">
              {note.title}
            </h3>
          </Link>
          <p className="mt-2 text-sm text-gray-600 line-clamp-3 dark:text-gray-300">
            {note.content}
          </p>
          {note.summary && (
            <div className="mt-3 rounded-md bg-blue-50 p-3 border border-blue-200 dark:bg-blue-900/20 dark:border-blue-800">
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">
                🤖 AI Özeti:
              </p>
              <p className="text-sm text-blue-800 dark:text-blue-200 line-clamp-2">
                {note.summary}
              </p>
            </div>
          )}
          <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
            {formattedDate}
          </p>
        </div>
        {onDelete && (
          <button
            onClick={() => onDelete(note.id)}
            className="ml-4 rounded-md p-2 text-red-600 opacity-0 transition-opacity hover:bg-red-50 group-hover:opacity-100 dark:hover:bg-red-900/20"
            title="Notu sil"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

