// Runs the built pages' JavaScript, which reading the HTML alone cannot check: a
// page can be generated correctly and still go blank once React starts.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { after, before, it } = require("node:test");
const { JSDOM, VirtualConsole } = require("jsdom");

const publicDir = path.resolve(__dirname, "../public");
let server;
let origin;
let staleData = false;

before(async () => {
  server = http.createServer((req, res) => {
    let file = path.join(
      publicDir,
      new URL(req.url, "http://localhost").pathname
    );
    if (file.endsWith(path.sep)) file = path.join(file, "index.html");
    fs.readFile(file, (error, content) => {
      if (staleData && file.endsWith("page-data.json"))
        content = JSON.stringify({
          ...JSON.parse(content),
          staticQueryHashes: [],
        });
      res.writeHead(error ? 404 : 200, {
        "Content-Type": file.endsWith(".html") ? "text/html" : "",
      });
      res.end(error ? "" : content);
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const openPage = async (route) => {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("error", (...args) => errors.push(args.join(" ")));
  virtualConsole.on("jsdomError", (error) => {
    // Browser features jsdom lacks, and analytics.js, which is not loaded here
    if (!/Not implemented|Could not load/.test(error.message))
      errors.push(error.message);
  });
  const { window } = await JSDOM.fromURL(origin + route, {
    pretendToBeVisual: true,
    resources: "usable",
    runScripts: "dangerously",
    virtualConsole,
    beforeParse: (win) => {
      win.fetch = fetch;
      win.scrollTo = () => {};
    },
  });

  // React marks the root once it has taken over the generated HTML
  const root = window.document.getElementById("___gatsby");
  const started = () =>
    Object.keys(root).some((key) => key.startsWith("__reactContainer"));
  const deadline = Date.now() + 5000;
  while (!started() && Date.now() < deadline)
    await new Promise((resolve) => setTimeout(resolve, 20));
  assert.ok(started(), `React did not start: ${errors}`);
  await new Promise((resolve) => setTimeout(resolve, 300));
  return { window, document: window.document, errors };
};

const routes = [
  ["/", ".gallery img"],
  ["/posts/", ".posts h2"],
  ["/posts/posts/initial/", "article h1"],
  ["/posts/initial/", "p"],
];

// GitHub Pages caches files for 10 minutes, so just after a deploy a visitor can
// get new code with page data that does not list a newly added static query.
for (const stale of [false, true]) {
  for (const [route, content] of routes) {
    it(`keeps ${route} displayed with ${stale ? "stale" : "current"} page data`, async () => {
      staleData = stale;
      const { window, document, errors } = await openPage(route);
      const displayed = document.querySelectorAll(content).length;
      const footer = document.querySelector("footer")?.textContent;
      window.close();

      if (!stale) assert.deepEqual(errors, []);
      assert.notEqual(displayed, 0, `no "${content}" on the page`);
      if (route !== "/posts/initial/")
        assert.equal(footer, `© David Seow ${new Date().getFullYear()}`);
    });
  }
}
