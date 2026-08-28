import { notFound } from "next/navigation";
import { getStore } from "@/lib/kennel/store";
import { DogDetailClient } from "./dog-detail-client";

export default async function DogDetailPage({ params }: { params: { id: string } }) {
  const store = getStore();
  const dog = await store.getDog(params.id);
  if (!dog) notFound();

  const stay = await store.getActiveStay(dog.id);
  const tasks = stay ? await store.listTasksForStay(stay.id) : [];

  return <DogDetailClient dog={dog} stay={stay} tasks={tasks} />;
}
