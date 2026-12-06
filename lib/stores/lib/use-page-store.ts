import { createStore } from 'zustand/vanilla'
import { persist } from 'zustand/middleware'
import { Account } from '@/lib/types/account'

type Country = {
  id: number
  country: string
  name: string
  code: string
}

type PageStoreState = {
  stage: 'dev' | 'prod'
  selectedAccount: Account | null
}

type PageStoreActions = {
  setStage: (stage: PageStoreState['stage']) => void
  setSelectedAccount: (account: Account | null) => void
}

type PageStore = PageStoreState & PageStoreActions

const pageStore = createStore<PageStore>()(
  persist(
    (set) => ({
      stage: 'dev',
      selectedAccount: null,

      setStage: (stage) => set({ stage }),
      setSelectedAccount: (account) => set({ selectedAccount: account }),
    }),
    { name: 'page-storage' },
  ),
)

export default pageStore