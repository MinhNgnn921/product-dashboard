import React, {
  useEffect,
  useReducer,
  useMemo,
  useCallback,
  useDeferredValue,
  useRef,
} from "react";
import "./ProductDashboard.css";
import Select from "react-select";
import reducer from "./Store/reducer";
import TableHeader from "./Components/Table/TableHeader";
import Pagination from "./Components/Table/Partition";
import ProductRow from "./Modules/ProductManagement/Pages/Listing/ProductRow/ProductRow2";
import "./Components/Table/Table";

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

export default function ProductDashboard() {
  const imageSrcCache = useRef({});
  const preloadImages = React.useCallback((products) => {
    if (!products || products.length === 0) return;

    products.forEach((p) => {
      const url = p.thumbnail;
      if (!imageCache.current.has(url)) {
        const img = new Image();
        img.src = url;
        img.decode?.().catch(() => {});
        imageCache.current.set(url, img);
        imageSrcCache.current[p.id] = url;
      }
    });
  }, []);

  const [state, dispatch] = useReducer(reducer, initialState);

  const imageCache = useRef(new Map());

  useEffect(() => {
    if (!state.data || state.data.length === 0) return;

    state.data.forEach((p) => {
      if (imageCache.current.has(p.thumbnail)) return;
      const img = new Image();
      img.src = p.thumbnail;
      imageCache.current.set(p.thumbnail, img);
    });
  }, [state.data]);

  const fetchData = useCallback(
    async (signal) => {
      dispatch({ type: "INIT_FETCH" });

      try {
        const opts = signal ? { signal } : {};
        const res = await fetch(
          "https://dummyjson.com/products?limit=100",
          opts
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();

        const products = Array.isArray(json.products) ? json.products : [];
        const categories = Array.from(new Set(products.map((p) => p.category)));

        dispatch({
          type: "FETCH_SUCCESS",
          payload: { data: products, categories },
        });
        preloadImages(products);
      } catch (err) {
        if (err && err.name === "AbortError") {
          console.log("Fetch aborted");
          return;
        }
        console.error("Fetch error:", err);
        dispatch({
          type: "FETCH_ERROR",
          payload: err?.message || "Không thể tải dữ liệu",
        });
      }
    },
    [dispatch]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchData]);

  const handleResetDashboard = useCallback(() => {
    dispatch({ type: "RESET" });
    fetchData();
  }, [dispatch, fetchData]);

  /* ---------- Callbacks (useCallback) ---------- */
  const handleSearchChange = useCallback((e) => {
    dispatch({ type: "SET_SEARCH", payload: e.target.value });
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

  const filtered = useMemo(() => {
    if (!data || data.length === 0) return [];
    const lower = search.trim().toLowerCase();
    return data.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (lower && !p.title.toLowerCase().includes(lower)) return false;
      return true;
    });
  }, [data, search, category]);

  const sorted = useMemo(() => {
    if (!filtered) return [];
    if (!sortField || !sortOrder) return filtered;
    const arr = [...filtered];
    arr.sort((a, b) => {
      const A = a[sortField];
      const B = b[sortField];
      if (A == null && B == null) return 0;
      if (A == null) return -1;
      if (B == null) return 1;

      if (typeof A === "number" && typeof B === "number") {
        return sortOrder === "asc" ? A - B : B - A;
      }
      const sA = String(A).toLowerCase();
      const sB = String(B).toLowerCase();
      return sortOrder === "asc"
        ? sA.localeCompare(sB, undefined, { sensitivity: "base" })
        : sB.localeCompare(sA, undefined, { sensitivity: "base" });
    });
    return arr;
  }, [filtered, sortField, sortOrder]);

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
  }, [sorted, currentPage, itemsPerPage]);

  const deferredItems = useDeferredValue(paginated.pageItems);

  useEffect(() => {
    if (paginated && paginated.currentPage !== state.currentPage) {
      dispatch({ type: "SET_PAGE", payload: paginated.currentPage });
    }
  }, [paginated.total, paginated.currentPage]);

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
          <h1
            onClick={handleResetDashboard}
            style={{
              margin: 0,
              fontSize: "24px",
              color: "#fff",
              cursor: "pointer",
              userSelect: "none",
              transition: "transform 0.2s ease",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.transform = "scale(1.05)")
            }
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            Product Dashboard
          </h1>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <input
              type="text"
              placeholder="Search..."
              value={state.search}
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
              value={{
                value: state.category,
                label:
                  state.category.charAt(0).toUpperCase() +
                  state.category.slice(1),
              }}
              onChange={(option) =>
                dispatch({ type: "SET_CATEGORY", payload: option.value })
              }
              options={categories.map((cat) => ({
                value: cat,
                label: cat.charAt(0).toUpperCase() + cat.slice(1),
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
                singleValue1: (base) => ({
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
                deferredItems.map((p) => (
                  <ProductRow
                    key={`product-${p.id}`}
                    product={p}
                    imageCache={imageCache}
                    imageSrcCache={imageSrcCache}
                  />
                ))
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
