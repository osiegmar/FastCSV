import crypto from 'node:crypto';
import fs from 'node:fs/promises';

/**
 * Astro integration that adds one Content-Security-Policy header for all paths to the `/*` rule of the `_headers` file. Inline scripts
 * and styles (Starlight's and the `head` option's) are allowed by their hash, collected from the built pages. A header
 * covers the whole page, a meta tag only the code after it, and Astro's own CSP option hashes only code it bundles.
 */
export default function csp() {
    const hash = (code) => `'sha256-${crypto.createHash('sha256').update(code).digest('base64')}'`;
    const inlineCode = (page, tag) =>
        [...page.matchAll(new RegExp(`<${tag}(?![^>]*(?:\\bsrc=|ld\\+json))[^>]*>([^]*?)</${tag}>`, 'g'))].map((m) => hash(m[1]));

    return {
        name: 'csp',
        hooks: {
            'astro:build:done': async ({dir}) => {
                const hashes = {script: new Set(), style: new Set()};
                for (const file of await fs.readdir(dir, {recursive: true})) {
                    if (!file.endsWith('.html')) continue;
                    const page = await fs.readFile(new URL(file, dir), 'utf-8');
                    Object.keys(hashes).forEach((tag) => inlineCode(page, tag).forEach((h) => hashes[tag].add(h)));
                }
                const policy = [
                    "default-src 'self'",
                    // Pagefind compiles WebAssembly; Plausible is the web analytics script
                    `script-src 'self' https://plausible.io 'wasm-unsafe-eval' ${[...hashes.script].join(' ')}`,
                    `style-src 'self' ${[...hashes.style].join(' ')}`,
                    // The code blocks set token colors in style attributes
                    "style-src-attr 'unsafe-inline'",
                    "img-src 'self' data:",
                    "connect-src 'self' https://plausible.io",
                    "object-src 'none'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'",
                ].join('; ');
                // Into the existing rule for all paths; a second `/*` rule would replace the first one in wrangler dev
                const headers = await fs.readFile(new URL('_headers', dir), 'utf-8');
                await fs.writeFile(new URL('_headers', dir), headers.replace('\n/*\n', `\n/*\n  Content-Security-Policy: ${policy}\n`));
            },
        },
    };
}
