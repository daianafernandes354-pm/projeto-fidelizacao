import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { createDogAction } from "../../actions";
import { DogForm } from "../dog-form";

export default function NewDogPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4">
      <div className="flex items-center gap-3">
        <Link href="/canil" aria-label="Voltar">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-lg font-semibold">Novo cão</h1>
      </div>

      <Card>
        <CardContent className="p-6">
          <DogForm action={createDogAction} submitLabel="Cadastrar cão" />
        </CardContent>
      </Card>
    </div>
  );
}
