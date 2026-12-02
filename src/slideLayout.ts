import type { Page } from './deck'
import type { Theme } from './templates'

type Bounds = {x:number; y:number; w:number; h:number}
type Box = Bounds & {kind:'box'; color:string}
type Text = Bounds & {kind:'text'; value:string; size:number; color:string; bold:boolean}
type Table = Bounds & {kind:'table'; rows:string[][]}
export type Element = Box | Text | Table
export const canvas = {w:960, h:540}

function comparison(lines:string[]) {
  const rows = lines.slice(0,2).map(line=>line.split(/[｜|]/).map(cell=>cell.trim()))
  if (rows.length !== 2 || rows.some(row=>row.length !== 3 || !row[0] || row[0].length>10)) return
  if (rows[0]![0] === rows[1]![0]) return
  const pairs = rows.map(row=>row.slice(1).map(cell=>/^(.{1,10}?)\s+(\d+(?:\.\d+)?(\/\d+|[%％]|\s*[条次个项例])?)$/.exec(cell)))
  const [a,b] = pairs
  if (!a || !b || !a[0] || !a[1] || !b[0] || !b[1]) return
  if (a[0][1] !== b[0][1] || a[1][1] !== b[1][1] || a[0][1]===a[1][1]) return
  const units = [...a, ...b].map(cell=>cell?.[3]?.trim().replace(/^\/\d+$/, '/').replace('％', '%') ?? '')
  if (new Set(units).size !== 1) return
  return [['组别',a[0][1]!,a[1][1]!],[rows[0]![0]!,a[0][2]!,a[1][2]!],[rows[1]![0]!,b[0][2]!,b[1][2]!]]
}

function prose(value:string) {
  const [lead, ...rest] = value.split(/｜|\s+\|\s+/).map(segment=>segment.trim()).filter(Boolean)
  if (!lead || !rest.length) return value
  return lead + (/[:：]$/.test(lead) ? '' : '：') + rest.join('；')
}

export function slideLayout(page:Page, index:number, theme:Theme) {
  const elements:Element[] = []
  const box=(x:number,y:number,w:number,h:number,color:string)=>elements.push({kind:'box',x,y,w,h,color})
  const text=(value:string,x:number,y:number,w:number,h:number,size:number,color:string,bold=false)=>
    elements.push({kind:'text',value,x,y,w,h,size,color,bold})
  const {paper,ink,accent,soft,hero,light,line} = theme
  const items=page.items.filter(item=>item.text.trim())
  const lines=items.length ? items.map(item=>item.text.trim()) : ['待补充']
  const cover=index===0
  const background=cover?hero:paper
  text(page.section,48,29,400,32,18,cover?light:accent,true)
  text(String(index+1).padStart(2,'0')+' / 03',824,29,92,32,16,cover?light:accent)
  box(48,75,864,1,cover?light:line)
  text(page.title,48,89,864,102,page.title.length>18?37:46,cover?'FFFFFF':ink,true)

  if (cover) {
    const label = items[0]?.label?.trim()
    const metric = label && !items[0]?.missingSource && lines.length > 1 && /^\d{1,5}\s*[条例组项名次份个轮]$/.test(lines[0]!) ? lines[0] : undefined
    const band=theme.id==='research'?'185568':'74405C'
    box(48,214,864,271,band)
    const metricWidth = metric ? 244 : 0
    if(metric) {
      text(metric,72,263,203,86,metric.length<5?60:42,light,true)
      text(label!,74,354,196,66,19,'FFFFFF')
      box(281,251,1,194,light)
    }
    const mainLines = metric ? lines.slice(1) : lines.map((s,i)=>items[i]?.label ? items[i].label+' · '+s : s)
    const rowHeight=220/mainLines.length
    mainLines.forEach((s,i)=>text(s,78+metricWidth,238+i*rowHeight,800-metricWidth,rowHeight-5,
      s.length>35 ? (mainLines.length===3?18:23) : (mainLines.length===1?32:24),'FFFFFF'))
  } else if(index===1) {
    const rows=items.slice(0,2).every(item=>!item.missingSource) ? comparison(lines) : undefined
    if(rows) {
      elements.push({kind:'table',rows,x:48,y:211,w:864,h:lines[2]?182:251})
      if(lines[2]) text(prose(lines[2]),52,411,856,84,21,ink)
    } else {
      const rowHeight=268/lines.length
      box(48,211,864,268,soft)
      lines.forEach((s,i)=>{
        if(i) box(76,211+i*rowHeight,808,1,line)
        text(prose(s),78,215+i*rowHeight,802,rowHeight-8,lines.length===1?(s.length>36?27:34):23,ink)
      })
    }
  } else {
    const gap=16
    const width=(864-gap*(lines.length-1))/lines.length
    lines.forEach((s,i)=>{
      const x=48+i*(width+gap)
      const label = items[i]?.label?.trim()
      const color = i===0?'FFFFFF':ink
      box(x,212,width,270,i===0?hero:soft)
      if(label) {
        text(String(i+1).padStart(2,'0'),x+20,224,width-40,29,18,i===0?light:accent)
        text(label,x+20,258,width-40,44,lines.length===3?19:23,color,true)
      } else {
        text(String(i+1).padStart(2,'0'),x+20,236,width-40,48,31,i===0?light:accent)
      }
      box(x+20,311,width-40,1,i===0?light:line)
      const size=lines.length===3?(s.length>36?18:21):lines.length===2?24:30
      text(s,x+20,325,width-40,136,size,color)
    })
  }
  return {background,elements}
}
