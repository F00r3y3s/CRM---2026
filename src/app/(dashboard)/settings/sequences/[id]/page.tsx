import { getSequenceByIdAction } from "@/app/actions/sequences";
import SequenceCanvas from "@/components/crm/sequences/SequenceCanvas";
import { notFound } from "next/navigation";

export default async function SequenceEditorPage({ params }: { params: { id: string } }) {
  let sequence = undefined;
  
  if (params.id !== "new") {
    const result = await getSequenceByIdAction(params.id);
    if (!result.success || !result.data) {
      notFound();
    }
    sequence = result.data;
  }

  return (
    <div className="w-full h-[calc(100vh-64px)] overflow-hidden">
      <SequenceCanvas initialSequence={sequence} />
    </div>
  );
}
