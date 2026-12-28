import * as React from "react";
import Layout from "../components/Layout/Layout";
import Gallery from "../components/Gallery/Gallery";
import Seo from "../components/Seo/Seo";

type IndexPageProps = { pageContext: { photos: string[] } };

// The photo order is picked at build time, see gatsby-node.ts
const IndexPage = ({ pageContext }: IndexPageProps) => {
  return (
    <Layout>
      <Gallery images={pageContext.photos} />
    </Layout>
  );
};

export const Head = () => <Seo title="Home" description="Home" />;

export default IndexPage;
