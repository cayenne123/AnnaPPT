export const templates = [
  { id:'research', name:'深蓝研究', ink:'162947', paper:'F5F6FA', accent:'3156C8', soft:'E6EBFA' },
  { id:'editorial', name:'暖白手记', ink:'402C24', paper:'FAF4E9', accent:'A3452B', soft:'F1E5D6' },
] as const
export type Theme = typeof templates[number]
