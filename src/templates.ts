export const templates = [
  {id:'research', name:'潮汐蓝', paper:'F1F6F6', ink:'102F43', accent:'126C77', soft:'D5EAEA', hero:'123B50', light:'B9ECE2', line:'A8CACC'},
  {id:'editorial', name:'莓果书页', paper:'FCF5EF', ink:'39293A', accent:'8B405B', soft:'F0DEE2', hero:'522F49', light:'FFDDD2', line:'D1B5BF'},
] as const
export type Theme = typeof templates[number]
