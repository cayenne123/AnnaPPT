<script setup lang="ts">
import { computed, ref } from 'vue'
import { exampleDeck, layoutIssue, sampleNotes, type Deck } from './deck'
import { templates, type Theme } from './templates'
import { generate } from './anna'
import SlidePreview from './components/SlidePreview.vue'

const notes = ref('')
const deck = ref<Deck>()
const theme = ref<Theme>(templates[0])
const current = ref(0)
const page = computed(()=>deck.value?.pages[current.value])
const busy = ref(false)
const exporting = ref(false)
const status = ref('')
const cu = ref<number>()
const inAnna = window.parent !== window
const example = ref(false)

function openExample() {
  notes.value = sampleNotes
  deck.value = exampleDeck()
  current.value = 0
  cu.value = undefined
  example.value = true
  status.value = ''
}
async function makeDeck() {
  busy.value = true
  status.value = ''
  try {
    const result = await generate(notes.value)
    deck.value = result.deck
    current.value = 0
    example.value = false
    cu.value = result.cu
  } catch (err) { status.value = err instanceof Error ? err.message : '生成失败，请重试。' }
  finally { busy.value = false }
}
async function download() {
  if (!deck.value) return
  const bad = deck.value.pages.findIndex(p=>layoutIssue(p))
  if (bad >= 0) {
    current.value = bad
    status.value = '第 '+(bad+1)+' 页：'+layoutIssue(deck.value.pages[bad]!)
    return
  }
  exporting.value = true
  try {
    const {createDeck} = await import('./sampleDeck')
    const name = deck.value.pages[0]!.title.replace(/[\\/:*?"<>|]/g,'_')
    await createDeck(deck.value,theme.value).writeFile({fileName:name+'-'+theme.value.name+'.pptx'})
    status.value = '已发起下载。'
  } catch {status.value = '导出失败，请重试。'}
  finally {exporting.value = false}
}
function checkNumbers(text:string, ids:number[]) {
  const evidence = ids.map(id=>deck.value?.sources[id-1] ?? '').join(' ')
  const tokens = (s:string)=>s.match(/\d+(?:\.\d+)?%?/g) ?? []
  const known = new Set(tokens(evidence))
  return tokens(text).some(n=>!known.has(n))
}
</script>

<template>
<main>
  <header><h1>汇报成稿</h1><p>把实验记录整理成三页组会汇报，核对依据后导出 PowerPoint。</p></header>
  <div class="input-panel">
    <label for="records">实验记录</label>
    <textarea id="records" v-model="notes" rows="5" maxlength="16000" placeholder="记下本周做了什么、发现了什么、下周准备验证什么…" :disabled="busy"></textarea>
    <div class="actions">
      <button :disabled="busy || !notes.trim()" @click="makeDeck">{{busy?'Anna 正在整理…':deck?'重新生成汇报':'生成三页汇报'}}</button>
      <button class="secondary" :disabled="busy" @click="notes=sampleNotes">填入示例</button>
      <button v-if="!deck" class="secondary" :disabled="busy" @click="openExample">体验示例草稿</button>
    </div>
    <small v-if="!inAnna">本地模式可体验示例草稿。真实生成在 Anna 应用窗口中运行。</small>
    <small v-if="deck">重新生成成功后将替换当前草稿。</small>
  </div>
  <fieldset><legend>汇报模板</legend><label v-for="t in templates" :key="t.id" class="swatch">
    <input type="radio" name="theme" :checked="theme.id===t.id" @change="theme=t">
    <span class="palette" aria-hidden="true"><i v-for="color in [t.hero,t.soft,t.paper]" :key="color" :style="{background:'#'+color}"></i></span>
    {{t.name}}</label></fieldset>
  <div role="status" aria-live="polite">{{status}}</div>
  <section v-if="deck && page">
    <div class="bar"><h2>{{example?'示例草稿':'汇报草稿'}}</h2><span v-if="cu!==undefined">本次生成 {{cu}} CU</span>
      <button :disabled="exporting || busy" @click="download">下载 PowerPoint</button></div>
    <div class="workspace" :style="{'--paper':'#'+theme.paper,'--ink':'#'+theme.ink,'--accent':'#'+theme.accent}">
      <nav aria-label="幻灯片"><button v-for="(p,i) in deck.pages" :key="p.section" :class="{selected:current===i}" @click="current=i;status=''">
        <SlidePreview :page="p" :index="i" :theme="theme" aria-hidden="true" />
        {{i+1}} · {{p.section}}</button></nav>
      <div><SlidePreview :page="page" :index="current" :theme="theme" />
      <div :key="current" class="editor"><label>页面标题<input v-model="page.title"></label>
        <details><summary>查看标题依据（{{page.titleSourceIds.length}}）</summary>
          <blockquote v-for="id in page.titleSourceIds" :key="id">[{{id}}] {{deck.sources[id-1]}}</blockquote>
          <small v-if="!page.titleSourceIds.length">标题未附有效依据。</small></details>
        <small v-if="checkNumbers(page.title,page.titleSourceIds)">请核对标题中的数字。</small>
        <div v-for="(item,i) in page.items" :key="i"><label v-if="item.label !== undefined">要点 {{i+1}} 标签<input v-model.trim="item.label"></label>
        <label>要点 {{i+1}}<textarea v-model="item.text" rows="2" placeholder="材料中缺少这一部分，可手动补充"></textarea></label>
        <details><summary>查看依据（{{item.sourceIds.length}}）</summary>
          <blockquote v-for="id in item.sourceIds" :key="id">[{{id}}] {{deck.sources[id-1]}}</blockquote>
          <small v-if="item.missingSource">依据缺失，请核对或补充。</small></details>
        <small v-if="checkNumbers([item.label,item.text].filter(Boolean).join(' '),item.sourceIds)">请核对数字：引用原句中未找到对应数值。</small></div>
        <small v-if="layoutIssue(page)">{{layoutIssue(page)}}</small>
      </div></div>
    </div>
  </section>
</main>
</template>

<style scoped>
.palette {
  display: inline-flex;
  overflow: hidden;
  border: 1px solid #0002;
  border-radius: 4px;
}
.palette i {
  width: 12px;
  height: 19px;
  border-radius: 0;
}
</style>
