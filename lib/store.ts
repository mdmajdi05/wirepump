import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface QuoteContextPayload {
  subject?: string;
  partNumber?: string;
  productName?: string;
}

interface QuoteModalState {
  open: boolean;
  subject: string;
  partNumber: string;
  productName: string;
}

const initialQuoteModal: QuoteModalState = {
  open: false,
  subject: "",
  partNumber: "",
  productName: "",
};

const quoteModalSlice = createSlice({
  name: "quoteModal",
  initialState: initialQuoteModal,
  reducers: {
    openQuoteModal(state, action: PayloadAction<QuoteContextPayload | undefined>) {
      state.open = true;
      state.partNumber = action.payload?.partNumber || "";
      state.productName = action.payload?.productName || "";
      state.subject =
        action.payload?.subject ||
        (action.payload?.partNumber
          ? `RFQ: ${action.payload.partNumber}${action.payload.productName ? ` - ${action.payload.productName}` : ""}`
          : "Aviation & Turbine Spare Parts RFQ");
    },
    closeQuoteModal(state) {
      state.open = false;
    },
  },
});

export interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  links?: Array<{ label: string; href: string }>;
}

interface ChatbotState {
  open: boolean;
  messages: ChatMessage[];
}

const initialChatbot: ChatbotState = {
  open: false,
  messages: [
    {
      id: "welcome",
      sender: "bot",
      text: "Hi, I'm WireBot — the WirePump Chatbot. Ask me about part numbers, categories, brands, documentation, urgent AOG inquiries, or how to request a quote.",
      links: [
        { label: "Browse Categories", href: "/categories" },
        { label: "Search Products", href: "/products" },
        { label: "Request a Quote", href: "/request-a-quote" },
      ],
    },
  ],
};

const chatbotSlice = createSlice({
  name: "chatbot",
  initialState: initialChatbot,
  reducers: {
    toggleChatbot(state) {
      state.open = !state.open;
    },
    setChatbotOpen(state, action: PayloadAction<boolean>) {
      state.open = action.payload;
    },
    addChatMessage(state, action: PayloadAction<ChatMessage>) {
      state.messages.push(action.payload);
    },
    resetChatMessages(state) {
      state.messages = [...initialChatbot.messages];
    },
  },
});

interface CatalogFilterState {
  q: string;
  category: string;
  brand: string;
  page: number;
}

const initialCatalogFilter: CatalogFilterState = {
  q: "",
  category: "all",
  brand: "all",
  page: 1,
};

const catalogFilterSlice = createSlice({
  name: "catalogFilters",
  initialState: initialCatalogFilter,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.q = action.payload;
      state.page = 1;
    },
    setCategoryFilter(state, action: PayloadAction<string>) {
      state.category = action.payload;
      state.page = 1;
    },
    setBrandFilter(state, action: PayloadAction<string>) {
      state.brand = action.payload;
      state.page = 1;
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    resetFilters(state) {
      state.q = "";
      state.category = "all";
      state.brand = "all";
      state.page = 1;
    },
  },
});

export const { openQuoteModal, closeQuoteModal } = quoteModalSlice.actions;
export const { toggleChatbot, setChatbotOpen, addChatMessage, resetChatMessages } = chatbotSlice.actions;
export const {
  setSearchQuery,
  setCategoryFilter,
  setBrandFilter,
  setPage,
  resetFilters,
} = catalogFilterSlice.actions;

export const makeStore = () =>
  configureStore({
    reducer: {
      quoteModal: quoteModalSlice.reducer,
      chatbot: chatbotSlice.reducer,
      catalogFilters: catalogFilterSlice.reducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
