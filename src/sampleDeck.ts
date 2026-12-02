import pptxgen from 'pptxgenjs'
import type { Deck } from './deck'
import type { Theme } from './templates'

export function createDeck(deck: Deck, theme: Theme) {
  const ppt = new pptxgen()
  ppt.layout = 'LAYOUT_WIDE'
  ppt.title = deck.pages[0]!.title
  deck.pages.forEach((page, index) => {
    const slide = ppt.addSlide()
    const dark = theme.id === 'research' && index === 0
    const ink = dark ? 'FFFFFF' : theme.ink
    const accent = dark ? 'BDD0FF' : theme.accent
    slide.background = {color: dark ? theme.ink : theme.paper}
    const rule = (x:number,y:number,w:number,h:number,color:string) =>
      slide.addShape('rect',{x,y,w,h,line:{transparency:100},fill:{color}})
    const text = (value:string,x:number,y:number,w:number,h:number,size:number,color:string,bold=false) =>
      slide.addText(value,{x,y,w,h,margin:0,fontFace:'Microsoft YaHei',fontSize:size,color,bold,valign:'middle',fit:'shrink',lang:'zh-CN'})
    rule(.74,.5,11.86,.035,accent)
    text(page.section,.76,.74,10,.5,17,accent,true)
    text(page.title,.74,1.35,11.84,1.05,32,ink,true)
    const items = page.items.filter(item=>item.text.trim())
    items.forEach((item,i)=>{
      const y = 2.76 + i*1.12
      rule(.78,y,.055,.87,accent)
      text(item.text,1.1,y-.04,11.28,.98,20,ink)
    })
    text(String(index+1).padStart(2,'0')+' / 03',11.46,6.77,1.05,.3,11,accent)
  })
  return ppt
}
