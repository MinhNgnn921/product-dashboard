import React, { useEffect, useReducer } from "react";

const globalImageCache = new Map();

function reducer(state, action) {
  switch (action.type) {
    case "SET_SRC":
      return { ...state, src: action.payload, loading: false, error: null };
    case "SET_LOADING":
      return { ...state, loading: true, error: null };
    case "SET_ERROR":
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}

function ImageComponent({ srcImage, alt = "", width = 80, height = 80 }) {
  const [state, dispatch] = useReducer(reducer, {
    src: globalImageCache.has(srcImage) ? globalImageCache.get(srcImage) : null,
    loading: !globalImageCache.has(srcImage),
    error: null,
  });

  useEffect(() => {
    if (!srcImage) return;

    if (globalImageCache.has(srcImage)) {
      const cached = globalImageCache.get(srcImage);

      if (cached !== state.src) {
        dispatch({ type: "SET_SRC", payload: cached });
      }
      return;
    }

    dispatch({ type: "SET_LOADING" });

    let isMounted = true;
    fetch(srcImage)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        const objectUrl = URL.createObjectURL(blob);
        globalImageCache.set(srcImage, objectUrl);
        if (isMounted) {
          dispatch({ type: "SET_SRC", payload: objectUrl });
        }
      })
      .catch((err) => {
        console.error("❌ Lỗi tải ảnh:", err);
        if (isMounted)
          dispatch({ type: "SET_ERROR", payload: err.message || "Error" });
      });

    return () => {
      isMounted = false;
    };
  }, [srcImage]);

  const finalSrc = state.src || srcImage;

  return (
    <img
      src={finalSrc}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      style={{
        objectFit: "cover",
        borderRadius: 10,
        transition: "transform 0.2s ease-in-out, opacity 0.3s ease-in-out",
        opacity: state.src ? 1 : 0.8,
        background: "#f3f3f3",
        display: "block",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.2)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
    />
  );
}

export default React.memo(ImageComponent);
