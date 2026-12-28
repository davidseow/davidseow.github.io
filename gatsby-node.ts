import path from "path";
import type { GatsbyNode } from "gatsby";

const pagesDir = path.resolve("src/pages");

// gatsby-plugin-mdx v4+ no longer adds a `slug` to Mdx nodes, so derive it from
// the file location, e.g. src/pages/posts/initial.mdx -> posts/initial
export const onCreateNode: GatsbyNode["onCreateNode"] = ({
  node,
  actions,
  getNode,
}) => {
  if (node.internal.type !== "Mdx" || !node.parent) return;

  const { absolutePath } = getNode(node.parent) as unknown as {
    absolutePath: string;
  };
  const { dir, name } = path.parse(path.relative(pagesDir, absolutePath));

  actions.createNodeField({
    node,
    name: "slug",
    value: path.posix.join(dir, name),
  });
};
