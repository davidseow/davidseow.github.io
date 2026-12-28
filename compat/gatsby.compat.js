// Catches dependency updates that install, build and pass the other tests but
// break Gatsby's tooling. Runs in plain Node, not Jest, so that packages are
// loaded the way Gatsby loads them.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createRequire } = require("node:module");
const { describe, it } = require("node:test");
const semver = require("semver");

const root = path.resolve(__dirname, "..");
const readPackage = (dir) =>
  JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
const installed = (name) => readPackage(path.join(root, "node_modules", name));

const project = readPackage(root);
const direct = Object.keys({
  ...project.dependencies,
  ...project.devDependencies,
}).map(installed);

const requireFromGatsby = createRequire(
  path.join(root, "node_modules/gatsby/package.json")
);
const gatsbyFile = (file) => path.join(root, "node_modules/gatsby/dist", file);

describe("supported versions", () => {
  for (const {
    name,
    engines,
    peerDependencies,
    peerDependenciesMeta,
  } of direct) {
    if (engines?.node) {
      it(`${name} supports the Node versions we use`, () => {
        assert.ok(
          semver.satisfies(process.version, engines.node),
          `running ${process.version}, needs ${engines.node}`
        );
        assert.ok(
          semver.subset(project.engines.node, engines.node),
          `package.json allows ${project.engines.node}, needs ${engines.node}`
        );
      });
    }

    for (const [peer, range] of Object.entries(peerDependencies ?? {})) {
      if (peerDependenciesMeta?.[peer]?.optional) continue;
      it(`${name} supports the installed ${peer}`, () => {
        const { version } = installed(peer);
        assert.ok(
          semver.satisfies(version, range, { includePrerelease: true }),
          `installed ${version}, needs ${range}`
        );
      });
    }
  }
});

// Overrides bypass the ranges their dependents ask for, and npm only warns about
// an unsupported Node version, so check every installed copy.
const overriddenNames = (overrides) =>
  Object.entries(overrides).flatMap(([key, value]) =>
    typeof value === "string"
      ? [key.replace(/(.)@.*$/, "$1")]
      : overriddenNames(value)
  );
const lockedPackages = Object.entries(
  JSON.parse(fs.readFileSync(path.join(root, "package-lock.json"), "utf8"))
    .packages
);

describe("overridden packages", () => {
  for (const name of new Set(overriddenNames(project.overrides))) {
    it(`${name} supports the Node versions we use`, () => {
      const copies = lockedPackages.filter(([dir]) =>
        dir.endsWith(`node_modules/${name}`)
      );
      assert.notEqual(copies.length, 0, "override is no longer needed");
      for (const [dir, { version, engines }] of copies) {
        assert.ok(
          semver.subset(project.engines.node, engines?.node ?? "*"),
          `${dir} ${version} needs ${engines?.node}, package.json allows ${project.engines.node}`
        );
      }
    });
  }

  it("cookie: Gatsby parses request cookies", () => {
    const { functionMiddlewares } = require(
      gatsbyFile("internal-plugins/functions/middleware.js")
    );
    const [setCookies] = functionMiddlewares({ getFunctions: () => [] });
    const req = { headers: { cookie: "a=1; b=two%20words" } };
    setCookies(req, {}, () => {});

    assert.deepEqual({ ...req.cookies }, { a: "1", b: "two words" });
  });

  it("path-to-regexp: Gatsby's server matches wildcard routes", async () => {
    const express = requireFromGatsby("express");
    const app = express();
    app.get("/api/*", (req, res) => res.json(req.params));
    app.get("/page/:id", (req, res) => res.json(req.params));
    const server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    const get = async (url) =>
      (await fetch(`http://127.0.0.1:${server.address().port}${url}`)).json();

    try {
      assert.deepEqual(await get("/api/some/path"), { 0: "some/path" });
      assert.deepEqual(await get("/page/7"), { id: "7" });
    } finally {
      server.close();
      server.closeAllConnections();
    }
  });

  it("path-to-regexp: Gatsby's url patterns match nested paths", () => {
    const pathToRegexp = requireFromGatsby("path-to-regexp");
    const { source } = pathToRegexp("https://example.com/images/*");

    assert.match("https://example.com/images/a/b.jpg", new RegExp(source));
    assert.doesNotMatch("https://example.com/other/b.jpg", new RegExp(source));
  });

  it("@graphql-tools/utils: Gatsby generates types from queries", async () => {
    const { buildSchema, parse } = requireFromGatsby("graphql");
    const { writeTypeScriptTypes } = require(
      gatsbyFile("utils/graphql-typegen/ts-codegen.js")
    );
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "typegen-"));
    const schema = buildSchema(`
      type Query { post(id: String): Post }
      type Post { title: String! }
    `);
    const [def] = parse(
      "query PostById($id: String) { post(id: $id) { title } }"
    ).definitions;
    const definitions = new Map([
      [
        "PostById",
        {
          name: "PostById",
          def,
          hash: 1,
          filePath: "a.js",
          isStaticQuery: false,
        },
      ],
    ]);

    try {
      await writeTypeScriptTypes(dir, schema, definitions, {
        typesOutputPath: "types.d.ts",
        documentSearchPaths: [],
      });
      const types = fs.readFileSync(path.join(dir, "types.d.ts"), "utf8");
      assert.match(types, /type PostByIdQuery = .*title: string/);
      assert.match(types, /type PostByIdQueryVariables/);
    } finally {
      fs.rmSync(dir, { recursive: true });
    }
  });

  it("immutable: the GraphQL compiler used by typegen optimises queries", () => {
    const { buildSchema, parse, print } = requireFromGatsby("graphql");
    const { optimizeDocuments } = requireFromGatsby(
      "@graphql-tools/relay-operation-optimizer"
    );
    const schema = buildSchema(
      "type Query { post: Post } type Post { title: String }"
    );
    const [document] = optimizeDocuments(schema, [
      parse("query Q { post { ...F } } fragment F on Post { title }"),
    ]);

    assert.match(print(document), /post \{\s+title/);
  });
});
