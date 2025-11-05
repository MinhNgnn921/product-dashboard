import Select from "react-select";

function Pagination({
  totalPages,
  currentPage,
  onPageChange,
  itemsPerPage,
  onItemsPerPageChange,
  itemsPerPageOptions = [10, 20, 30, 40],
}) {
  if (totalPages === 0) return null;

  const maxVisible = 5;
  const groupStart =
    Math.floor((currentPage - 1) / maxVisible) * maxVisible + 1;
  const groupEnd = Math.min(groupStart + maxVisible - 1, totalPages);

  const visiblePages = [];
  for (let i = groupStart; i <= groupEnd; i++) {
    visiblePages.push(i);
  }

  const btnStyle = (active, disabled = false) => ({
    margin: "0 4px",
    padding: "6px 12px",
    border: active ? "1px solid #007bff" : "1px solid #ddd",
    background: active ? "#007bff" : "#fff",
    color: active ? "#fff" : "#000",
    borderRadius: 6,
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "all 0.2s ease",
    fontWeight: active ? "600" : "500",
    boxShadow: active
      ? "0 0 6px rgba(0,123,255,0.4)"
      : "0 1px 3px rgba(0,0,0,0.08)",
    opacity: disabled ? 0.5 : 1,
  });

  const btnHover = (e, active, disabled) => {
    if (active || disabled) return;
    e.currentTarget.style.background = "#e9f2ff";
    e.currentTarget.style.borderColor = "#80bdff";
  };

  const btnLeave = (e, active, disabled) => {
    if (active || disabled) return;
    e.currentTarget.style.background = "#fff";
    e.currentTarget.style.borderColor = "#ddd";
  };

  return (
    <div
      style={{
        marginTop: 16,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      {/* PAGINATION NÚT */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          flexWrap: "wrap",
          gap: 6,
        }}
      >
        {/* Previous */}
        <button
          key={`prev-${currentPage}`}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          style={btnStyle(false, currentPage === 1)}
          onMouseEnter={(e) => btnHover(e, false, currentPage === 1)}
          onMouseLeave={(e) => btnLeave(e, false, currentPage === 1)}
        >
          ← Previous
        </button>

        {/* Hiển thị các nút trang trong nhóm */}
        {visiblePages.map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            style={btnStyle(page === currentPage)}
            onMouseEnter={(e) => btnHover(e, page === currentPage, false)}
            onMouseLeave={(e) => btnLeave(e, page === currentPage, false)}
          >
            {page}
          </button>
        ))}

        {/* Next */}
        <button
          key={`next-${currentPage}`}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          style={btnStyle(false, currentPage === totalPages)}
          onMouseEnter={(e) => btnHover(e, false, currentPage === totalPages)}
          onMouseLeave={(e) => btnLeave(e, false, currentPage === totalPages)}
        >
          Next →
        </button>
      </div>

      {/* "Hiển thị X/trang" */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          justifyContent: "flex-end",
          fontSize: 14,
        }}
      >
        <div style={{ width: 140 }}>
          <Select
            value={{ value: itemsPerPage, label: `Hiển thị - ${itemsPerPage}` }}
            onChange={(option) => onItemsPerPageChange(Number(option.value))}
            options={itemsPerPageOptions.map((n) => ({
              value: n,
              label: `${n}/trang`,
            }))}
            isSearchable={false}
            menuPlacement="top"
            styles={{
              control: (base) => ({
                ...base,
                backgroundColor: "#f9faff",
                border: "1px solid #c5d0ff",
                borderRadius: "8px",
                boxShadow: "none",
                fontSize: "14px",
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
                fontWeight: 400,
              }),
              menu: (base) => ({
                ...base,
                backgroundColor: "#fff",
                border: "1px solid #c5d0ff",
                borderTop: "none",
                borderRadius: "8px 8px 0 0",
                boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
                marginTop: "0px",
                paddingTop: 0,
                zIndex: 9999,
              }),
              option: (base, { isFocused, isSelected }) => ({
                ...base,
                backgroundColor: isSelected
                  ? "#007bff"
                  : isFocused
                  ? "#eef3ff"
                  : "#fff",
                color: isSelected ? "#fff" : "#333",
                fontSize: "14px",
                padding: "8px 12px",
                cursor: "pointer",
              }),
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default Pagination;
