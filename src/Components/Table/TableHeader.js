function TableHeader({ onSort, sortField, sortOrder }) {
  const baseHeaderStyle = {
    padding: "14px 10px",
    borderBottom: "2px solid #d0def7",
    background: "linear-gradient(to bottom, #f7f9ff, #eef3ff)",
    color: "#333",
    fontWeight: 700,
    fontSize: 14,
    letterSpacing: "0.4px",
    textAlign: "center",
    textTransform: "uppercase",
    userSelect: "none",
    transition: "all 0.2s ease",
  };

  const hoverStyle = {
    background: "#e8f0ff",
    color: "#007bff",
  };

  const renderIcon = (field) => {
    if (sortField !== field || sortOrder === null)
      return <span style={{ opacity: 0.4 }}>↕</span>;
    return sortOrder === "asc" ? (
      <span style={{ color: "#007bff" }}>↑</span>
    ) : (
      <span style={{ color: "#007bff" }}>↓</span>
    );
  };

  const HeaderCell = ({ field, label }) => (
    <th
      onClick={() => field && onSort(field)}
      style={{
        ...baseHeaderStyle,
        cursor: field ? "pointer" : "default",
      }}
      onMouseEnter={(e) =>
        field && Object.assign(e.currentTarget.style, hoverStyle)
      }
      onMouseLeave={(e) =>
        Object.assign(e.currentTarget.style, {
          background: baseHeaderStyle.background,
          color: "#333",
        })
      }
    >
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 6,
        }}
      >
        <span>{label}</span>
        {field && renderIcon(field)}
      </div>
    </th>
  );

  return (
    <thead>
      <tr>
        <HeaderCell label="Photo" />
        <HeaderCell field="title" label="Title" />
        <HeaderCell field="brand" label="Brand" />
        <HeaderCell field="price" label="Price" />
        <HeaderCell field="stock" label="Stock" />
        <HeaderCell field="rating" label="Rating" />
      </tr>
    </thead>
  );
}

export default TableHeader;
