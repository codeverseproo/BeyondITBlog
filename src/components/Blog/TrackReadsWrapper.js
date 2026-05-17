'use client';

import { useTrackRead } from './SessionReadCounter';

const TrackReadsWrapper = ({ slug, children }) => {
  useTrackRead(slug);
  return children;
};

export default TrackReadsWrapper;