<script setup lang="ts">
import {computed} from 'vue'
import {canvas,slideLayout} from '../slideLayout'
import type {Page} from '../deck'
import type {Theme} from '../templates'
const props=defineProps<{page:Page;index:number;theme:Theme}>()
const layout=computed(()=>slideLayout(props.page,props.index,props.theme))
</script>
<template>
  <span class="sheet" :style="{background:'#'+layout.background,'--head':'#'+theme.hero,'--fill':'#'+theme.soft,'--ink':'#'+theme.ink,'--line':'#'+theme.line}">
    <span v-for="(e,i) in layout.elements" :key="i" class="part" :style="{left:e.x/canvas.w*100+'%',top:e.y/canvas.h*100+'%',width:e.w/canvas.w*100+'%',height:e.h/canvas.h*100+'%'}">
      <span v-if="e.kind==='box'" class="fill" :style="{background:'#'+e.color}"></span>
      <span v-else-if="e.kind==='text'" class="copy" :style="{fontSize:e.size/canvas.w*100+'cqw',fontWeight:e.bold?700:400,color:'#'+e.color}">{{e.value}}</span>
      <span v-else class="grid"><span v-for="(row,r) in e.rows" :key="r" class="row"><span v-for="(cell,c) in row" :key="c">{{cell}}</span></span></span>
    </span>
  </span>
</template>
<style scoped>
.sheet{display:block;position:relative;container-type:inline-size;aspect-ratio:16/9;overflow:hidden;width:100%;font-family:"Microsoft YaHei",sans-serif;text-align:left}
.part{position:absolute;display:block}.fill,.copy{width:100%;height:100%;display:flex;align-items:center}.copy{overflow-wrap:anywhere;line-height:1.22;white-space:pre-wrap}
.grid{display:grid;grid-template-rows:repeat(3,1fr);height:100%;font-size:2.4cqw;color:var(--ink)}.row{display:grid;grid-template-columns:repeat(3,1fr)}.row span{display:grid;place-items:center;border:.08cqw solid var(--line);font-weight:600}.row:first-child{background:var(--head);color:white}.row:nth-child(2){background:var(--fill)}
</style>
