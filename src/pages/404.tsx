import * as React from "react";
import Layout from "../components/Layout/Layout";
import Seo from "../components/Seo/Seo";

const NotFoundPage = () => {
  return (
    <Layout>
      <div>Page not found</div>
    </Layout>
  );
};

export const Head = () => <Seo title="404" description="Page not found" />;

export default NotFoundPage;
