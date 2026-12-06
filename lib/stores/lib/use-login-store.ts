import { createStore } from "zustand/vanilla";
import { persist } from "zustand/middleware";

type LoginStoreState = {
	id: number;
	email: string;
	name: string;
	fleet_name: string;
	fleet_id: number;
	partner_id: number;
	login_id: number;
	partner_type: string;
	session_id: string;
	unified_id: string;
};

type LoginStoreActions = {
	setId: (id: LoginStoreState["id"]) => void;
	setEmail: (email: LoginStoreState["email"]) => void;
	setName: (name: LoginStoreState["name"]) => void;
	setFleetName: (fleet_name: LoginStoreState["fleet_name"]) => void;
	setFleetId: (fleet_id: LoginStoreState["fleet_id"]) => void;
	setPartnerId: (partner_id: LoginStoreState["partner_id"]) => void;
	setPartnerType: (partner_type: LoginStoreState["partner_type"]) => void;
	setLoginId: (login_id: LoginStoreState["login_id"]) => void;
	setSessionId: (session_id: LoginStoreState["session_id"]) => void;
	setUnifiedId: (unified_id: LoginStoreState["unified_id"]) => void;
};

type LoginStore = LoginStoreState & LoginStoreActions;

const loginStore = createStore<LoginStore>()(
	persist(
		(set) => ({
			id: 0,
			email: "",
			name: "",
			fleet_name: "",
			fleet_id: 0,
			login_id: 0,
			partner_id: 0,
			partner_type: "agency",
			session_id: "",
			unified_id: "",

			setId: (id) => set({ id }),
			setEmail: (email) => set({ email }),
			setName: (name) => set({ name }),
			setFleetName: (fleet_name) => set({ fleet_name }),
			setFleetId: (fleet_id) => set({ fleet_id }),
			setLoginId: (login_id) => set({ login_id }),
			setPartnerId: (partner_id) => set({ partner_id }),
			setPartnerType: (partner_type) => set({ partner_type }),
			setSessionId: (session_id) => set({ session_id }),
			setUnifiedId: (unified_id) => set({ unified_id }),
		}),
		{ name: "login-storage" }
	)
);

export default loginStore;
