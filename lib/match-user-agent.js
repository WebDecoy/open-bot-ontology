export function matchUserAgent(agents, userAgent) {
  const normalized = userAgent.toLowerCase()
  return agents.find((agent) =>
    agent.userAgentPatterns.some((pattern) => normalized.includes(pattern))
  )
}
