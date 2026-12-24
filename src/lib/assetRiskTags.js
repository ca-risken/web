export function assetTagRisk(asset, signal) {
  const risks = asset?.risk_information || []
  if (
    signal === 'internet_facing' &&
    risks.some(
      (risk) => risk.kind === 'internet' && risk.detail === 'public-facing'
    )
  ) {
    return { value: 'yes', label: 'internet', tag: 'public-facing' }
  }
  if (
    signal === 'automatable' &&
    risks.some(
      (risk) => risk.kind === 'automatable' && risk.detail === 'automatable'
    )
  ) {
    return { value: 'yes', label: 'automatable', tag: 'automatable' }
  }
  if (signal === 'environment') {
    for (const env of ['prod', 'stg', 'dev', 'test']) {
      if (risks.some((r) => r.kind === 'environment' && r.detail === env))
        return {
          value: env,
          label: 'environment_' + env,
          tag: 'environment:' + env,
        }
    }
  }
  if (signal !== 'exploitation') return null
  if (risks.some((risk) => risk.kind === 'exploit' && risk.detail === 'KEV')) {
    return { value: 'active', label: 'kev', tag: 'kev' }
  }
  if (
    risks.some(
      (risk) => risk.kind === 'exploit' && risk.detail === 'PUBLIC_POC'
    )
  ) {
    return { value: 'public_poc', label: 'exploit', tag: 'public-poc' }
  }
  return null
}

export function assetRiskColor(value) {
  if (['yes', 'active', 'prod'].includes(value)) return 'red-darken-2'
  if (['public_poc', 'stg'].includes(value)) return 'amber-darken-2'
  if (['dev', 'test'].includes(value)) return 'blue-darken-2'
  return 'grey-lighten-1'
}
