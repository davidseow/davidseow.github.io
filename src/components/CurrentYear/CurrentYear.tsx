import React, { useEffect, useState } from "react";
import { graphql, useStaticQuery } from "gatsby";

// Start from the build year so the first render matches the generated HTML, then
// switch to the visitor's year in case the site was last built in an earlier one.
const CurrentYear = () => {
  const { site } = useStaticQuery(graphql`
    {
      site {
        buildTime(formatString: "YYYY")
      }
    }
  `);
  const [year, setYear] = useState<string>(site.buildTime);

  useEffect(() => setYear(String(new Date().getFullYear())), []);

  return <>{year}</>;
};

export default CurrentYear;
