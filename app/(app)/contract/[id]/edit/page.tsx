import ContractFormPage from "@/components/contracts/ContractFormPage";
import ContractFormV2 from "@/components/v2/academic/ContractFormV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Shartnomani tahrirlash. YANGI VERSIYA (64-qism): yaratish formasi bilan bitta ContractFormV2.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if ((await currentUiVersion()) === "v2") return <ContractFormV2 contractId={Number(id)} />;
  return <ContractFormPage contractId={Number(id)} />;
}
