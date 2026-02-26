<script setup lang="ts">

import { ref } from 'vue'
import FilePicker from './components/FilePicker.vue'
import FileList from './components/FileList.vue';
import { FileWrapper } from './models/PDFFile';

const files = ref<FileWrapper[]>([])

function removeFile(index: number) {
  files.value.splice(index, 1)
}

function merge() {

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
      <button v-if="files.length > 1"
        class="mt-6 w-full py-3 px-4 bg-white text-zinc-950 font-bold rounded-xl hover:bg-zinc-200 transition-colors"
        @click="merge">
        Merge {{ files.length }} PDFs
      </button>
    </section>

  </main>
</template>