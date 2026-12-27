import React, { memo } from 'react';

/** Shown only if a page is still downloading when someone clicks to it: a glass of rising fizz. */
const Loader: React.FC = memo(() => (
  <div className="loader" role="status" aria-label="Loading">
    <div>{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ animationDelay: `${i * -0.26}s` }} />)}</div>
  </div>
));

export default Loader;
