import path from "path";
import type { GatsbyNode } from "gatsby";

import photos from "./src/lib/photos";
import shuffle from "./src/lib/shuffle";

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

// Shuffle the homepage photos once per build. Shuffling in the page itself gives
// the browser a different order from the generated HTML, and React then mixes
// the two, repeating some photos and hiding others.
export const onCreatePage: GatsbyNode["onCreatePage"] = ({ page, actions }) => {
  if (page.path !== "/" || page.context?.photos) return;

  actions.deletePage(page);
  actions.createPage({
    ...page,
    context: { ...page.context, photos: shuffle([...photos]) },
  });
};
