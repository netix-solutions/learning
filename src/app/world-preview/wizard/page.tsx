import { Peek } from "@/components/wizard/Peek";
export default async function P({ searchParams }: { searchParams: Promise<{ avatar?: string }> }) { return <Peek avatar={(await searchParams).avatar ?? "fox"} />; }
