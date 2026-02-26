<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed } from 'vue'
import { FileWrapper } from '../models/PDFFile';

interface FilePickerProps {
    accept?: string
}

const MIME_TYPE_MAP: Record<string, string> = {
    '.pdf': 'application/pdf',
}
const model = defineModel<FileWrapper[]>({ required: true })

const props = withDefaults(defineProps<FilePickerProps>(), {
    accept: ".pdf"
})

defineOptions({
    inheritAttrs: false
})

const isDragging = ref(false)

const acceptedMimeTypes = computed(() =>
    props.accept.split(',').map(ext => MIME_TYPE_MAP[ext.trim()]).filter(Boolean)
)
function onFileChange(event: Event) {
    const input = event.target as HTMLInputElement
    if (!input.files) return

    addFiles(Array.from(input.files))
}



function onDrop(event: DragEvent) {

    console.log('Files dropped:', event.dataTransfer?.files)
    isDragging.value = false
    const dropped = Array.from(event.dataTransfer?.files ?? [])


    const files = dropped.filter(f => acceptedMimeTypes.value.includes(f.type))

    addFiles(files)
}

function addFiles(newFiles: File[]) {
    const existing = new Set(model.value.map(f => f.name))
    model.value = [...model.value, ...newFiles.filter(f => !existing.has(f.name)).map(f => new FileWrapper(f))]
}

function onWindowDrop(e: DragEvent) {
    e.preventDefault()
}

function onWindowDragOver(e: DragEvent) {
    e.preventDefault()

}


onMounted(() => {
    window.addEventListener('dragover', onWindowDragOver)
    window.addEventListener('drop', onWindowDrop)
})

onUnmounted(() => {
    window.removeEventListener('dragover', onWindowDragOver)
    window.removeEventListener('drop', onWindowDrop)
})
</script>

<template>

    <!-- Hidden real input -->
    <input id="file" type="file" :accept="$props.accept" multiple class="hidden" @change="onFileChange" />

    <!-- Styled label that triggers the input -->
    <label for="file" v-bind="$attrs"
        class="cursor-pointer flex flex-col items-center justify-center w-full border-2 border-dashed rounded-xl transition-colors"
        :class="isDragging
            ? 'border-white bg-zinc-800'
            : 'border-zinc-700 hover:border-zinc-400 hover:bg-zinc-800/50'" @dragleave.prevent="isDragging = false"
        @dragover="isDragging = true" @drop.prevent="onDrop">
        <span class="text-zinc-400 text-sm">Drop PDFs here or <span class="text-white font-semibold">click to
                browse</span></span>
    </label>
</template>