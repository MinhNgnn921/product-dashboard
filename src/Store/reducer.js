const initialState = {
  data: [],
  loading: false,
  error: null,

  search: "",
  category: "all",
  categories: ["all"],

  sortField: null,
  sortOrder: "asc",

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
    case "SET_SEARCH":
      return { ...state, search: action.payload, currentPage: 1 };
    case "SET_CATEGORY":
      return { ...state, category: action.payload, currentPage: 1 };
    case "SET_SORT": {
      const field = action.payload.field;

      if (state.sortField === field) {
        let newOrder;

        if (state.sortOrder === null) newOrder = "asc";
        else if (state.sortOrder === "asc") newOrder = "desc";
        else if (state.sortOrder === "desc") newOrder = null;

        return {
          ...state,
          sortOrder: newOrder,
          sortField: field,
          currentPage: 1,
        };
      }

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
      return { ...state, itemsPerPage: action.payload, currentPage: 1 };
    case "RESET":
      return { ...initialState };
    default:
      return state;
  }
}

export default reducer;
