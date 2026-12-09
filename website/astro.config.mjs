import fs from 'node:fs';
import {defineConfig} from 'astro/config';
import {unified} from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import csp from './plugins/csp.mjs';
import rehypeFaqSchema from './plugins/rehype-faq-schema.mjs';

// https://astro.build/config
export default defineConfig({
    site: 'https://fastcsv.org',
    markdown: {
        processor: unified({
            rehypePlugins: [rehypeFaqSchema],
        }),
    },
    integrations: [
        // Listed here, Starlight leaves out its own sitemap; the legal page has noindex and so stays out of it
        sitemap({filter: (page) => new URL(page).pathname !== '/legal/'}),
        starlight({
            // src/content/docs/404.md is rendered by the regular [...slug] route; Starlight's own 404 route
            // would render the same entry and causes a route conflict warning
            disable404Route: true,
            plugins: [starlightLinksValidator()],
            title: 'FastCSV',
            defaultLocale: 'en',
            description: 'The lightning-fast, dependency-free CSV library for Java that adheres to RFC standards.',
            logo: {
                src: './src/assets/fastcsv.svg',
                alt: 'FastCSV',
                replacesTitle: true,
            },
            editLink: {
                baseUrl: 'https://github.com/osiegmar/FastCSV/edit/main/website/'
            },
            social: [
                { icon: 'github', label: 'GitHub', href: 'https://github.com/osiegmar/FastCSV' },
            ],
            sidebar: [
                {
                    label: 'Welcome',
                    link: '/'
                },
                {
                    label: 'Guides',
                    items: [{autogenerate: {directory: 'guides', collapsed: true}}],
                },
                {
                    label: 'Architecture & design',
                    items: [{autogenerate: {directory: 'architecture'}}],
                },
                {
                    label: 'FAQ',
                    link: '/faq/'
                },
                {
                    label: 'Glossary',
                    link: '/glossary/'
                },
                {
                    label: 'Other libraries',
                    link: '/other-libraries/'
                },
                {
                    label: 'Further reading',
                    items: [
                        {
                            label: 'Javadoc',
                            link: 'https://javadoc.io/doc/de.siegmar/fastcsv/',
                            attrs: {target: '_blank', style: 'font-style: italic'},
                        },
                        {
                            label: 'Maven Repository',
                            link: 'https://central.sonatype.com/artifact/de.siegmar/fastcsv',
                            attrs: {target: '_blank', style: 'font-style: italic'},
                        },
                        {
                            label: 'Changelog',
                            link: 'https://github.com/osiegmar/FastCSV/blob/main/CHANGELOG.md',
                            attrs: {target: '_blank', style: 'font-style: italic'},
                        },
                        {
                            label: 'License',
                            link: 'https://github.com/osiegmar/FastCSV/blob/main/LICENSE',
                            attrs: {target: '_blank', style: 'font-style: italic'},
                        },
                        {
                            label: 'Legal notice & privacy',
                            link: '/legal/',
                        }
                    ]
                },
            ],
            head: [
                {
                    tag: 'link',
                    attrs: {
                        rel: 'icon',
                        href: '/favicon.ico',
                        sizes: '48x48',
                    },
                },
                {
                    tag: 'link',
                    attrs: {
                        rel: 'apple-touch-icon' ,
                        sizes: '180x180' ,
                        href: '/apple-touch-icon.png'
                    },
                },
                {
                    tag: 'meta',
                    attrs: {
                        property: 'og:image',
                        content: 'https://fastcsv.org/fastcsv-og.png'
                    },
                },
                {
                    tag: 'meta',
                    attrs: {
                        property: 'og:image:alt',
                        content: 'FastCSV – Fast, lightweight CSV library for Java'
                    },
                },
                {
                    tag: 'script',
                    attrs: {
                        type: 'application/ld+json',
                    },
                    content: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'SoftwareSourceCode',
                        'name': 'FastCSV',
                        'description': 'Fast, lightweight, and easy to use — the production-proven CSV library for Java. RFC 4180 compliant with zero runtime dependencies.',
                        'url': 'https://fastcsv.org',
                        'codeRepository': 'https://github.com/osiegmar/FastCSV',
                        'programmingLanguage': 'Java',
                        'license': 'https://opensource.org/licenses/MIT',
                        'runtimePlatform': 'Java 17+',
                    }),
                },
                {
                    tag: 'script',
                    attrs: {
                        src: 'https://plausible.io/js/pa-Qud0x2AyRvZLwCR2FLK77.js',
                        async: true
                    },
                },
                {
                    tag: 'script',
                    content: 'window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};plausible.init();'
                },
            ],
            expressiveCode: {
                shiki: {
                    langs: [
                        JSON.parse(fs.readFileSync('./grammars/ABNF.tmLanguage.json', 'utf-8'))
                    ],
                },
            },
        }),
        csp(),
    ]
});
