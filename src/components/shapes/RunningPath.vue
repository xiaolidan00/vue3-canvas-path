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
      path: [number, number][];

      //流动速度：像素/秒
      speed?: number;
      //线宽
      strokeWidth?: number;
      //线颜色
      strokeColor?: string | string[];
      //实线长度
      stepWidth?: number;
      //间隔长度
      dashWidth?: number;
      //线段两端
      lineCap?: "round" | "butt" | "square";
      //透明度
      opacity?: number;
      //反向流动
      reverse?: boolean;
    }>(),
    {speed: 100, strokeWidth: 10, strokeColor: "red", stepWidth: 30, dashWidth: 10, opacity: 1}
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

  //绘制路径
  const drawPath = () => {
    stopDraw();
    //路径点数量小于2不绘制
    if (canvasRef?.value && props.path.length >= 2) {
      const ctx = canvasRef.value.getContext("2d")!;

      const p = props.path;
      //折线总长度
      let sum = 0;
      let pre = 0;
      //计算每段折线的长度和开始结束距离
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
      //每段单位实线和虚线的长度
      const unit = props.dashWidth + props.stepWidth;
      //虚线的段数
      const num = Math.ceil(sum / unit);

      const drawLine = (obj: {t: number}) => {
        //折线样式
        ctx.lineCap = props.lineCap || "butt";
        ctx.shadowBlur = 0;
        ctx.globalAlpha = props.opacity || 1;
        ctx.lineWidth = props.strokeWidth || 1;
        let lineColor: any = "red";
        if (typeof props.strokeColor === "string" && props.strokeColor) {
          lineColor = props.strokeColor;
        } else if (Array.isArray(props.strokeColor) && props.strokeColor.length === 2) {
          const start = props.path[0]!;
          const end = props.path[props.path.length - 1]!;
          const startColor = props.strokeColor[0];
          const endColor = props.strokeColor[1];
          const grd = ctx.createLinearGradient(start[0], start[1], end[0], end[1]);
          grd.addColorStop(0.1, startColor);
          grd.addColorStop(0.9, endColor);
          lineColor = grd;
        }
        ctx.strokeStyle = lineColor;
        //移动距离
        const d = obj.t * sum;

        //绘制折线
        ctx.beginPath();
        for (let i = 0; i < num; i++) {
          //实线开始点距离
          const a = (d + i * unit) % sum;
          for (let j = 0; j < pathList.length; j++) {
            const current = pathList[j]!;
            //实线结束点距离
            const b = (a + props.stepWidth) % sum;

            if (a >= current.startV && a < current.endV) {
              const t = (a - current.startV) / current.size;
              const p0 = lerpPoint(current.start, current.end, t);
              if (b > a) {
                if (b >= current.startV && b < current.endV) {
                  //同一段直线
                  const e = (b - current.startV) / current.size;
                  const p1 = lerpPoint(current.start, current.end, e);
                  ctx.moveTo(p0[0], p0[1]);
                  ctx.lineTo(p1[0], p1[1]);
                } else {
                  //拐点
                  const next = pathList[j + 1]!;
                  ctx.moveTo(p0[0], p0[1]);
                  ctx.lineTo(current.end[0], current.end[1]);
                  //下一条直线的开始
                  const e = (b - next.startV) / next.size;
                  const p1 = lerpPoint(next.start, next.end, e);
                  ctx.lineTo(p1[0], p1[1]);
                }
              } else {
                //头尾循环
                ctx.moveTo(p0[0], p0[1]);
                ctx.lineTo(current.end[0], current.end[1]);

                //开始直线
                const first = pathList[0]!;
                const e = (b - first.startV) / first.size;
                const p1 = lerpPoint(first.start, first.end, e);
                ctx.moveTo(first.start[0], first.start[1]);
                ctx.lineTo(p1[0], p1[1]);
              }
              break;
            }
          }
        }
        ctx.stroke();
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
