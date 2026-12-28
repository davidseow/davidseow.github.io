import React from "react";
import { render, screen } from "@testing-library/react";
import { useStaticQuery } from "gatsby";
import fs from "fs";
import path from "path";

import IndexPage from "../pages/index";
import PostsPage from "../pages/posts/index";
import photos from "../lib/photos";

const photosDir = path.resolve(__dirname, "../../static/photos");

beforeEach(() => {
  (useStaticQuery as jest.Mock).mockReturnValue({
    site: { buildTime: "2026" },
  });
});

describe("Homepage", () => {
  it("should display every photo in the gallery", () => {
    const { container } = render(<IndexPage pageContext={{ photos }} />);
    const shown = Array.from(container.querySelectorAll(".gallery img")).map(
      (img) => path.basename(img.getAttribute("src") as string)
    );

    expect(shown.sort()).toEqual(
      fs
        .readdirSync(photosDir)
        .filter((file) => file.endsWith(".jpg"))
        .sort()
    );
  });

  it("should display the navigation", () => {
    render(<IndexPage pageContext={{ photos }} />);

    expect(screen.getByText("Home")).toHaveAttribute("href", "/");
    expect(screen.getByText("Posts")).toHaveAttribute("href", "/posts");
  });
});

describe("Posts page", () => {
  it("should list the title and date of each post", () => {
    const nodes = ["first", "second"].map((name) => ({
      fields: { slug: `posts/${name}` },
      frontmatter: { title: `Title ${name}`, date: `Date ${name}` },
    }));
    render(<PostsPage data={{ allMdx: { nodes } }} />);

    nodes.forEach(({ fields, frontmatter }) => {
      expect(screen.getByText(frontmatter.title).closest("a")).toHaveAttribute(
        "href",
        fields.slug
      );
      expect(screen.getByText(frontmatter.date)).toBeInTheDocument();
    });
  });
});
