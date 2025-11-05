import React, {
  useEffect,
  useReducer,
  useMemo,
  useCallback,
  useDeferredValue,
} from "react";
import "./ProductDashboard.css";
import Select from "react-select";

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
    case "SET_SEARCH":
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
      return { ...state, itemsPerPage: action.payload, currentPage: 1 };
    case "RESET":
      return { ...initialState };
    default:
      return state;
  }
}

/* ---------- Small child components (pure) ---------- */
function TableHeader({ onSort, sortField, sortOrder }) {
  // header cells: thumbnail (not sortable), title, brand, price, stock, rating
  const cellStyle = {
    padding: "10px",
    borderBottom: "1px solid #eaeaea",
    textAlign: "center",
    cursor: "pointer",
  };
  const centerCell = { ...cellStyle, textAlign: "center" };

  const renderIcon = (field) => {
    if (sortField !== field || sortOrder === null) return "↕";
    return sortOrder === "asc" ? "↑" : "↓";
  };

  return (
    <thead>
      <tr>
        <th style={centerCell}>Photo</th>
        <th style={cellStyle} onClick={() => onSort("title")}>
          Title {renderIcon("title")}
        </th>

        <th style={cellStyle} onClick={() => onSort("brand")}>
          Brand {renderIcon("brand")}
        </th>

        <th style={centerCell} onClick={() => onSort("price")}>
          Price {renderIcon("price")}
        </th>

        <th style={centerCell} onClick={() => onSort("stock")}>
          Stock {renderIcon("stock")}
        </th>

        <th style={centerCell} onClick={() => onSort("rating")}>
          Rating {renderIcon("rating")}
        </th>
      </tr>
    </thead>
  );
}

