import { createStore } from 'zustand/vanilla';
import { persist } from 'zustand/middleware';

type LanguageStoreState = {
	language: string;
};

type LanguageStoreActions = {
	setLanguage: (language: LanguageStoreState['language']) => void;
};

type LanguageStore = LanguageStoreState & LanguageStoreActions;

const languageStore = createStore<LanguageStore>()(
	persist(
		(set) => ({
			language: 'en',
			setLanguage: (language) => set({ language }),
		}),
		{ name: 'language-storage' }
	)
);

export default languageStore;
