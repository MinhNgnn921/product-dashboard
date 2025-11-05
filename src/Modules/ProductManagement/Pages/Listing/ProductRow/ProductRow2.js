import React from "react";

import ImageComponent from "../../../../../Components/ImageComponent";

const ProductRow = React.memo(
  function ProductRow({ product, imageCache, imageSrcCache }) {
    const cachedSrc = React.useMemo(() => {
      if (imageSrcCache.current[product.id]) {
        return imageSrcCache.current[product.id];
      }

      if (imageCache.current.has(product.thumbnail))
        return imageCache.current.get(product.thumbnail).src;

      imageSrcCache.current[product.id] = product.thumbnail;
      return product.thumbnail;
    }, [product.id, product.thumbnail]);

    return (
      <tr
        style={{
          borderBottom: "1px solid #f0f0f0",
          height: 90,
          transition: "background 0.25s ease, box-shadow 0.25s ease",
          cursor: "pointer",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "#f8faff";
          e.currentTarget.style.boxShadow = "inset 0 0 4px rgba(0,0,0,0.05)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        {/* PHOTO */}
        <td
          style={{
            padding: 10,
            textAlign: "center",
            width: 90,
            verticalAlign: "middle",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "90px",
            }}
          >
            <ImageComponent
              srcImage={product.thumbnail}
              alt={product.title}
              width={80}
              height={80}
            />
          </div>
        </td>

        {/* TITLE + CATEGORY */}
        <td
          style={{
            padding: "10px 14px",
            textAlign: "left",
            width: 360,
            verticalAlign: "middle",
          }}
        >
          <div
            style={{
              fontWeight: 600,
              fontSize: 15,
              color: "#222",
              lineHeight: 1.3,
            }}
          >
            {product.title}
          </div>
          <div
            style={{
              color: "#777",
              fontSize: 13,
              marginTop: 2,
              textTransform: "capitalize",
            }}
          >
            {product.category}
          </div>
        </td>

        {/* BRAND */}
        <td
          style={{
            padding: 10,
            width: 200,
            textAlign: "center",
            color: "#444",
            fontSize: 14,
            verticalAlign: "middle",
          }}
        >
          {product.brand}
        </td>

        {/* PRICE */}
        <td
          style={{
            padding: 10,
            textAlign: "center",
            width: 120,
            fontWeight: 600,
            fontSize: 15,
            color: "#007bff",
            verticalAlign: "middle",
          }}
        >
          ${product.price}
        </td>

        {/* STOCK */}
        <td
          style={{
            padding: 10,
            textAlign: "center",
            width: 100,
            fontWeight: 500,
            color: product.stock < 20 ? "#ff4d4d" : "#28a745", // cảnh báo nếu ít hàng
            verticalAlign: "middle",
          }}
        >
          {product.stock}
        </td>

        {/* RATING */}
        <td
          style={{
            padding: 10,
            textAlign: "center",
            width: 120,
            fontWeight: 600,
            color:
              product.rating >= 4.5
                ? "#28a745"
                : product.rating >= 3
                ? "#ffb400"
                : "#ff4d4d",
            verticalAlign: "middle",
          }}
        >
          {product.rating} ⭐️
        </td>
      </tr>
    );
  },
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

export default ProductRow;
