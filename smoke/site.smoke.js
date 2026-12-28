// Checks the generated site in ./public. Run `npm run build` first.
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const postsDir = path.join(root, "src/pages/posts");

const loadPage = (route) =>
  new DOMParser().parseFromString(
    fs.readFileSync(path.join(publicDir, route, "index.html"), "utf8"),
    "text/html"
  );

const posts = fs
  .readdirSync(postsDir)
  .filter((file) => file.endsWith(".mdx"))
  .map((file) => {
    const source = fs.readFileSync(path.join(postsDir, file), "utf8");
    const [, frontmatter, body] = source.split(/^---$/m);
    return {
      name: path.basename(file, ".mdx"),
      title: frontmatter.match(/^title: (.*)$/m)[1],
      links: Array.from(body.matchAll(/\]\((https?:[^)]+)\)/g), (m) => m[1]),
      paragraphs: body.trim().split(/\n\n+/).length,
    };
  });

describe("Homepage", () => {
  const page = loadPage("/");

  it("should render the gallery with photos that exist", () => {
    const sources = Array.from(page.querySelectorAll("main .gallery img")).map(
      (img) => img.getAttribute("src")
    );
    const photos = fs
      .readdirSync(path.join(root, "static/photos"))
      .filter((file) => file.endsWith(".jpg"))
      .map((file) => `/photos/${file}`);

    expect(sources.sort()).toEqual(photos.sort());
    sources.forEach((src) =>
      expect(fs.existsSync(path.join(publicDir, src))).toBe(true)
    );
  });

  it("should give the browser the same photo order as the HTML", () => {
    const { result } = JSON.parse(
      fs.readFileSync(
        path.join(publicDir, "page-data/index/page-data.json"),
        "utf8"
      )
    );
    const sources = Array.from(page.querySelectorAll("main .gallery img")).map(
      (img) => img.getAttribute("src")
    );

    expect(sources).toEqual(result.pageContext.photos);
  });

  it("should have a title", () => {
    expect(page.title).toBe("Home | David Seow - Software testing");
  });
});

describe("Posts listing", () => {
  const page = loadPage("/posts");

  it("should list every post, linking to a page that exists", () => {
    const listed = Array.from(page.querySelectorAll("main .posts"));

    expect(
      listed.map((post) => post.querySelector("h2").textContent).sort()
    ).toEqual(posts.map(({ title }) => title).sort());
    listed.forEach((post) => {
      const title = post.querySelector("h2").textContent;
      const target = loadPage(post.querySelector("a").getAttribute("href"));
      expect(target.querySelector("article h1").textContent).toBe(title);
      expect(post.querySelector("small").textContent).toMatch(
        /^\d{1,2} [A-Z][a-z]+ \d{4}$/
      );
    });
  });

  it("should list the newest post first", () => {
    const dates = Array.from(page.querySelectorAll("main .posts small")).map(
      (date) => Date.parse(date.textContent)
    );

    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });
});

describe.each(posts)(
  "Blog post: $name",
  ({ name, title, links, paragraphs }) => {
    const expectBody = (container) => {
      const hrefs = Array.from(container.querySelectorAll("a")).map((a) =>
        a.getAttribute("href")
      );
      expect(hrefs).toEqual(expect.arrayContaining(links));
      expect(container.querySelectorAll("p, ul").length).toBe(paragraphs);
    };

    it("should render the post inside the site layout", () => {
      const page = loadPage(`/posts/posts/${name}`);

      expect(page.title).toBe(`${title} | David Seow - Software testing`);
      expect(page.querySelector("nav")).not.toBeNull();
      expect(page.querySelector("main article h1").textContent).toBe(title);
      expectBody(page.querySelector("main article"));
    });

    it("should keep serving the post at its direct url", () => {
      expectBody(loadPage(`/posts/${name}`).querySelector("#___gatsby"));
    });
  }
);

describe("404", () => {
  it("should render the not found page", () => {
    expect(loadPage("/404").querySelector("main").textContent).toContain(
      "Page not found"
    );
    expect(fs.existsSync(path.join(publicDir, "404.html"))).toBe(true);
  });
});

describe("Footer", () => {
  it("should show the year the site was built", () => {
    const { mtime } = fs.statSync(path.join(publicDir, "index.html"));

    expect(loadPage("/").querySelector("footer").textContent).toBe(
      `© David Seow ${mtime.getUTCFullYear()}`
    );
  });
});

describe("Sitemap", () => {
  it("should be published at the submitted url and include the posts", () => {
    const read = (file) =>
      fs.readFileSync(path.join(publicDir, "sitemap", file), "utf8");

    expect(read("sitemap-index.xml")).toContain("/sitemap/sitemap-0.xml");
    posts.forEach(({ name }) =>
      expect(read("sitemap-0.xml")).toContain(`/posts/posts/${name}/`)
    );
  });
});
