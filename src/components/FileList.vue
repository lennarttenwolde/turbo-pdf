<script setup lang="ts">
import { X, GripVertical } from 'lucide-vue-next'
import { ref } from 'vue'

const model = defineModel<File[]>({ required: true })

const dragFromIndex = ref<number | null>(null)
const dragOverIndex = ref<number | null>(null)

function removeFile(index: number) {
    model.value.splice(index, 1)
}

function onDragStart(index: number) {
    dragFromIndex.value = index
}

function onDragOver(index: number) {
    dragOverIndex.value = index
}

function onDrop(index: number) {
    if (dragFromIndex.value === null) return
    if (dragFromIndex.value === index) return

    const newFiles = [...model.value]
    const [moved] = newFiles.splice(dragFromIndex.value, 1)
    if (!moved) return

    newFiles.splice(index, 0, moved)
    model.value = newFiles

    dragFromIndex.value = null
    dragOverIndex.value = null
}

function onDragEnd() {
    dragFromIndex.value = null
    dragOverIndex.value = null
}

</script>

<template>
    <ul class="mt-4 space-y-2">
        <li v-for="(file, index) in model" :key="file.name" draggable="true"
            class="flex items-center justify-between px-4 py-3 bg-zinc-800 rounded-xl border transition-colors cursor-grab active:cursor-grabbing"
            :class="dragOverIndex === index && dragFromIndex !== index
                ? 'border-white bg-zinc-700'
                : 'border-zinc-700'" @dragstart="onDragStart(index)" @dragover.prevent="onDragOver(index)"
            @drop.prevent="onDrop(index)" @dragend="onDragEnd">
            <div class="flex items-center gap-3">
                <GripVertical class="w-4 h-4 text-zinc-600 shrink-0" />
                <span class="text-xs font-bold text-zinc-400 w-5 text-center">{{ index + 1 }}</span>
                <span class="text-sm font-medium truncate max-w-xs">{{ file.name }}</span>
            </div>
            <button class="text-zinc-500 hover:text-red-400 transition-colors ml-4 shrink-0" @click="removeFile(index)">
                <X class="w-4 h-4" />
            </button>
        </li>
    </ul>
</template>