import { SET_SEARCH } from "./actionType";

const initialState = {
  data: [], // raw products from API
  loading: false,
  error: null,

  // controls
  search: "",
  category: "all",
  categories: ["all"],

  sortField: null,
  sortOrder: null, // 'asc' | 'desc'

  // pagination
  currentPage: 1,
  itemsPerPage: 10,
};

function reducer(state, action) {
  switch (action.type) {
    case "INIT_FETCH":
      return { ...state, loading: true, error: null };
    case "FETCH_SUCCESS":
      return {
        ...state,
        loading: false,
        error: null,
        data: action.payload.data,
        categories: Array.from(new Set(["all", ...action.payload.categories])),
      };
    case "FETCH_ERROR":
      return { ...state, loading: false, error: action.payload };
    case SET_SEARCH:
      return { ...state, search: action.payload, currentPage: 1 };
    case "SET_CATEGORY":
      return { ...state, category: action.payload, currentPage: 1 };
    case "SET_SORT": {
      const field = action.payload.field;

      // Nếu click cùng 1 cột
      if (state.sortField === field) {
        const nextOrder =
          state.sortOrder === null
            ? "asc"
            : state.sortOrder === "asc"
            ? "desc"
            : null; // quay về default

        return {
          ...state,
          sortOrder: nextOrder,
          sortField: nextOrder ? field : null, // reset nếu null
          currentPage: 1,
        };
      }

      // Nếu click sang cột khác → luôn bắt đầu "asc"
      return {
        ...state,
        sortField: field,
        sortOrder: "asc",
        currentPage: 1,
      };
    }

    case "SET_PAGE":
      return { ...state, currentPage: action.payload };
    case "SET_ITEMS_PER_PAGE":

    case "RESET":
      return { ...initialState };
    default:
      return state;
  }
}

export default reducer;
export { initialState };
