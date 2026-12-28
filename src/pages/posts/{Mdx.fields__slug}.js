import * as React from "react";
import { graphql } from "gatsby";

import Layout from "../../components/Layout/Layout";
import Seo from "../../components/Seo/Seo";

const PostPage = ({ data, children }) => {
  const post = data.mdx;

  return (
    <Layout>
      <article>
        <h1>{post.frontmatter.title}</h1>
        {children}
      </article>
    </Layout>
  );
};

export const query = graphql`
  query PostById($id: String) {
    mdx(id: { eq: $id }) {
      frontmatter {
        title
      }
    }
  }
`;

export const Head = ({ data }) => <Seo title={data.mdx.frontmatter.title} />;

export default PostPage;
