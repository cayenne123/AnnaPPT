import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { exampleDeck, layoutIssue, parseDeck, sections } from '../src/deck.ts'
import { createDeck } from '../src/sampleDeck.ts'
import { slideLayout } from '../src/slideLayout.ts'
import { templates } from '../src/templates.ts'

const require = createRequire(import.meta.url)
const Zip = createRequire(require.resolve('pptxgenjs'))('jszip')

async function resultXml(deck, theme) {
  const zip = await Zip.loadAsync(await createDeck(deck, theme).write({ outputType: 'nodebuffer' }))
  return zip.file('ppt/slides/slide2.xml').async('string')
}

test('two groups with hit counts still export a native table', async () => {
  const deck = exampleDeck()
  deck.pages[1].items[0].text = '标准术语组｜关键词检索 27条｜混合检索 26条'
  deck.pages[1].items[1].text = '口语组｜关键词检索 15条｜混合检索 24条'

  for (const theme of templates) {
    const layout = slideLayout(deck.pages[1], 1, theme)
    assert.deepEqual(layout.elements.find(e => e.kind === 'table')?.rows, [
      ['组别', '关键词检索', '混合检索'],
      ['标准术语组', '27条', '26条'],
      ['口语组', '15条', '24条'],
    ])
    assert.match(await resultXml(deck, theme), /<a:tbl>/)
  }
})

test('a staged experiment keeps the two sample sizes and qualitative findings distinct', async () => {
  const sources = [
    '删掉了6条重复查询，现在正式查询集是48条。',
    '把查询集扩到30条，两个方案都跑了。',
    '人工看结果时，大概有7条查询是关键词检索没找到、混合检索找到了相关材料，没有做双人标注。',
    '关键词检索在几个缩写查询上更直接。',
    '耗时差异还没有量化，不能写耗时增加30%。',
    '下周用同一批48条查询在同一环境复测。优先使用服务端耗时，否则注明前端等待时间。',
    '偏题段落是否影响最终答案准确性，可能需要人工抽看。',
  ]
  const pages = [
    {
      section: sections[0], title: '完成检索方案阶段对比', titleSourceIds: [2],
      items: [
        { text: '48条', label: '正式查询总数', sourceIds: [1] },
        { text: '已用其中30条完成两种方法的对比。', sourceIds: [2] },
      ],
    },
    {
      section: sections[1], title: '混合检索在部分查询中补充召回', titleSourceIds: [3],
      items: [
        { text: '人工初判｜约7条仅混合检索找到相关材料，尚未做双人标注。', sourceIds: [3] },
        { text: '缩写查询｜关键词检索在几条查询上更直接。', sourceIds: [4] },
        { text: '耗时差异尚未量化。', sourceIds: [5] },
      ],
    },
    {
      section: sections[2], title: '复测耗时并核对结果质量', titleSourceIds: [6, 7],
      items: [
        { text: '用48条查询同环境复测，优先用服务端耗时，否则注明前端等待时间。', label: '统一口径复测', sourceIds: [6] },
        { text: '偏题段落是否影响答案准确性，可考虑人工抽查。', label: '待验证问题', sourceIds: [7] },
      ],
    },
  ]
  const deck = parseDeck(JSON.stringify({ pages }), sources)

  for (const theme of templates) {
    const [progress, result, plan] = deck.pages.map((page, index) => {
      assert.equal(layoutIssue(page), '')
      return slideLayout(page, index, theme).elements
    })
    assert(progress.some(e => e.kind === 'text' && e.value === '正式查询总数'))
    assert(progress.some(e => e.kind === 'text' && e.value.includes('已用其中30条')))
    assert(!result.some(e => e.kind === 'table'))
    const xml = await resultXml(deck, theme)
    assert.match(xml, /人工初判：约7条/)
    assert.doesNotMatch(xml, /<a:tbl>|｜/)
    assert(plan.some(e => e.kind === 'text' && e.bold && e.value === '待验证问题'))
    assert(plan.some(e => e.kind === 'text' && !e.bold && e.value.includes('可考虑')))
  }
})
