export const sections = ['本周进展', '结果与问题', '下一步验证'] as const
export type Item = { text: string; label?: string; sourceIds: number[]; missingSource: boolean }
export type Page = { section: string; title: string; titleSourceIds: number[]; items: Item[] }
export type Deck = { pages: Page[]; sources: string[] }
export const sampleNotes = '本周复核了60条查询，其中标准术语和口语表达各30条，以正确文档进入前5条为命中。\n标准术语组里，关键词检索命中27条，混合检索命中26条。\n口语组里，关键词检索命中15条，混合检索命中24条。\n两轮缓存设置不同，现有耗时不能直接比较。\n下周统一缓存后重测60条查询，记录平均耗时与P95耗时。\n另补20条相近设备型号的查询，检查误匹配情况。'
export function splitNotes(notes: string) {
  return notes.split(/\r?\n|(?<=[。！？])/u).map(line => line.trim()).filter(Boolean)
}
export function exampleDeck(): Deck {
  return {
    sources: splitNotes(sampleNotes),
    pages: [
      { section: sections[0], title: '用户换种说法，还能搜到吗？', titleSourceIds: [1], items: [
        {text:'60条',label:'已复核查询',sourceIds:[1],missingSource:false},
        {text:'标准术语和口语表达各30条。',sourceIds:[1],missingSource:false},
        {text:'判定标准为正确文档进入前5条。',sourceIds:[1],missingSource:false}] },
      { section: sections[1], title: '混合检索的优势集中在口语组', titleSourceIds: [2,3], items: [
        {text:'标准术语｜关键词检索 27/30｜混合检索 26/30',sourceIds:[1,2],missingSource:false},
        {text:'口语表达｜关键词检索 15/30｜混合检索 24/30',sourceIds:[1,3],missingSource:false},
        {text:'两轮缓存设置不同，现有耗时不能直接比较。',sourceIds:[4],missingSource:false}] },
      { section: sections[2], title: '复测响应耗时，排查型号误匹配', titleSourceIds: [5,6], items: [
        {text:'重测60条查询，记录平均耗时和P95耗时。',label:'统一缓存后复测',sourceIds:[5],missingSource:false},
        {text:'补充20条相近设备型号查询，检查误匹配情况。',label:'排查型号误匹配',sourceIds:[6],missingSource:false}] },
    ],
  }
}
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('草稿结构异常，请重试。')
  return value as Record<string, unknown>
}
export function parseDeck(raw: string, sources: string[]): Deck {
  let parsed: unknown
  try { parsed = JSON.parse(raw.trim().replace(/^\x60{3}(?:json)?\s*/i, '').replace(/\s*\x60{3}$/, '')) }
  catch { throw Error('生成结果未形成完整 JSON，原始记录已保留。') }
  const rows = record(parsed).pages
  if (!Array.isArray(rows) || rows.length !== 3) throw Error('生成结果应有三页，请重试。')
  const pages = rows.map((row, index) => {
    const p = record(row)
    if (p.section !== sections[index] || typeof p.title !== 'string' || !p.title.trim() ||
        !Array.isArray(p.items) || p.items.length > 3) throw Error('第 '+(index+1)+' 页格式异常。')
    const items: Item[] = p.items.map((value: unknown) => {
      const item = record(value)
      if (typeof item.text !== 'string' || !item.text.trim()) throw Error('生成结果缺少正文。')
      const ids: unknown[] = Array.isArray(item.sourceIds) ? item.sourceIds : []
      const valid = ids.filter((id): id is number => typeof id === 'number' && Number.isInteger(id) && id >= 1 && id <= sources.length)
      const label = typeof item.label === 'string' && index !== 1 ? item.label.trim() : ''
      return { text: item.text.trim(), ...(label && {label}), sourceIds: [...new Set(valid)], missingSource: !valid.length || valid.length !== ids.length }
    })
    if (!items.length) items.push({text:'', sourceIds:[], missingSource:true})
    const titleIds: unknown[] = Array.isArray(p.titleSourceIds) ? p.titleSourceIds : []
    const titleSourceIds = titleIds.filter((id): id is number => typeof id === 'number' && Number.isInteger(id) && id >= 1 && id <= sources.length)
    return {section: sections[index]!, title: p.title.trim(), titleSourceIds, items }
  })
  return {pages, sources: [...sources]}
}
export function layoutIssue(page: Page) {
  if (!page.title.trim()) return '请填写标题'
  if (page.title.length > 24 || /[\r\n]/.test(page.title)) return '请将标题精简到一行、24 字以内'
  if (!page.items.some(item => item.text.trim())) return '请补充正文，或注明尚无记录'
  if (page.items.some(item => item.label && (item.label.length > 12 || /[\r\n]/.test(item.label)))) return '请将要点标签精简到一行、12 字以内'
  if (page.items.some(item => item.text.length > 56 || /[\r\n]/.test(item.text))) return '请将每条正文精简到 56 字以内，并移除手动换行'
  return ''
}
