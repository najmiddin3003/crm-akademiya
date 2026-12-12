import ContractFormPage from "@/components/contracts/ContractFormPage";
import ContractFormV2 from "@/components/v2/academic/ContractFormV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Shartnoma yaratish. YANGI VERSIYA (64-qism): ContractFormV2.
export default async function Page() {
  if ((await currentUiVersion()) === "v2") return <ContractFormV2 />;
  return <ContractFormPage />;
}
