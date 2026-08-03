import { get, post, route } from 'remix/routes'

export const routes = route({
  assets: get('/assets/*path'),
  home: '/',
  subscribe: post('/subscribe'),
  drop: get('/drops/:slug'),
  // Shots live beside their drop on disk, so a drop's relative image URLs
  // (./001-slug/shot-1.png) resolve straight onto this route.
  shot: get('/drops/:slug/:file'),
})
