<script setup lang="ts">

import { ref } from 'vue'
import FilePicker from './components/FilePicker.vue'

const files = ref<File[]>([])



</script>

<template>

  <FilePicker v-model="files" />

  <ul>
    <li v-for="file in files" :key="file.name">
      {{ file.name }}
    </li>
  </ul>
</template>