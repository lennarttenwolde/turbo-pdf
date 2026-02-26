<script setup lang="ts">
import { X, GripVertical } from 'lucide-vue-next'
import { ref } from 'vue'
import { FileWrapper } from '../models/PDFFile';
import { useThrottleFn } from '@vueuse/core'

const model = defineModel<FileWrapper[]>({ required: true })

const dragFromIndex = ref<number | null>(null)
const dragOverIndex = ref<number | null>(null)


function removeFile(index: number) {
    model.value.splice(index, 1)
}

function onDragStart(event: DragEvent, index: number) {
    dragFromIndex.value = index

    // Create an invisible 1x1 pixel ghost to replace the browser default
    const ghost = document.createElement('div')
    ghost.style.width = '1px'
    ghost.style.height = '1px'
    ghost.style.opacity = '0'
    document.body.appendChild(ghost)
    event.dataTransfer?.setDragImage(ghost, 0, 0)
    setTimeout(() => document.body.removeChild(ghost), 0)
}


const onDragOver = useThrottleFn((index: number) => {
    if (dragFromIndex.value === null) return
    if (dragFromIndex.value === index) return

    const newFiles = [...model.value]
    const [moved] = newFiles.splice(dragFromIndex.value, 1)
    if (!moved) return

    newFiles.splice(index, 0, moved)
    model.value = newFiles
    dragFromIndex.value = index
}, 100)

function onDragEnd() {
    dragFromIndex.value = null
    dragOverIndex.value = null
}

</script>

<template>
    <TransitionGroup name="list" tag="ul" class="mt-4 space-y-2">
        <li v-for="(f, index) in model" :key="f.id" draggable="true"
            class="flex items-center justify-between px-4 py-3 bg-zinc-800 rounded-xl border transition-colors cursor-grab active:cursor-grabbing"
            :class="(dragOverIndex === index && dragFromIndex !== index)
                ? 'border-white bg-zinc-700'
                : 'border-zinc-700'" @dragstart="onDragStart($event, index)" @dragover.prevent="onDragOver(index)"
            @dragend="onDragEnd">
            <div class="flex items-center gap-3">
                <GripVertical class="w-4 h-4 text-zinc-600 shrink-0" />
                <span class="text-xs font-bold text-zinc-400 w-5 text-center">{{ index + 1 }}</span>
                <span class="text-sm font-medium truncate max-w-xs">{{ f.name }}</span>
            </div>
            <button class="text-zinc-500 hover:text-red-400 transition-colors ml-4 shrink-0" @click="removeFile(index)">
                <X class="w-4 h-4" />
            </button>
        </li>
    </TransitionGroup>
</template>

<style lang="css">
.list-enter-active,
.list-leave-active {
    transition: all 0.2s ease;
}

.list-enter-from {
    opacity: 0;
    transform: translateX(-20px);
}

.list-leave-to {
    opacity: 0;
    transform: translateX(20px);
}

.list-move {
    transition: transform 0.2s ease;
}
</style>