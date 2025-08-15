// components/LazyFenwickTree.js
import React, { useEffect, useState } from "react";

export default function LazyFenwickTree(props) {
  const [FenwickTree, setFenwickTree] = useState(null);

  useEffect(() => {
    import(/* webpackIgnore: true */ "https://cdn.jsdelivr.net/npm/algoviz/dist/algoviz.fenwick.mjs")
      .then((mod) => setFenwickTree(() => mod.default))
      .catch(console.error);
  }, []);

  if (!FenwickTree) return <div>Loading Fenwick Tree visualizer...</div>;
  return <FenwickTree {...props} />;
}
