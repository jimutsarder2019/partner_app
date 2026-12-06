import { callApi } from "@/lib/callApi";
import { apis } from "@/shared/urls";
import pageStore from "@/lib/stores/lib/use-page-store";
import loginStore from "@/lib/stores/lib/use-login-store";

export const useCreateNotes: any = async (note: any) => {
  const ses =
    typeof window !== "undefined" ? localStorage.getItem("ses") : null;
  const b2bpartner_mapping_id =
    typeof window !== "undefined"
      ? localStorage.getItem("access.partner_id")
      : null;
  const co_partner_id =
    typeof window !== "undefined"
      ? localStorage.getItem("co_partner_id")
      : null;
  const piggybackEmail =
    typeof window !== "undefined"
      ? localStorage.getItem("piggybackEmail")
      : null;
  const accessType =
    typeof window !== "undefined" ? localStorage.getItem("access.type") : null;
  const accountType =
    accessType === "agency_emp"
      ? "agency"
      : accessType === "partner_emp"
        ? "partner"
        : accessType;
  const { stage } = pageStore.getState();
  const api_url = `${apis[stage].createNote}/${accountType}?ses=${ses}`;
  const { email: loginEmail } = loginStore.getState();
  const updateTime = new Date().toISOString().slice(0, 19).replace("T", " ");
  let _note = `${note} by ${loginEmail} at ${updateTime}`;
  if (piggybackEmail) {
    _note = `${note} by ${loginEmail} via ${piggybackEmail} at ${updateTime}`;
  }
  const _resourceType =
    accountType === "agency"
      ? 134283309
      : accountType === "affiliate"
        ? 134283304
        : accountType === "partner"
          ? 134283306
          : accountType === "corporate"
            ? 134283305
            : accountType === "prospectivePartner"
              ? 134283361
              : 0;
  const createNotes = async () => {
    await callApi(
      {
        notes: _note,
        resource_type: _resourceType,
        b2bpartner_mapping_id: b2bpartner_mapping_id,
        resource_id: co_partner_id,
      },
      false,
      api_url,
    );
  };

  await createNotes();
};
