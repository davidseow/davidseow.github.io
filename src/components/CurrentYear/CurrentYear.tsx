import React, { useEffect, useState } from "react";

// Start from the build year (set in gatsby-config.ts) so the first render matches
// the generated HTML, then switch to the visitor's year in case the site was last
// built in an earlier one.
//
// Not a static query: those load separately, and just after a deploy a cached
// copy without the result would leave the whole page blank.
const CurrentYear = () => {
  const [year, setYear] = useState(process.env.GATSBY_BUILD_YEAR);

  useEffect(() => setYear(String(new Date().getFullYear())), []);

  return <>{year}</>;
};

export default CurrentYear;
