import { GAMES } from "@/lib/games.js";
import GameCard from "./GameCard";

export default function Dashboard() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {GAMES.map((g) => <GameCard key={g.id} {...g} />)}
    </div>
  );
}
