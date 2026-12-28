import type { GatsbyConfig } from "gatsby";

// Gatsby inlines GATSBY_* variables into the site code; used by the footer.
process.env.GATSBY_BUILD_YEAR = String(new Date().getUTCFullYear());

const config: GatsbyConfig = {
  siteMetadata: {
    title: `David Seow - Software testing`,
    siteUrl: `https://davidseow.github.io/`,
  },
  // More easily incorporate content into your pages through automatic TypeScript type generation and better GraphQL IntelliSense.
  // If you use VSCode you can also use the GraphQL plugin
  // Learn more at: https://gatsby.dev/graphql-typegen
  graphqlTypegen: true,
  plugins: [
    "gatsby-plugin-emotion",
    {
      resolve: "gatsby-plugin-google-analytics",
      options: {
        trackingId: "G-5ZTERDQNWV",
      },
    },
    "gatsby-plugin-image",
    {
      resolve: "gatsby-plugin-sitemap",
      options: {
        // The default moved to the site root in v6; keep the published url.
        output: "/sitemap",
      },
    },
    "gatsby-plugin-mdx",
    "gatsby-plugin-sharp",
    "gatsby-transformer-sharp",
    {
      resolve: "gatsby-source-filesystem",
      options: {
        name: "images",
        path: "./src/images/",
      },
      __key: "images",
    },
    {
      resolve: "gatsby-source-filesystem",
      options: {
        name: "pages",
        path: "./src/pages/",
      },
      __key: "pages",
    },
    {
      resolve: "gatsby-source-filesystem",
      options: {
        name: "posts",
        path: "./src/pages/posts/",
      },
      __key: "posts",
    },
  ],
};

export default config;
