// /hooks/useFenwickTree.js
import { useState, useEffect, useCallback } from 'react';

export function useFenwickTree(arr, maxSize) {
  const [tree, setTree] = useState([]);
  const [highlighted, setHighlighted] = useState(new Set());

  const build = useCallback(() => {
    const n = arr.length;
    if (n === 0 || n > maxSize) return;
    const bit = Array(n + 1).fill(0);
    arr.forEach((val, i) => {
      let idx = i + 1;
      while (idx <= n) {
        bit[idx] += val;
        idx += idx & -idx;
      }
    });
    setTree(bit);
    setHighlighted(new Set());
  }, [arr.join(','), maxSize]);

  const prefixSum = useCallback(i => {
    const visited = [];
    let sum = 0, idx = i + 1;
    while (idx > 0) {
      visited.push(idx);
      sum += tree[idx];
      idx -= idx & -idx;
    }
    setHighlighted(new Set(visited.slice(-200)));
    return sum;
  }, [tree]);

  const rangeQuery = useCallback((l, r) => {
    return prefixSum(r) - prefixSum(l - 1);
  }, [prefixSum]);

  const update = useCallback((i, newVal) => {
    const diff = newVal - arr[i];
    arr[i] = newVal;
    const visited = [];
    let idx = i + 1;
    while (idx <= arr.length) {
      bit[idx] += diff;
      visited.push(idx);
      idx += idx & -idx;
    }
    setTree([...bit]);
    setHighlighted(new Set(visited.slice(-200)));
  }, [arr]);

  return { tree, highlighted, build, rangeQuery, update };
}
