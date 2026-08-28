import { getStore, usingMemoryStore } from "@/lib/kennel/store";
import { BoardClient } from "./board-client";

export default async function CanilBoardPage() {
  const dogs = await getStore().listDogsWithActiveStay();

  return (
    <div className="flex flex-col gap-4">
      {usingMemoryStore() && (
        <div className="rounded-lg border border-warning/40 bg-warning/10 px-4 py-2 text-xs text-warning-foreground">
          Supabase não configurado — usando armazenamento em memória (os dados são perdidos ao reiniciar o
          servidor). Veja <code>supabase/kennel_schema.sql</code> e <code>.env.example</code> para conectar um
          projeto real.
        </div>
      )}
      <BoardClient dogs={dogs} />
    </div>
  );
}
