import available from './movies.json'
export function movie(name:string){return '/clips/'+name+((available as string[]).includes(name)?'.mp4':'.webm')}
