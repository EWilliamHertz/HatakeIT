import type { Metadata } from "next";
import { BoardView } from "@/components/board/BoardView";

export const metadata: Metadata = {
  title: "Studio board & task manager — Hatake IT",
  description:
    "The working premises behind every Hatake IT project, in public — plus a free task and habit manager you can keep for yourself and your team.",
  alternates: {
    canonical: "/board",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function BoardPage() {
  return <BoardView />;
}
