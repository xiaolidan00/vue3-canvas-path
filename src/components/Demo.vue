<script setup lang="ts">
  import CanvasManager from "./CanvasManager.vue";
  import RunningPath from "./shapes/RunningPath.vue";
  import CirclePath from "./shapes/CirclePath.vue";
  import CurvePath from "./shapes/CurvePath.vue";

  const path1: [number, number][] = [
    [100, 100],
    [100, 700],
    [700, 100],
    [700, 700]
  ];

  const path2: [number, number][] = [
    [200, 100],
    [400, 600],
    [600, 100]
  ];
  const path3: [number, number][] = [
    [500, 50],
    [500, 500],
    [200, 200],
    [100, 600]
  ];
</script>

<template>
  <CanvasManager :width="800" :height="800">
    <RunningPath :path="path1" :stroke-color="['yellow', 'red']" :reverse="true"></RunningPath>
    <CirclePath :path="path2"></CirclePath>
    <CurvePath :path="path3"></CurvePath>
  </CanvasManager>
</template>

<style scoped></style>
