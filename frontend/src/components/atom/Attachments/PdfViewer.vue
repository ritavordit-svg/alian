<template>
    <div class="pdf-viewer">
        <div v-if="pdfProcess < 100" class="process-bar" :style="{ width: pdfProcess > 100 ? '100%' : pdfProcess + '%' }"></div>
      <div v-if="source.url" class="pdf-scroll-container">
          <vue-pdf-embed
            ref="pdfRef"
            :source='source.url'
            @rendered="handleDocumentRender"
            @progress="handleDocumentProcess"
            @loaded="handleDocumentLoad"
            :key="source.url"
      />
    </div>  
    </div>
  </template>
  
<script setup>
import {defineProps, defineEmits, ref, watch} from "vue";
import VuePdfEmbed from "vue-pdf-embed";

const props = defineProps({
    source: {
        type: String,
        required: true
    },
});

const emit = defineEmits(["error", "loadedData",'url-changed']);

const pdfRef = ref();
const pdfProcess = ref(0); 
const pageCount = ref(1);
const isLoading = ref(true);

watch(() => props.source, () => {
    isLoading.value = true;
    pdfProcess.value = 0;
    pageCount.value = 0;
},{ immediate: true } );


function handleDocumentRender() {
    if (pdfRef.value) {
        pageCount.value = pdfRef.value.pageCount;
        pdfProcess.value = 0;
        isLoading.value = false; 
        emit("loadedData");
    } else {
        console.error("pdfRef is not initialized.");
    }
}
function handleDocumentLoad(){
    isLoading.value = false; 
    emit("loadedData");
}
function handleDocumentProcess(progress) {
    pdfProcess.value = Math.min((100 * progress.loaded) / progress.total, 100);
}

</script>
<style scoped>
.process-bar {
  height: 4px;
  background-color: white;
  transition: width 0.3s ease;
}
</style>