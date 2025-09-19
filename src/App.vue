<template>
  <div id="app">
    <CommentVue :uid="123456" :count="0" />
  </div>
</template>

<script setup lang="ts">
import CommentVue from './components/comment/CommentVue.vue';
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  margin: 60px auto;
  max-width: 1200px;
}
</style>