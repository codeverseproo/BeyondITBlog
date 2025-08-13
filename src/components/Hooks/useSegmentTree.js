// /hooks/useSegmentTree.js
import { useState, useCallback } from 'react';

export function useSegmentTree(arr, maxSize) {
  const [nodes, setNodes] = useState([]);
  const [highlighted, setHighlighted] = useState(new Set());

  const build = useCallback(() => {
    const n = arr.length;
    if (n === 0 || n > maxSize) return;

    const tree = [];
    function dfs(idx, lo, hi) {
      if (lo > hi) return 0;
      if (lo === hi) {
        tree.push({ id: idx, lo, hi, value: arr[lo] });
        return arr[lo];
      }
      const mid = Math.floor((lo + hi) / 2);
      const leftSum = dfs(2 * idx + 1, lo, mid);
      const rightSum = dfs(2 * idx + 2, mid + 1, hi);
      tree.push({ id: idx, lo, hi, value: leftSum + rightSum });
      return leftSum + rightSum;
    }

    dfs(0, 0, n - 1);
    setNodes(tree);
    setHighlighted(new Set());
  }, [arr.join(','), maxSize]);

  const query = useCallback((l, r) => {
    const results = [];
    function dfs(idx, lo, hi) {
      if (r < lo || hi < l) return 0;
      results.push(idx);
      if (l <= lo && hi <= r) return nodes.find(n => n.id === idx).value;
      const mid = Math.floor((lo + hi) / 2);
      return dfs(2 * idx + 1, lo, mid) + dfs(2 * idx + 2, mid + 1, hi);
    }
    const sum = dfs(0, 0, arr.length - 1);
    setHighlighted(new Set(results.slice(-200))); // cap highlight queue
    return sum;
  }, [arr.length, nodes]);

  const update = useCallback((i, newVal) => {
    const old = arr[i];
    const diff = newVal - old;
    arr[i] = newVal;
    const results = [];
    function dfs(idx, lo, hi) {
      if (i < lo || i > hi) return;
      results.push(idx);
      nodes.find(n => n.id === idx).value += diff;
      if (lo === hi) return;
      const mid = Math.floor((lo + hi) / 2);
      dfs(2 * idx + 1, lo, mid);
      dfs(2 * idx + 2, mid + 1, hi);
    }
    dfs(0, 0, arr.length - 1);
    setNodes([...nodes]);
    setHighlighted(new Set(results.slice(-200)));
  }, [arr, nodes]);

  return { nodes, highlighted, build, query, update };
}
