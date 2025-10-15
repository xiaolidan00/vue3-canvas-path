<template>
  <div class="canvas-draw"></div>
</template>

<script setup lang="ts">
  import {inject} from "vue";
  import * as TWEEN from "@tweenjs/tween.js";
  import {useCanvasDraw} from "./useCanvasDraw";
  //从父级获取canvas
  const canvasRef = inject<any>("canvasRef");
  const props = withDefaults(
    defineProps<{
      //路径
      path: [number, number][];
      //路径颜色
      pathColor?: string;
      //路径宽度
      pathWidth?: number;
      //路径透明度
      pathOpacity?: number;
      //小球半径
      radius?: number;
      //小球颜色
      color?: string;
      //泛光边缘
      blur?: number;
      //透明度
      opacity?: number;
      //反向流动
      reverse?: boolean;
      //小球数量
      pointNum?: number;
      //流动速度 像素/秒
      speed?: number;
    }>(),
    {
      pathWidth: 5,
      pointNum: 8,
      color: "blue",
      pathColor: "dodgerblue",
      pathOpacity: 0.5,
      speed: 100,
      radius: 10,
      opacity: 1,
      reverse: false
    }
  );
  const getDistance = (start: [number, number], end: [number, number]) => {
    return Math.sqrt(Math.pow(end[0] - start[0], 2) + Math.pow(end[1] - start[1], 2));
  };
  const lerp = (s: number, e: number, t: number) => {
    if (t > 1) return e;
    if (t < 0) return s;
    return s + t * (e - s);
  };
  const lerpPoint = (start: [number, number], end: [number, number], t: number) => {
    return [lerp(start[0], end[0], t), lerp(start[1], end[1], t)];
  };

  const drawPath = () => {
    stopDraw();
    //路径点数量小于2不绘制
    if (canvasRef?.value && props.path.length >= 2) {
      const ctx = canvasRef.value.getContext("2d")!;

      const p = props.path;
      let sum = 0;
      let pre = 0;
      const pathList: Array<{
        start: [number, number];
        startV: number;
        end: [number, number];
        endV: number;
        size: number;
      }> = [];
      for (let i = 1; i < p.length; i++) {
        const start = p[i - 1]!;
        const end = p[i]!;
        const d = getDistance(start, end);
        sum += d;
        pathList.push({
          start,
          end,
          startV: pre,
          endV: sum,
          size: sum - pre
        });
        pre = sum;
      }

      //小球数量
      const num = props.pointNum || 5;
      //单位长度
      const unit = sum / num;
      const drawLine = (obj: {t: number}) => {
        ctx.lineCap = "butt";

        //绘制路径底线
        if (props.pathWidth) {
          ctx.shadowBlur = 0;
          ctx.globalAlpha = props.pathOpacity || 0.3;
          ctx.lineWidth = props.pathWidth;
          ctx.strokeStyle = props.pathColor || "red";
          ctx.beginPath();
          const startPoint = props.path[0]!;
          ctx.moveTo(startPoint[0], startPoint[1]);
          for (let i = 1; i < props.path.length; i++) {
            const item = props.path[i]!;
            ctx.lineTo(item[0], item[1]);
          }
          ctx.stroke();
        }
        //小球样式
        ctx.shadowBlur = props.blur || 10;
        ctx.shadowColor = props.color || "red";
        ctx.fillStyle = props.color || "red";
        ctx.globalAlpha = props.opacity || 1;
        //移动距离
        const d = obj.t * sum;
        for (let i = 0; i < num; i++) {
          //小球距离
          const s = (d + i * unit) % sum;
          for (let j = 0; j < pathList.length; j++) {
            const current = pathList[j]!;
            //球落在该线段
            if (s >= current.startV && s < current.endV) {
              //小球的位置
              const p0 = lerpPoint(current.start, current.end, (s - current.startV) / current.size);
              ctx.beginPath();
              ctx.arc(p0[0], p0[1], props.radius, 0, 2 * Math.PI);
              ctx.fill();
              break;
            }
          }
        }
      };
      theTween.value = new TWEEN.Tween({t: props.reverse ? 1 : 0})
        .to({t: props.reverse ? 0 : 1}, Math.round((sum / props.speed) * 1000))
        .repeat(Infinity)
        .onUpdate(drawLine);

      TWEEN.add(theTween.value);
      theTween.value.start();
    }
  };
  const {theTween, stopDraw} = useCanvasDraw(props, drawPath);
</script>

<style lang="scss" scoped>
  .canvas-draw {
    display: none;
  }
</style>