function Pagination({
  totalPages,
  currentPage,
  onPageChange,
  itemsPerPage,
  onItemsPerPageChange,
  itemsPerPageOptions = [10, 20, 30, 40],
}) {
  if (totalPages === 0) return null;

  const buttons = [];
  for (let i = 1; i <= totalPages; i++) {
    buttons.push(i);
  }

  const btnStyle = (active) => ({
    margin: "0 4px",
    padding: "6px 10px",
    border: active ? "1px solid #007bff" : "1px solid #ddd",
    background: active ? "#007bff" : "#fff",
    color: active ? "#fff" : "#000",
    borderRadius: 4,
    cursor: "pointer",
  });

  return (
    <div
      style={{
        marginTop: 16,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          justifyContent: "center",
          flex: 1,
        }}
      >
        <button
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
        >
          ← Previous Page
        </button>

        {buttons.map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            style={btnStyle(page === currentPage)}
          >
            {page}
          </button>
        ))}

        <button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
        >
          Next Page →
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <label>Hiển thị</label>
        <select
          value={itemsPerPage}
          onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
        >
          {itemsPerPageOptions.map((option) => (
            <option key={option} value={option}>
              {option}/trang
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

/* ---------- Main component ---------- */

// Mỗi hàng sản phẩm được tách riêng để React không render lại khi không cần
const ProductRow = React.memo(
  function ProductRow({ product }) {
    return (
      <tr style={{ borderBottom: "1px solid #f0f0f0", height: 90 }}>
        <td style={{ padding: 10, textAlign: "center", width: 90 }}>
          <img
            src={product.thumbnail}
            alt={product.title}
            loading="lazy"
            style={{
              width: 64,
              height: 64,
              objectFit: "cover",
              borderRadius: 8,
              display: "block",
            }}
          />
        </td>

        <td style={{ padding: 10, textAlign: "left", width: 360 }}>
          <div style={{ fontWeight: 600 }}>{product.title}</div>
          <div style={{ color: "#777", fontSize: 13 }}>{product.category}</div>
        </td>

        <td style={{ padding: 10, width: 200 }}>{product.brand}</td>

        <td
          style={{
            padding: 10,
            textAlign: "center",
            width: 120,
            fontWeight: 600,
          }}
        >
          ${product.price}
        </td>

        <td style={{ padding: 10, textAlign: "center", width: 100 }}>
          {product.stock}
        </td>

        <td style={{ padding: 10, textAlign: "center", width: 120 }}>
          {product.rating} ⭐
        </td>
      </tr>
    );
  },
  // 👇 phần này cực quan trọng: giúp React không render lại nếu cùng id
  (prevProps, nextProps) => {
    const a = prevProps.product;
    const b = nextProps.product;
    return (
      a.id === b.id &&
      a.title === b.title &&
      a.price === b.price &&
      a.stock === b.stock &&
      a.rating === b.rating &&
      a.thumbnail === b.thumbnail &&
      a.brand === b.brand &&
      a.category === b.category
    );
  }
);

export default function ProductDashboard() {
  const [state, dispatch] = useReducer(reducer, initialState);

  /* ---------- Fetch data with AbortController ---------- */
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    dispatch({ type: "INIT_FETCH" });

    (async () => {
      try {
        const res = await fetch("https://dummyjson.com/products?limit=100", {
          signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const products = Array.isArray(json.products) ? json.products : [];
        const categories = Array.from(new Set(products.map((p) => p.category)));
        // Dispatch success
        dispatch({
          type: "FETCH_SUCCESS",
          payload: { data: products, categories },
        });
      } catch (err) {
        if (err.name === "AbortError") {
          // fetch aborted, ignore
          console.log("Fetch aborted");
          return;
        }
        console.error("Fetch error:", err);
        dispatch({
          type: "FETCH_ERROR",
          payload: err.message || "Không thể tải dữ liệu",
        });
      }
    })();

    return () => {
      controller.abort();
    };
  }, []);

  /* ---------- Callbacks (useCallback) ---------- */
  const handleSearchChange = useCallback((e) => {
    dispatch({ type: "SET_SEARCH", payload: e.target.value });
  }, []);

  const handleCategoryChange = useCallback((e) => {
    dispatch({ type: "SET_CATEGORY", payload: e.target.value });
  }, []);

  const handleSortClick = useCallback((field) => {
    dispatch({ type: "SET_SORT", payload: { field } });
  }, []);

  const handlePageChange = useCallback((page) => {
    dispatch({ type: "SET_PAGE", payload: page });
  }, []);

  const handleItemsPerPageChange = useCallback((n) => {
    dispatch({ type: "SET_ITEMS_PER_PAGE", payload: n });
  }, []);

  /* ---------- Memoized pipeline: filter -> sort -> paginate ---------- */
  const {
    data,
    search,
    category,
    sortField,
    sortOrder,
    currentPage,
    itemsPerPage,
    categories,
  } = state;

  // 1) Filtered result (memo)
  const filtered = useMemo(() => {
    if (!data || data.length === 0) return [];
    const lower = search.trim().toLowerCase();
    return data.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (lower && !p.title.toLowerCase().includes(lower)) return false;
      return true;
    });
  }, [data, search, category]);

  // 2) Sorted result (memo) — depends on filtered, sortField, sortOrder
  const sorted = useMemo(() => {
    if (!filtered) return [];
    if (!sortField || !sortOrder) return filtered; // 👈 reset về mặc định khi sortOrder = null
    const arr = [...filtered];
    arr.sort((a, b) => {
      const A = a[sortField];
      const B = b[sortField];
      // handle undefined
      if (A == null && B == null) return 0;
      if (A == null) return -1;
      if (B == null) return 1;

      // numeric compare if both numbers
      if (typeof A === "number" && typeof B === "number") {
        return sortOrder === "asc" ? A - B : B - A;
      }
      // otherwise string compare
      const sA = String(A).toLowerCase();
      const sB = String(B).toLowerCase();
      return sortOrder === "asc"
        ? sA.localeCompare(sB, undefined, { sensitivity: "base" })
        : sB.localeCompare(sA, undefined, { sensitivity: "base" });
    });
    return arr;
  }, [filtered, sortField, sortOrder]);

  // 3) Paginated result (memo) — depends on sorted, currentPage, itemsPerPage
  const paginated = useMemo(() => {
    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / itemsPerPage));
    const cp = Math.min(Math.max(1, currentPage), totalPages);
    const start = (cp - 1) * itemsPerPage;
    const pageItems = sorted.slice(start, start + itemsPerPage);
    return {
      total,
      totalPages,
      currentPage: cp,
      pageItems,
    };
    // dependencies
  }, [sorted, currentPage, itemsPerPage]);

  const deferredItems = useDeferredValue(paginated.pageItems);

  /* If currentPage is out of bounds after filtering/sorting, reset to 1 */
  useEffect(() => {
    if (paginated && paginated.currentPage !== state.currentPage) {
      // sync back corrected currentPage
      dispatch({ type: "SET_PAGE", payload: paginated.currentPage });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paginated.total, paginated.currentPage]);

  /* ---------- UI ---------- */

  // Loading skeleton
  /* ---------- UI ---------- */

  // Loading skeleton
  if (state.loading) {
    return (
      <div
        style={{
          padding: 0,
          margin: 0,
          fontFamily: "system-ui, Arial",
          minHeight: "100vh",
          background: "linear-gradient(to right bottom, #eaf3ff, #ffffff)",
          boxSizing: "border-box",
        }}
      >
        <h2>Loading...</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: 16,
            marginTop: 12,
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              style={{
                background: "#f6f6f6",
                padding: 12,
                borderRadius: 8,
                animation: "pulse 1.3s infinite",
              }}
            >
              <div
                style={{
                  height: 120,
                  background: "#e6e6e6",
                  borderRadius: 6,
                  marginBottom: 10,
                }}
              />
              <div
                style={{
                  height: 14,
                  background: "#e9e9e9",
                  width: "70%",
                  marginBottom: 8,
                  borderRadius: 6,
                }}
              />
              <div
                style={{
                  height: 12,
                  background: "#e9e9e9",
                  width: "50%",
                  borderRadius: 6,
                }}
              />
            </div>
          ))}
        </div>
        <style>{`@keyframes pulse {0%{opacity:1}50%{opacity:0.6}100%{opacity:1}}`}</style>
      </div>
    );
  }

  if (state.error) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Lỗi khi tải dữ liệu</h2>
        <pre style={{ color: "red" }}>{state.error}</pre>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        margin: 0,
        padding: "20px",
        fontFamily: "system-ui, Arial",
        background: "linear-gradient(to bottom right, #eef3ff, #ffffff)",
        boxSizing: "border-box",
      }}
    >
      <div
        className="dashboard-container"
        style={{ padding: "20px 0", marginTop: 0 }}
      >
        {/* Header */}
        <div
          className="dashboard-header"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 24px",
            borderRadius: "10px",
            backgroundColor: "#007bff",
            boxShadow: "0 3px 10px rgba(0, 0, 0, 0.1)",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "24px", color: "#fff" }}>
            Product Dashboard
          </h1>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={handleSearchChange}
              style={{
                padding: "8px 12px",
                border: "1px solid #ccc",
                borderRadius: "6px",
                fontSize: "14px",
                width: "300px",
              }}
            />

            <Select
              value={{ value: state.category, label: state.category }}
              onChange={(option) =>
                dispatch({ type: "SET_CATEGORY", payload: option.value })
              }
              options={categories.map((cat) => ({
                value: cat,
                label: cat === "all" ? "All" : cat,
              }))}
              isSearchable={false}
              styles={{
                control: (base) => ({
                  ...base,
                  backgroundColor: "#f9faff",
                  border: "1px solid #c5d0ff",
                  borderRadius: "8px",
                  boxShadow: "none",
                  fontSize: "14px",
                  width: "110px",
                  minHeight: "36px",
                  height: "36px",
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                  "&:hover": { borderColor: "#7da6ff" },
                }),

                singleValue: (base) => ({
                  ...base,
                  color: "#333",
                  lineHeight: "20px",
                }),

                menu: (base) => ({
                  ...base,
                  backgroundColor: "#fff",
                  border: "1px solid #c5d0ff",
                  borderTop: "none",
                  borderRadius: "0 0 8px 8px",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
                  marginTop: "0px",
                  paddingTop: 0,
                  zIndex: 9999,
                }),

                menuList: (base) => ({
                  ...base,
                  paddingTop: 0,
                  paddingBottom: 0,
                  marginTop: 0,
                  marginBottom: 0,
                }),

                option: (base, { isFocused, isSelected }) => ({
                  ...base,
                  backgroundColor: isSelected
                    ? "#007bff"
                    : isFocused
                    ? "#eef3ff"
                    : "#fff",
                  color: isSelected ? "#fff" : "#333",
                  cursor: "pointer",
                  fontSize: "14px",
                  padding: "8px 12px",
                  textAlign: "left",
                  justifyContent: "flex-start",
                }),
                singleValue: (base) => ({
                  ...base,
                  color: "#333",
                  textAlign: "left",
                }),
              }}
            />
          </div>
        </div>

        {/* Table */}
        <div
          className="table-wrapper"
          style={{
            marginTop: 14,
            overflowX: "auto",
            background: "#fff",
            borderRadius: 8,
            border: "1px solid #eee",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: 800,
              tableLayout: "fixed",
            }}
          >
            <TableHeader
              onSort={handleSortClick}
              sortField={state.sortField}
              sortOrder={state.sortOrder}
            />
            <tbody>
              {paginated.pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: 20, textAlign: "center" }}>
                    Không có sản phẩm
                  </td>
                </tr>
              ) : (
                deferredItems.map((p) => <ProductRow key={p.id} product={p} />)
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="pagination-container" style={{ marginTop: 12 }}>
          <Pagination
            totalPages={paginated.totalPages}
            currentPage={state.currentPage}
            onPageChange={handlePageChange}
            itemsPerPage={state.itemsPerPage}
            onItemsPerPageChange={handleItemsPerPageChange}
            itemsPerPageOptions={[10, 20, 30, 40]}
          />
        </div>
      </div>
    </div>
  );
}
