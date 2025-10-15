<template>
  <canvas :height="height" :width="width" ref="canvasRef"> </canvas>
  <slot></slot>
</template>

<script setup lang="ts">
  import TWEEN from "@tweenjs/tween.js";
  import {useTemplateRef, onMounted, onBeforeUnmount, provide} from "vue";
  const canvasRef = useTemplateRef<HTMLCanvasElement>("canvasRef");
  provide("canvasRef", canvasRef);
  const props = withDefaults(defineProps<{height: number; width: number}>(), {});
  let animate: any;
  //开始动画
  const onAniamte = () => {
    const canvas = canvasRef.value;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    TWEEN.update();
    animate = requestAnimationFrame(onAniamte);
  };
  onMounted(() => {
    onAniamte();
  });
  //取消动画
  onBeforeUnmount(() => {
    if (animate) cancelAnimationFrame(animate);
  });
</script>

<style scoped></style>
