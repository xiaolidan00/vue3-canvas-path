import {onBeforeUnmount, onMounted, ref, watch} from "vue";
import * as TWEEN from "@tweenjs/tween.js";
import {debounce} from "lodash-es";
export const useCanvasDraw = (props: any, drawFun: () => void) => {
  const theTween = ref<any>();
  //开始绘制
  const startDraw = debounce(drawFun, 100);
  watch(
    () => props,
    () => {
      startDraw();
    },
    {
      deep: true
    }
  );
  //停止绘制
  const stopDraw = () => {
    if (theTween.value) {
      theTween.value.stop();
      TWEEN.remove(theTween.value);
    }
  };
  onMounted(() => {
    startDraw();
  });

  onBeforeUnmount(() => {
    stopDraw();
  });
  return {theTween, startDraw, stopDraw};
};
