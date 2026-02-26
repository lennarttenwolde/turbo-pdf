<script setup lang="ts">

import { ref } from 'vue'
import FilePicker from './components/FilePicker.vue'
import FileList from './components/FileList.vue';
import { FileWrapper } from './models/PDFFile';
import { PDFDocument } from 'pdf-lib'

const files = ref<FileWrapper[]>([])
const isMerging = ref(false)
async function merge() {
  isMerging.value = true

  try {
    const merged = await PDFDocument.create()

    for (const wrapper of files.value) {
      const bytes = await wrapper.file.arrayBuffer()
      const pdf = await PDFDocument.load(bytes)
      const pages = await merged.copyPages(pdf, pdf.getPageIndices())
      pages.forEach(page => merged.addPage(page))
    }

    const mergedBytes = await merged.save()
    const blob = new Blob([new Uint8Array(mergedBytes)], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'merged.pdf'
    a.click()
    URL.revokeObjectURL(url)
  } finally {
    isMerging.value = false
  }
}


</script>

<template>

  <main class="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-8">

    <section class="w-full max-w-2xl">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold tracking-tight">Turbo PDF</h1>
        <p class="text-zinc-400 mt-1">Drop your PDFs and merge them in seconds</p>
      </div>

      <!-- Drop zone -->
      <FilePicker v-model="files" class="min-h-48" />

      <!-- File list -->
      <FileList v-if="files.length > 0" v-model="files" class="mt-4 space-y-2" />

      <!-- Merge button -->
      <button :disabled="isMerging || files.length < 2"
        class="mt-6 w-full py-3 px-4 bg-white text-zinc-950 font-bold rounded-xl hover:bg-zinc-200 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        @click="merge">
        {{ isMerging ? 'Merging...' : files.length > 2 ? `Merge ${files.length} PDFs` : 'Merge' }}
      </button>
    </section>

  </main>
</template>