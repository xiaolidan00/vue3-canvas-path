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
      //小球数量
      pointNum?: number;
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
      //流动速度
      speed?: number;
    }>(),
    {
      pathWidth: 5,
      pointNum: 8,
      color: "red",
      pathColor: "pink",
      speed: 100,
      radius: 10,
      opacity: 1,
      reverse: false
    }
  );
  const getDistance = (start: [number, number], end: [number, number]) => {
    return Math.sqrt(Math.pow(end[0] - start[0], 2) + Math.pow(end[1] - start[1], 2));
  };

  const drawPath = () => {
    stopDraw();
    //路径点数量小于2不绘制
    if (canvasRef?.value && props.path.length >= 4) {
      const ctx = canvasRef.value.getContext("2d")!;

      //距离总和
      let sum = 0;
      for (let i = 1; i < props.path.length; i++) {
        sum += getDistance(props.path[i - 1]!, props.path[i]!);
      }
      //小球数量
      const num = props.pointNum || 5;
      //单位间隔百分比
      const unit = 1 / num;

      const bezierCurve = (t: number) => {
        const start = props.path[0]!,
          control1 = props.path[1]!,
          control2 = props.path[2]!,
          end = props.path[3]!;
        const x =
          Math.pow(1 - t, 3) * start[0] +
          3 * t * Math.pow(1 - t, 2) * control1[0] +
          3 * Math.pow(t, 2) * (1 - t) * control2[0] +
          Math.pow(t, 3) * end[0];
        const y =
          Math.pow(1 - t, 3) * start[1] +
          3 * t * Math.pow(1 - t, 2) * control1[1] +
          3 * Math.pow(t, 2) * (1 - t) * control2[1] +
          Math.pow(t, 3) * end[1];
        return [x, y];
      };

      const drawLine = (obj: {t: number}) => {
        ctx.lineCap = "butt";

        //绘制贝塞尔曲线路径底线
        if (props.pathWidth) {
          //路径样式
          ctx.shadowBlur = 0;
          ctx.globalAlpha = props.pathOpacity || 0.3;
          ctx.lineWidth = props.pathWidth || props.radius * 2;
          ctx.strokeStyle = props.pathColor || "red";
          //贝塞尔曲线
          ctx.beginPath();
          const startPoint = props.path[0]!;
          ctx.moveTo(startPoint[0], startPoint[1]);
          const c1 = props.path[1]!;
          const c2 = props.path[2]!;
          const endPoint = props.path[3]!;
          ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], endPoint[0], endPoint[1]);
          ctx.stroke();
        }

        //小球样式
        ctx.shadowBlur = props.blur || 10;
        ctx.shadowColor = props.color || "red";
        ctx.fillStyle = props.color || "red";
        ctx.globalAlpha = props.opacity || 1;

        for (let i = 0; i < num; i++) {
          //小球位置百分比
          const s = (obj.t + i * unit) % 1;
          //小球在贝塞尔曲线的位置
          const p0 = bezierCurve(s);
          ctx.beginPath();
          ctx.arc(p0[0], p0[1], props.radius, 0, 2 * Math.PI);
          ctx.fill();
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
