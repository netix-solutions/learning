import { notFound } from "next/navigation";
import { HomeBoard } from "@/components/HomeBoard";
import type { Grade, Subject } from "@/lib/types";

export const metadata = { title: "Home preview — SunSharp", robots: { index: false, follow: false } };
const subjects: Subject[] = [
  { id: "math", name: "Math", emoji: "➕", color: "blue", sort: 0 },
  { id: "reading", name: "Reading", emoji: "📚", color: "purple", sort: 1 },
  { id: "science", name: "Science", emoji: "🔬", color: "green", sort: 2 },
  { id: "geography", name: "Geography", emoji: "🗺️", color: "blue", sort: 3 },
  { id: "history", name: "History", emoji: "📜", color: "orange", sort: 4 },
  { id: "civics", name: "Civics", emoji: "🏛️", color: "purple", sort: 5 },
  { id: "economics", name: "Economics", emoji: "💰", color: "green", sort: 6 },
];
export default async function HomePreview({ searchParams }: { searchParams: Promise<{ grade?: string; tokens?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const params = await searchParams;
  const grade = (["PK", "K", "1", "2", "3", "4", "5"].includes(params.grade ?? "") ? params.grade : "3") as Grade;
  const tokens = params.tokens && /^\d{1,4}$/.test(params.tokens) ? Number(params.tokens) : 12;
  return <HomeBoard name="Sunny" avatar="fox" grade={grade} subjects={grade === "PK" ? subjects.slice(0, 3) : subjects} tokens={tokens} />;
}
