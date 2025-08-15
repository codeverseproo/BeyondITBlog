// components/LazySegmentTree.js
import React, { useEffect, useState } from "react";

export default function LazySegmentTree(props) {
  const [SegTree, setSegTree] = useState(null);

  useEffect(() => {
    import(/* webpackIgnore: true */ "https://cdn.jsdelivr.net/npm/algoviz/dist/algoviz.segment.mjs")
      .then((mod) => setSegTree(() => mod.default))
      .catch(console.error);
  }, []);

  if (!SegTree) return <div>Loading Segment Tree visualizer...</div>;
  return <SegTree {...props} />;
}
