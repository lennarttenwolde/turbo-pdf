<script setup lang="ts">
import { X, Download } from 'lucide-vue-next'
import { onUnmounted, onMounted } from 'vue';

const props = defineProps<{
    url: string
    filename?: string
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
                <span class="text-sm text-zinc-400 font-medium tracking-wide">
                    {{ filename ?? 'merged.pdf' }}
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