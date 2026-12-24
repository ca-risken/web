import { mergeProps } from 'vue'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { parse } from 'vue/compiler-sfc'
const { descriptor } = parse(readFileSync(new URL('../src/component/finding/FindingAssetList.vue', import.meta.url), 'utf8'))
const { default: assetComponent } = await import('data:text/javascript;base64,' + Buffer.from('const assetTagRisk = () => null, assetRiskColor = () => "grey-lighten-1"; const mergeProps = () => ({}); const FindingTable = {}, FindingPackageList = {}, VDataTableServer = {}, BottomSnackBar = {};\n' + descriptor.script.content.replace(/^import[^\n]*\n/gm, '')).toString('base64'))
test('asset icons support RISKEN types, native source types and omitted google prefix', () => {
  const cases = [
    ['Workload', 'mdi-kubernetes'],
    ['Image', 'mdi-docker'],
    ['VM', 'mdi-server'],
    ['S3Bucket', 'mdi-bucket-outline'],
    ['RDSInstance', 'mdi-database'],
    ['IAMUser', 'mdi-account'],
    ['google.compute.Instance', 'mdi-server'],
    ['compute.Instance', 'mdi-server'],
    ['google.cloud.storage.Bucket', 'mdi-bucket-outline'],
    ['cloud.storage.Bucket', 'mdi-bucket-outline'],
    ['google.cloud.sql.Instance', 'mdi-database'],
    ['google.iam.ServiceAccount', 'mdi-account-key'],
    ['google.artifactregistry.Repository', 'mdi-docker'],
    ['google.container.Cluster', 'mdi-kubernetes'],
    ['google.cloud.kms.CryptoKey', 'mdi-key'],
    ['google.cloud.bigquery.Dataset', 'mdi-database-search'],
    ['Storage', 'mdi-bucket-outline'],
    ['CloudTrail', 'mdi-text-box-outline'],
    ['SQS', 'mdi-tray-full'],
    ['google.newservice.NewResource', 'mdi-cube-outline'],
    ['Resource', 'mdi-cube-outline'],
    ['cloud', 'mdi-cube-outline'],
    ['constructor', 'mdi-cube-outline'],
    ['Unknown', 'mdi-help-circle-outline'],
    ['', 'mdi-help-circle-outline'],
  ]
  for (const [type, icon] of cases)
    assert.equal(assetComponent.methods.assetTypeIcon(type), icon, type)
})

test('Google resource labels are short and preserve unknown resource names', () => {
  const cases = [
    ['google.compute.Instance', 'Compute Engine'],
    ['compute.Instance', 'Compute Engine'],
    ['VM', 'Compute Engine'],
    ['google.cloud.storage.Bucket', 'Cloud Storage'],
    ['storage.Bucket', 'Cloud Storage'],
    ['Storage', 'Storage'],
    ['google.container.Cluster', 'GKE'],
    ['google.cloud.sql.Instance', 'Cloud SQL'],
    ['Workload', 'Workload'],
    ['Image', 'Image'],
    ['EC2Instance', 'EC2'],
    ['S3Bucket', 'S3'],
    ['google.newservice.LongResource', 'newservice.LongResource'],
    ['', ''],
  ]
  for (const [type, label] of cases)
    assert.equal(assetComponent.methods.assetTypeLabel(type), label, type)
})

test('generic Storage labels use Cloud Storage only for Google sources', () => {
  assert.equal(
    assetComponent.methods.assetTypeLabel('Storage', ['google:cloudsploit']),
    'Cloud Storage'
  )
  assert.equal(
    assetComponent.methods.assetTypeLabel('Storage', ['aws:cloudsploit']),
    'Storage'
  )
})
