import React from "react";
import { useStaticQuery, graphql } from "gatsby";

type SeoProps = { title: string; description?: string };

// Render from a page's `Head` export:
// https://www.gatsbyjs.com/docs/reference/built-in-components/gatsby-head/
const SEO = ({ title, description }: SeoProps) => {
  const { site } = useStaticQuery(graphql`
    {
      site {
        siteMetadata {
          description
          title
        }
      }
    }
  `);

  const metaDescription = description || site.siteMetadata.description;

  return (
    <>
      <html lang="en" />
      <title>{`${title} | ${site.siteMetadata.title}`}</title>
      <meta name="description" content={metaDescription} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:type" content="website" />
    </>
  );
};

export default SEO;
