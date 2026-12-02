import pptxgen from 'pptxgenjs'
import type { Deck } from './deck'
import type { Theme } from './templates'
import { slideLayout } from './slideLayout.ts'

export function createDeck(deck: Deck, theme: Theme) {
  const ppt = new pptxgen()
  ppt.layout = 'LAYOUT_WIDE'
  ppt.title = deck.pages[0]!.title
  deck.pages.forEach((page,index)=>{
    const slide=ppt.addSlide()
    const layout=slideLayout(page,index,theme)
    slide.background={color:layout.background}
    for (const e of layout.elements) {
      const bounds={x:e.x/72,y:e.y/72,w:e.w/72,h:e.h/72}
      if(e.kind==='box') slide.addShape('rect',{...bounds,line:{transparency:100},fill:{color:e.color}})
      if(e.kind==='text') slide.addText(e.value,{...bounds,margin:0,fontFace:'Microsoft YaHei',fontSize:e.size,color:e.color,bold:e.bold,valign:'middle',fit:'shrink',lang:'zh-CN'})
      if(e.kind==='table') {
        const rows=e.rows.map((row,i)=>row.map((value,j)=>({text:value,options:{
          fill:{color:i===0?theme.hero:i===1?theme.soft:theme.paper},
          color:i===0?'FFFFFF':theme.ink,bold:i===0||j>0,
        }})))
        slide.addTable(rows,{...bounds,colW:Array(3).fill(bounds.w/3),rowH:bounds.h/3,
          fontFace:'Microsoft YaHei',fontSize:23,align:'center',valign:'middle',margin:0.05,
          border:{type:'solid',color:theme.line,pt:0.7},autoPage:false})
      }
    }
  })
  return ppt
}
