import { readFileSync } from 'node:fs'
import { defineMiddleware } from 'astro:middleware'

const { agents } = JSON.parse(readFileSync(process.env.CRAWLER_FIXTURE_REGISTRY, 'utf8'))

export const onRequest = defineMiddleware((context, next) => {
  const userAgent = (context.request.headers.get('user-agent') ?? '').toLowerCase()
  context.locals.crawlerCandidate = agents.find(agent =>
    agent.userAgentPatterns.some(pattern => userAgent.includes(pattern)),
  )?.id ?? null
  return next()
})
