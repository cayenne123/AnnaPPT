export const sections = ['本周进展', '结果与问题', '下一步验证'] as const
export type Item = { text: string; sourceIds: number[]; missingSource: boolean }
export type Page = { section: string; title: string; titleSourceIds: number[]; items: Item[] }
export type Deck = { pages: Page[]; sources: string[] }
export const sampleNotes = '本周用同一批查询比较了关键词检索和混合检索。\n混合检索找到了更多同义表达，但响应更慢。\n暂时还没统计两种方法的平均耗时。\n下周准备用同一批查询测量平均响应时间。'
export function splitNotes(notes: string) {
  return notes.split(/\r?\n|(?<=[。！？])/u).map(line => line.trim()).filter(Boolean)
}
export function exampleDeck(): Deck {
  return {
    sources: splitNotes(sampleNotes),
    pages: [
      { section: sections[0], title: '检索方案对比实验', titleSourceIds: [1], items: [{ text: '使用同一批查询，对比关键词检索与混合检索。', sourceIds: [1], missingSource: false }] },
      { section: sections[1], title: '覆盖更广，响应更慢', titleSourceIds: [2], items: [
        { text: '混合检索能找到更多同义表达。', sourceIds: [2], missingSource: false },
        { text: '观察到响应变慢，平均耗时尚待量化。', sourceIds: [2, 3], missingSource: false }] },
      { section: sections[2], title: '量化两种方案的耗时差异', titleSourceIds: [4], items: [{ text: '用同一批查询测量两种方法的平均响应时间。', sourceIds: [4], missingSource: false }] },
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
      return { text: item.text.trim(), sourceIds: [...new Set(valid)], missingSource: !valid.length || valid.length !== ids.length }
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
  if (page.items.some(item => item.text.length > 56 || /[\r\n]/.test(item.text))) return '请将每条正文精简到 56 字以内，并移除手动换行'
  return ''
}
