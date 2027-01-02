<script setup lang="ts">
import {
    onMounted,
    useSlots,
    watchEffect
} from 'vue';

import { useData } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import FfBackToTop from '../components/FfBackToTop.vue';
import FfBanner from '../components/FfBanner.vue';
import FfCopyStatus from '../components/FfCopyStatus.vue';
import FfDocMeta from '../components/FfDocMeta.vue';
import FfFeedback from '../components/FfFeedback.vue';
import FfPost from '../components/FfPost.vue';
import FfProgress from '../components/FfProgress.vue';
import { useThemeOptions } from '../composables/options';

const { Layout } = DefaultTheme;
const options = useThemeOptions();
const { frontmatter } = useData();

// The inline head script only exists in the build: dev and locale changes are covered from here.
onMounted(() => watchEffect(() => {
    const { preset } = options.value;

    if (preset) {
        document.documentElement.dataset.ffPreset = preset;
    } else {
        delete document.documentElement.dataset.ffPreset;
    }
}));

// Four slots carry the additions of this theme; every other slot the site passes in is forwarded
// untouched, so the whole default slot surface keeps working.
const owned = [
    'layout-top',
    'doc-before',
    'doc-footer-before',
    'layout-bottom'
];

const slots = useSlots();
const forwarded = () => Object.keys(slots).filter(name => !owned.includes(name));
</script>

<template>
    <div
        class="ff-theme"
        :data-nav-order="options.navOrder ?? 'menu-first'"
        :data-nav-sticky="options.navSticky === false ? 'false' : 'true'"
        :data-sidebar-numbers="options.sidebarNumbers === false ? 'off' : undefined"
        :data-layout="frontmatter.wide === true ? 'wide' : undefined"
    >
        <Layout>
            <template #layout-top>
                <FfProgress />
                <FfBanner />
                <slot name="layout-top" />
            </template>

            <template #doc-before>
                <FfDocMeta />
                <FfPost />
                <slot name="doc-before" />
            </template>

            <template #doc-footer-before>
                <FfFeedback />
                <slot name="doc-footer-before" />
            </template>

            <template #layout-bottom>
                <slot name="layout-bottom" />
                <FfBackToTop />
                <FfCopyStatus />
            </template>

            <template
                v-for="name in forwarded()"
                :key="name"
                #[name]="data"
            >
                <slot
                    :name="name"
                    v-bind="data ?? {}"
                />
            </template>
        </Layout>
    </div>
</template>
