import * as React from "react";
import { graphql, Link } from "gatsby";

import Layout from "../../components/Layout/Layout";
import Seo from "../../components/Seo/Seo";

const PostsPage = ({ data }) => {
  const posts = data.allMdx.nodes;

  return (
    <Layout {...posts}>
      {posts.map((post) => {
        return (
          <>
            <div key={post.fields.slug} className="posts">
              <Link to={post.fields.slug}>
                <h2>{post.frontmatter.title}</h2>
              </Link>
              <small>{post.frontmatter.date}</small>
            </div>
          </>
        );
      })}
    </Layout>
  );
};

export const pageQuery = graphql`
  {
    allMdx(sort: { frontmatter: { date: DESC } }) {
      nodes {
        frontmatter {
          title
          date(formatString: "D MMMM YYYY")
        }
        fields {
          slug
        }
      }
    }
  }
`;

export const Head = () => <Seo title="Posts" description="Post listing" />;

export default PostsPage;
