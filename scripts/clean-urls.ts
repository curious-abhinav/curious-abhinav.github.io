// Quarto post-render step: make canonical/og:url tags and sitemap.xml use the
// same address for a page ("/posts/x/", not "/posts/x/index.html"), so Google
// does not see two URLs for it.
const out = Deno.env.get("QUARTO_PROJECT_OUTPUT_DIR") ?? "docs";

function rewrite(path: string, fix: (s: string) => string) {
  const before = Deno.readTextFileSync(path);
  const after = fix(before);
  if (after !== before) Deno.writeTextFileSync(path, after);
}

function walk(dir: string) {
  for (const entry of Deno.readDirSync(dir)) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory) {
      if (entry.name !== "site_libs") walk(path);
    } else if (entry.name.endsWith(".html")) {
      rewrite(path, (s) =>
        s.replace(
          /<(?:link|meta)\b[^>]*(?:rel="canonical"|property="og:url")[^>]*>/g,
          (tag) => tag.replace("/index.html\"", "/\""),
        ));
    } else if (entry.name === "sitemap.xml") {
      rewrite(path, (s) => s.replaceAll("/index.html</loc>", "/</loc>"));
    }
  }
}

walk(out);
