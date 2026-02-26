<script setup lang="ts">
import { X, Download } from 'lucide-vue-next'
import { onUnmounted, onMounted, ref } from 'vue';

const DEFAULT_FILENAME = 'turbo_merged'

const filename = defineModel<string>("filename", { required: true })

const editing = ref(false)

const props = defineProps<{
    url: string
}>()

const emit = defineEmits<{
    close: []
    download: []
}>()

function close() {
    emit('close')
}

function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') close()
}


onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
    <Teleport to="body">
        <div class="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex flex-col">
            <div class="flex items-center justify-between px-4 py-3 bg-zinc-900 border-b border-zinc-800 shrink-0">
                <div class="flex flex-row text-zinc-400" v-if="editing">
                    <input v-model="filename" :placeholder="DEFAULT_FILENAME" name="filename"
                        @focusout="editing = false" @keydown.enter="editing = false"
                        :size="Math.min(filename?.length || DEFAULT_FILENAME.length, 40)"
                        class="bg-transparent focus:outline-none focus:border-b focus:border-zinc-400 min-w-32 px-0.5" />
                    <span>.pdf</span>
                </div>
                <span class="text-sm text-zinc-400 font-medium tracking-wide" v-else @click.stop="editing = true">
                    {{ `${filename}.pdf` }}
                </span>
                <div class="flex items-center gap-2">
                    <button
                        class="flex items-center gap-2 px-4 py-1.5 bg-white text-zinc-950 text-sm font-bold rounded-lg hover:bg-zinc-200 transition-colors"
                        @click.stop="emit('download')">
                        <Download :size="14" />
                        Download
                    </button>
                    <button class="p-1.5 text-zinc-400 hover:text-white transition-colors rounded-lg hover:bg-zinc-800"
                        @click="emit('close')">
                        <X :size="18" />
                    </button>
                </div>
            </div>

            <iframe :src="url" class="flex-1 w-full border-0" title="PDF Preview" />
        </div>
    </Teleport>
</template>