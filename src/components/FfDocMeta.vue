<script setup lang="ts">
import {
    computed,
    h,
    nextTick,
    onMounted,
    onUnmounted,
    ref,
    useId,
    watch
} from 'vue';

import { useData, useIcon } from 'vitepress';
import { useLayout, VPIcon } from '../internal';
import { useCopy } from '../composables/copy';
import { resolveOption } from '../../node/options.js';
import { resolvePageActions, type Network } from '../../node/page-actions.js';
import { formatRelative } from '../composables/relativeTime';

import {
    format,
    useLabels,
    useThemeOptions
} from '../composables/options';

import type { DefaultTheme } from 'vitepress/theme';

const { page, frontmatter, lang } = useData();
const { sidebarGroups } = useLayout();
const options = useThemeOptions();
const labels = useLabels();

const meta = computed(() =>
    resolveOption(options.value.meta ?? true, frontmatter.value.docMeta === false)
);

// --------------------------------------------------------------------------------------------- //
// Section, read from the sidebar the site already declares
//
// The groups come from the default theme's own resolver, so multi-sidebar configs, per-group
// `base` prefixes and `sidebar: false` in the frontmatter are all already accounted for.
// --------------------------------------------------------------------------------------------- //

function normalize(path: string) {
    return path
        .replace(/^\//, '')
        .replace(/(index)?\.(md|html)$/, '')
        .replace(/\/$/, '');
}

function contains(items: DefaultTheme.SidebarItem[], path: string): boolean {
    return items.some(
        item =>
            (item.link && normalize(item.link) === path) || contains(item.items ?? [], path)
    );
}

const section = computed(() => {
    if (!meta.value || meta.value.section === false) {
        return null;
    }

    if (frontmatter.value.section) {
        return String(frontmatter.value.section);
    }

    const path = normalize(page.value.relativePath);

    return sidebarGroups.value.find(group => contains(group.items ?? [], path))?.text ?? null;
});

// --------------------------------------------------------------------------------------------- //
// Reading time, measured on the rendered page
// --------------------------------------------------------------------------------------------- //

const words = ref(0);

// Splitting the whole page is only worth it when the estimate can be shown.
const measured = computed(() => !!meta.value && meta.value.readingTime !== false);

function measure() {
    if (!measured.value) {
        words.value = 0;

        return;
    }

    words.value
        = document.querySelector('.vp-doc')?.textContent?.trim().split(/\s+/).filter(Boolean)
            .length ?? 0;
}

onMounted(() => nextTick(measure));

watch([
    () => page.value.relativePath,
    measured
], () => nextTick(measure));

const minutes = computed(() => {
    if (!meta.value || meta.value.readingTime === false || !words.value) {
        return null;
    }

    return Math.max(1, Math.round(words.value / (meta.value.wordsPerMinute ?? 200)));
});

// --------------------------------------------------------------------------------------------- //
// Last updated
// --------------------------------------------------------------------------------------------- //

const updated = computed(() => {
    if (!meta.value || meta.value.lastUpdated === false || !page.value.lastUpdated) {
        return null;
    }

    return formatRelative(page.value.lastUpdated, lang.value);
});

const updatedAt = computed(() =>
    page.value.lastUpdated ? new Date(page.value.lastUpdated).toISOString() : undefined
);

// --------------------------------------------------------------------------------------------- //
// Page actions menu
//
// Copying the Markdown source needs `ffMarkdown`, put on the page data at build time by
// `ffTransformPageData`; without it that action stays out. `copyMarkdown` is the older spelling of
// `pageActions: { copyMarkdown: true }`.
// --------------------------------------------------------------------------------------------- //

// 24px viewBox paths of the stroked interface icons; the network logos come from Simple Icons.
const icons = {
    copy: 'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2zM4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2',
    check: 'M20 6 9 17l-5-5',
    link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
    share: 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13',
    chevron: 'm6 9 6 6 6-6',
    external: 'M7 7h10v10M7 17 17 7'
};

const networks: Record<
    Network,
    {
        name: string;
        url: (url: string, text: string, instance: string) => string;
    }
> = {
    x: {
        name: 'X',
        url: (url, text) =>
            `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
    },
    linkedin: {
        name: 'LinkedIn',
        url: url =>
            `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
    },
    bluesky: {
        name: 'Bluesky',
        url: (url, text) =>
            `https://bsky.app/intent/compose?text=${encodeURIComponent(`${text} ${url}`)}`
    },
    mastodon: {
        name: 'Mastodon',
        url: (url, text, instance) =>
            `https://${instance}/share?text=${encodeURIComponent(`${text} ${url}`)}`
    }
};

// Renders one of the paths above.
const MetaIcon = (props: {
    d: string;
}) =>
    h(
        'svg',
        {
            'class': 'ff-doc-meta-icon',
            'viewBox': '0 0 24 24',
            'aria-hidden': 'true'
        },
        h('path', {
            d: props.d
        })
    );

MetaIcon.props = [
    'd'
];

const markdown = computed(() => (page.value as {
    ffMarkdown?: string;
}).ffMarkdown ?? '');

const actions = computed(() => {
    const resolved = resolvePageActions(options.value);

    return {
        ...resolved,
        markdown: resolved.markdown && !!markdown.value
    };
});

const available = computed(
    () => actions.value.markdown || actions.value.link || actions.value.share.length > 0
);

// The main part of the split button copies the link, else the Markdown; with neither, the single
// "Share" trigger takes its place. The menu never repeats the main action.
const main = computed(() =>
    actions.value.link ? 'link' : actions.value.markdown ? 'markdown' : null
);

const menuMarkdown = computed(() => main.value === 'link' && actions.value.markdown);
const hasMenu = computed(() => menuMarkdown.value || actions.value.share.length > 0);

// The page address without its query or hash, read on the client only.
function pageAddress() {
    return window.location.origin + window.location.pathname;
}

const { copied: markdownCopied, copy: copyMarkdown } = useCopy(markdown);
const { copied: linkCopied, copy: copyLink } = useCopy(pageAddress);

const copied = computed(() => markdownCopied.value || linkCopied.value);

const message = computed(() =>
    linkCopied.value ? labels.value.linkCopied : markdownCopied.value ? labels.value.heroCopied : ''
);

const mainLabel = computed(
    () =>
        message.value
        || (main.value === 'link' ? labels.value.copyLink : labels.value.copyMarkdown)
);

// The menu is not rendered on the server, so the logos are registered here for the build to
// emit their CSS.
for (const id of actions.value.share) {
    useIcon(`simple-icons:${id}`);
}

const root = ref<HTMLElement>();
const trigger = ref<HTMLButtonElement>();
const open = ref(false);
const pageUrl = ref('');
const menuId = useId();

const shares = computed(() =>
    actions.value.share
        .filter(id => networks[id])
        .map(id => ({
            id,
            name: networks[id].name,
            href: networks[id].url(pageUrl.value, page.value.title, actions.value.instance)
        }))
);

function toggle() {
    open.value = !open.value;

    if (open.value) {
        // Read on the client only, so the page renders the same on the server.
        pageUrl.value = pageAddress();
        nextTick(() => root.value?.querySelector<HTMLElement>('[role="menuitem"]')?.focus());
    }
}

function close(refocus = false) {
    open.value = false;

    if (refocus) {
        trigger.value?.focus();
    }
}

// A link is only followed once its handlers return, so the menu leaves after it.
function closeSoon() {
    setTimeout(() => close());
}

function onKeydown(event: KeyboardEvent) {
    if (!open.value) {
        return;
    }

    if (event.key === 'Escape') {
        close(true);

        return;
    }

    const step = {
        ArrowDown: 1,
        ArrowUp: -1
    }[event.key];

    if (!step) {
        return;
    }

    event.preventDefault();

    const list = Array.from(root.value?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const index = list.indexOf(document.activeElement as HTMLElement);

    list[index < 0 && step < 0 ? list.length - 1 : (index + step + list.length) % list.length]?.focus();
}

// A null target is a click on a control that takes no focus (Safari buttons): not a way out.
function onFocusout(event: FocusEvent) {
    const next = event.relatedTarget as Node | null;

    if (open.value && next && !root.value?.contains(next)) {
        close();
    }
}

function onOutside(event: Event) {
    if (open.value && !root.value?.contains(event.target as Node)) {
        close();
    }
}

onMounted(() => document.addEventListener('pointerdown', onOutside));
onUnmounted(() => document.removeEventListener('pointerdown', onOutside));

watch(
    () => page.value.relativePath,
    () => close()
);

// The block stays for the menu even when the kicker itself is switched off.
const hidden = computed(
    () => (!meta.value && !available.value) || frontmatter.value.layout === 'home'
);
</script>

<template>
    <div
        v-if="!hidden"
        class="ff-doc-meta ff-label"
    >
        <span
            v-if="section"
            class="ff-doc-meta-item"
        >{{ section }}</span>

        <ClientOnly>
            <span
                v-if="minutes"
                class="ff-doc-meta-item"
            >
                {{ format(labels.readingTime, minutes) }}
            </span>
            <time
                v-if="updated"
                class="ff-doc-meta-item"
                :datetime="updatedAt"
            >
                {{ format(labels.lastUpdated, updated) }}
            </time>
        </ClientOnly>

        <div
            v-if="available"
            ref="root"
            class="ff-doc-meta-actions"
            @keydown="onKeydown"
            @focusout="onFocusout"
        >
            <div
                class="ff-doc-meta-split"
                :class="{ copied }"
            >
                <button
                    v-if="main"
                    type="button"
                    class="ff-doc-meta-main"
                    @click="main === 'link' ? copyLink() : copyMarkdown()"
                >
                    <MetaIcon :d="copied ? icons.check : main === 'link' ? icons.link : icons.copy" />
                    {{ mainLabel }}
                </button>

                <button
                    v-if="!main || hasMenu"
                    ref="trigger"
                    type="button"
                    class="ff-doc-meta-toggle"
                    :class="{ open }"
                    aria-haspopup="menu"
                    :aria-expanded="open"
                    :aria-controls="open ? menuId : undefined"
                    :aria-label="main ? labels.pageActions : undefined"
                    @click="toggle"
                >
                    <template v-if="!main">
                        <MetaIcon :d="icons.share" />
                        {{ labels.share }}
                    </template>
                    <MetaIcon
                        class="ff-doc-meta-chevron"
                        :d="icons.chevron"
                    />
                </button>
            </div>

            <span
                class="visually-hidden"
                aria-live="polite"
            >{{ message }}</span>

            <div
                v-if="open"
                :id="menuId"
                class="ff-doc-meta-menu"
                role="menu"
            >
                <button
                    v-if="menuMarkdown"
                    type="button"
                    role="menuitem"
                    @click="copyMarkdown(); close(true)"
                >
                    <MetaIcon :d="icons.copy" />
                    <span class="ff-doc-meta-menu-text">
                        {{ labels.copyMarkdown }}
                        <small>{{ labels.copyMarkdownHint }}</small>
                    </span>
                </button>

                <hr
                    v-if="menuMarkdown && shares.length"
                    role="separator"
                >

                <a
                    v-for="share in shares"
                    :key="share.id"
                    role="menuitem"
                    :href="share.href"
                    target="_blank"
                    rel="noopener noreferrer"
                    @click="closeSoon"
                >
                    <VPIcon
                        class="ff-doc-meta-brand"
                        :icon="`simple-icons:${share.id}`"
                    />
                    <span class="ff-doc-meta-menu-text">{{ format(labels.shareOn, share.name) }}</span>
                    <MetaIcon
                        class="ff-doc-meta-external"
                        :d="icons.external"
                    />
                </a>
            </div>
        </div>
    </div>
</template>
