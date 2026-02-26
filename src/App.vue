<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import FilePicker from './components/FilePicker.vue'
import FileList from './components/FileList.vue'
import PreviewModal from './components/PreviewModal.vue'
import { FileWrapper } from './models/PDFFile'
import { PDFDocument } from 'pdf-lib'

const MERGED_FILENAME = 'TURBO_PDF.pdf'

const files = ref<FileWrapper[]>([])
const status = ref<'idle' | 'previewing' | 'merging'>('idle')
const previewUrl = ref<string>()
const previewOpen = ref(false)

watch(files, () => {
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = undefined
  }
}, { deep: true })

async function mergeToBlob(): Promise<Blob> {
  const merged = await PDFDocument.create()
  for (const wrapper of files.value) {
    const bytes = await wrapper.file.arrayBuffer()
    const pdf = await PDFDocument.load(bytes)
    const pages = await merged.copyPages(pdf, pdf.getPageIndices())
    pages.forEach(page => merged.addPage(page))
  }
  const mergedBytes = await merged.save()
  return new Blob([new Uint8Array(mergedBytes)], { type: 'application/pdf' })
}

async function preview() {
  if (status.value !== 'idle') return
  status.value = 'previewing'
  try {
    if (!previewUrl.value) {
      const blob = await mergeToBlob()

      previewUrl.value = URL.createObjectURL(blob)
    }

    previewOpen.value = true
  } catch (e) {
    console.error('Preview failed', e)
  } finally {
    status.value = 'idle'
  }
}

function closePreview() {
  previewOpen.value = false
}

async function merge() {
  try {
    if (status.value !== 'idle') return
    status.value = 'merging'

    if (previewUrl.value) {
      triggerDownload(previewUrl.value, MERGED_FILENAME)
    } else {
      const blob = await mergeToBlob()
      previewUrl.value = URL.createObjectURL(blob)
      triggerDownload(previewUrl.value, MERGED_FILENAME)
    }

  } catch (e) {
    console.error('Merge failed', e)
  } finally {
    status.value = 'idle'
  }
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
}

onUnmounted(() => {
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
  }
})
</script>

<template>
  <main class="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-8">
    <section class="w-full max-w-2xl">

      <div class="mb-8">
        <h1 class="text-3xl font-bold tracking-tight">Turbo PDF</h1>
        <p class="text-zinc-400 mt-1">Drop your PDFs and merge them in seconds</p>
      </div>


      <FilePicker v-model="files" class="min-h-48" />


      <FileList v-if="files.length > 0" v-model="files" class="mt-4 space-y-2" />

      <div class="mt-6 flex gap-3">
        <button :disabled="status !== 'idle' || files.length < 2"
          class="flex-1 py-3 px-4 bg-zinc-800 text-white font-bold rounded-xl hover:bg-zinc-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          @click="preview">
          {{ status === 'previewing' ? 'Preparing...' : 'Preview' }}
        </button>
        <button :disabled="status !== 'idle' || files.length < 2"
          class="flex-1 py-3 px-4 bg-white text-zinc-950 font-bold rounded-xl hover:bg-zinc-200 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          @click="merge">
          {{ status === 'merging' ? 'Merging...' : files.length < 2 ? "Merge" : previewUrl ? 'Download' : `Merge
            ${files.length} PDFs` }} </button>
      </div>

    </section>
  </main>

  <PreviewModal v-if="previewOpen && previewUrl" :url="previewUrl" :filename="MERGED_FILENAME" @close="closePreview"
    @download="triggerDownload(previewUrl, MERGED_FILENAME)" />
</template>