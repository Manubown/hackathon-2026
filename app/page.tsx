import { FloorChat } from "@/components/floor-chat";
import { ResidentProfiles } from "@/components/resident-profiles";

export default function Home() {
  return (
    <main className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 lg:grid-cols-2">
      <ResidentProfiles />
      <FloorChat />
    </main>
  );
}
