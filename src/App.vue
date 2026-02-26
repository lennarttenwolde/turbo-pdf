<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import FilePicker from './components/FilePicker.vue'
import FileList from './components/FileList.vue'
import PreviewModal from './components/PreviewModal.vue'
import { FileWrapper } from './models/PDFFile'
import { PDFDocument } from 'pdf-lib'

const DEFAULT_FILENAME = 'turbo_merged'

const files = ref<FileWrapper[]>([])
const status = ref<'idle' | 'previewing' | 'merging'>('idle')
const previewUrl = ref<string>()
const previewOpen = ref(false)

const filename = ref()

watch(files, () => {
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = undefined
  }
}, { deep: true })

const safeFilename = computed(() => {
  if (!filename.value) return `${DEFAULT_FILENAME}.pdf`

  const cleanFilename = filename.value.trim().replace(/[^a-zA-Z0-9_\-\s]/g, '') || `${DEFAULT_FILENAME}.pdf`
  return `${cleanFilename}.pdf`
}
)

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
      triggerDownload(previewUrl.value, safeFilename.value)
    } else {
      const blob = await mergeToBlob()
      previewUrl.value = URL.createObjectURL(blob)
      triggerDownload(previewUrl.value, safeFilename.value)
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

      <div class="mt-4 flex items-center gap-1.5 text-xs text-zinc-500">
        <span>Save document as</span>
        <input v-model="filename" :placeholder="DEFAULT_FILENAME" name="filename"
          :size="Math.min(filename?.length || DEFAULT_FILENAME.length, 40)"
          class="bg-transparent border-b border-zinc-700 text-zinc-400 focus:outline-none focus:border-zinc-400 min-w-32 px-0.5" />
        <span>.pdf</span>
      </div>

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

  <PreviewModal v-if="previewOpen && previewUrl" :url="previewUrl" v-model:filename="filename" @close="closePreview"
    @download="triggerDownload(previewUrl, safeFilename)" />
</template>