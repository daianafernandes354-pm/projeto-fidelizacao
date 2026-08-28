import Link from "next/link";
import { ClipboardList, PawPrint } from "lucide-react";

export default function CanilLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/canil" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <PawPrint className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs leading-none text-muted-foreground">Triagem Clínica</p>
              <p className="text-sm font-semibold leading-tight">Canil</p>
            </div>
          </Link>
          <nav className="flex gap-1">
            <Link
              href="/canil"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              Painel
            </Link>
            <Link
              href="/canil/execucao"
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ClipboardList className="h-4 w-4" />
              Execução
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
