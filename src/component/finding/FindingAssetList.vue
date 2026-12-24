<template>
  <div>
    <v-alert v-if="error" type="error" class="my-2">
      {{ $t('assetView.error') }}
      <v-btn variant="text" @click="refresh(options)">{{
        $t('assetView.retry')
      }}</v-btn>
    </v-alert>
    <p
      v-if="!loading && !error && totalFindingCount !== null"
      class="asset-summary"
      role="status"
    >
      <v-icon size="18" aria-hidden="true">mdi-layers-triple-outline</v-icon>
      {{
        $t('assetView.summary', {
          findings: Number(totalFindingCount).toLocaleString(),
          assets: total.toLocaleString(),
        })
      }}
    </p>
    <v-data-table-server
      class="asset-table"
      :headers="headers"
      :items="assets"
      :items-length="total"
      :loading="loading"
      :aria-busy="loading"
      v-model:items-per-page="itemsPerPage"
      v-model:page="page"
      :items-per-page-options="[
        { value: 20, title: '20' },
        { value: 50, title: '50' },
        { value: 100, title: '100' },
      ]"
      v-model:sort-by="sortBy"
      item-value="rowKey"
      show-expand
      v-model:expanded="expanded"
      @update:options="refresh"
      @update:expanded="expand"
    >
      <template #loading>
        <div class="asset-loading" role="status" aria-live="polite">
          <img
            src="/static/m.png"
            alt=""
            width="64"
            height="64"
            class="asset-loading-logo"
          />
          <p class="asset-loading-title">{{ $t('assetView.loading') }}</p>
          <p class="asset-loading-hint">{{ $t('assetView.loadingHint') }}</p>
        </div>
      </template>
      <template v-slot:[`item.asset_type`]="{ item }">
        <span class="asset-type" :title="item.raw.asset_type"
          ><v-icon size="20" aria-hidden="true">{{
            assetTypeIcon(item.raw.asset_type)
          }}</v-icon
          ><span class="asset-type-label">{{
            assetTypeLabel(item.raw.asset_type, item.raw.data_sources)
          }}</span></span
        >
      </template>
      <template v-slot:[`item.asset_name`]="{ item }">
        <div class="d-flex align-start asset-name-cell">
          <button
            class="asset-name"
            :class="{ 'asset-name-full': fullNames[item.raw.rowKey] }"
            :aria-label="item.raw.asset_name"
            :aria-expanded="!!fullNames[item.raw.rowKey]"
            @click="fullNames[item.raw.rowKey] = !fullNames[item.raw.rowKey]"
          >
            <span class="asset-short-name">{{ shortName(item.raw) }}</span>
            <span
              v-if="item.raw.asset_name !== shortName(item.raw)"
              class="asset-path"
              >{{
                fullNames[item.raw.rowKey]
                  ? item.raw.asset_name
                  : displayName(item.raw)
              }}</span
            >
          </button>
          <v-btn
            icon="mdi-content-copy"
            variant="text"
            size="x-small"
            :aria-label="$t('assetView.copyName')"
            @click="copyName(item.raw.asset_name)"
          />
        </div>
      </template>
      <template v-slot:[`item.risk_information`]="{ item }">
        <div class="risk-icons">
          <v-tooltip
            v-for="(icon, signal) in riskSignals"
            :key="signal"
            location="top"
          >
            <template #activator="{ props }">
              <v-icon
                v-bind="props"
                :color="assetRiskColor(assetTagRisk(item.raw, signal)?.value)"
                size="18"
                :aria-label="savedRiskLabel(item.raw, signal)"
                role="img"
                aria-hidden="false"
                tabindex="0"
                >{{ icon }}</v-icon
              >
            </template>
            {{ savedRiskLabel(item.raw, signal) }}
          </v-tooltip>
        </div>
      </template>
      <template v-slot:[`item.finding_count`]="{ item }">
        <span class="asset-count">{{
          $t('assetView.countValue', { count: item.raw.finding_count })
        }}</span>
      </template>
      <template
        v-slot:[`item.data-table-expand`]="{ item, isExpanded, toggleExpand }"
      >
        <v-btn
          :icon="isExpanded(item) ? 'mdi-chevron-up' : 'mdi-chevron-down'"
          variant="text"
          size="small"
          :aria-label="
            $t('assetView.showFindings', { count: item.raw.finding_count })
          "
          :aria-expanded="isExpanded(item)"
          @click="toggleExpand(item)"
        />
      </template>
      <template v-slot:[`item.data_source`]="{ item }">
        <span v-if="!item.raw.data_sources?.length">—</span>
        <v-tooltip
          v-for="source in sourceIcons(item.raw.data_sources)"
          :key="source.key"
        >
          <template v-slot:activator="{ props }">
            <v-avatar
              v-if="source.key === 'RISKEN'"
              v-bind="props"
              size="30"
              class="mx-1"
            >
              <img src="/static/m.png" :alt="source.label" />
            </v-avatar>
            <v-icon
              v-else
              v-bind="props"
              :color="dataSourceIconColor(source.source)"
              :aria-label="source.label"
              class="mx-1"
            >
              {{ dataSourceIcon(source.source) }}
            </v-icon>
          </template>
          <div v-for="name in source.sources" :key="name">{{ name }}</div>
        </v-tooltip>
      </template>
      <template v-slot:[`item.score`]="{ item }">
        <v-chip variant="flat" :color="scoreColor(item.raw.max_score || 0)">
          {{ formatScore(item.raw.max_score || 0) }}
        </v-chip>
      </template>
      <template v-slot:expanded-row="{ columns, item }">
        <tr class="asset-detail-row">
          <td :colspan="columns.length" class="asset-detail-cell">
            <template v-if="hasSCC(item.raw)">
              <div class="candidate-heading">
                <v-icon size="20" color="primary" aria-hidden="true"
                  >mdi-wrench-outline</v-icon
                >
                <h3>{{ $t('assetView.remediationCandidates') }}</h3>
                <span
                  v-if="
                    details[item.raw.rowKey] &&
                    !details[item.raw.rowKey].loading &&
                    !details[item.raw.rowKey].error
                  "
                  class="candidate-total"
                  >{{
                    $t('assetView.categoryCount', {
                      count: details[item.raw.rowKey].total,
                    })
                  }}</span
                >
              </div>
              <v-progress-linear
                v-if="details[item.raw.rowKey]?.loading"
                indeterminate
              />
              <v-alert v-if="details[item.raw.rowKey]?.error" type="error">
                {{ $t('assetView.error') }}
                <v-btn variant="text" @click="loadDetail(item.raw, 1)">{{
                  $t('assetView.retry')
                }}</v-btn>
              </v-alert>
              <finding-package-list
                :key="
                  JSON.stringify([
                    item.raw.rowKey,
                    details[item.raw.rowKey]?.page,
                  ])
                "
                :asset="item.raw"
                :packages="details[item.raw.rowKey]?.packages || []"
                :load-details="loadDetails"
                :load-packages="loadPackages"
                :actions="actions"
                :score-color="scoreColor"
                :format-score="formatScore"
                :status-color="statusColor"
                :vulnerability="vulnerability"
              />
              <div
                v-if="details[item.raw.rowKey]?.total > 20"
                class="d-flex justify-end align-center mt-2"
              >
                <v-btn
                  variant="text"
                  :disabled="
                    details[item.raw.rowKey].page <= 1 ||
                    details[item.raw.rowKey].loading
                  "
                  @click="
                    loadDetail(item.raw, details[item.raw.rowKey].page - 1)
                  "
                  >{{ $t('assetView.previous') }}</v-btn
                >
                <span
                  >{{ details[item.raw.rowKey].page }} /
                  {{
                    Math.max(1, Math.ceil(details[item.raw.rowKey].total / 20))
                  }}</span
                >
                <v-btn
                  variant="text"
                  :disabled="
                    details[item.raw.rowKey].page * 20 >=
                      details[item.raw.rowKey].total ||
                    details[item.raw.rowKey].loading
                  "
                  @click="
                    loadDetail(item.raw, details[item.raw.rowKey].page + 1)
                  "
                  >{{ $t('assetView.next') }}</v-btn
                >
              </div>
            </template>
            <template v-if="hasDirectFindings(item.raw)">
              <v-progress-linear
                v-if="directDetails[item.raw.rowKey]?.loading"
                indeterminate
              />
              <v-alert
                v-if="directDetails[item.raw.rowKey]?.error"
                type="error"
              >
                {{ $t('assetView.error') }}
                <v-btn variant="text" @click="loadFindings(item.raw, 1)">{{
                  $t('assetView.retry')
                }}</v-btn>
              </v-alert>
              <finding-table
                :items="directDetails[item.raw.rowKey]?.items || []"
                :actions="actions"
                :score-color="scoreColor"
                :format-score="formatScore"
                :status-color="statusColor"
                :vulnerability="vulnerability"
              />
              <div
                v-if="directDetails[item.raw.rowKey]?.total > 20"
                class="d-flex justify-end align-center mt-2"
              >
                <v-btn
                  variant="text"
                  :disabled="
                    directDetails[item.raw.rowKey].page <= 1 ||
                    directDetails[item.raw.rowKey].loading
                  "
                  @click="
                    loadFindings(
                      item.raw,
                      directDetails[item.raw.rowKey].page - 1
                    )
                  "
                  >{{ $t('assetView.previous') }}</v-btn
                >
                <span
                  >{{ directDetails[item.raw.rowKey].page }} /
                  {{
                    Math.ceil(directDetails[item.raw.rowKey].total / 20)
                  }}</span
                >
                <v-btn
                  variant="text"
                  :disabled="
                    directDetails[item.raw.rowKey].page * 20 >=
                      directDetails[item.raw.rowKey].total ||
                    directDetails[item.raw.rowKey].loading
                  "
                  @click="
                    loadFindings(
                      item.raw,
                      directDetails[item.raw.rowKey].page + 1
                    )
                  "
                  >{{ $t('assetView.next') }}</v-btn
                >
              </div>
            </template>
          </td>
        </tr>
      </template>
    </v-data-table-server>
    <bottom-snack-bar ref="snackbar" />
  </div>
</template>
<script>
import { assetTagRisk, assetRiskColor } from '@/lib/assetRiskTags'
import { mergeProps } from 'vue'
import FindingPackageList from './FindingPackageList.vue'
import FindingTable from './FindingTable.vue'
import BottomSnackBar from '@/component/widget/snackbar/BottomSnackBar.vue'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
export default {
  components: {
    VDataTableServer,
    BottomSnackBar,
    FindingPackageList,
    FindingTable,
  },
  props: {
    scoreColor: { type: Function, required: true },
    dataSourceIcon: { type: Function, required: true },
    dataSourceIconColor: { type: Function, required: true },
    formatScore: { type: Function, required: true },
    statusColor: { type: Function, required: true },
    loadAssets: { type: Function, required: true },
    openFinding: { type: Function, required: true },
    loadDetails: { type: Function, required: true },
    loadPackages: { type: Function, required: true },
    actions: { type: Function, required: true },
    organizationMode: Boolean,
  },
  data: () => ({
    riskSignals: {
      internet_facing: 'mdi-earth',
      exploitation: 'mdi-bug-outline',
      automatable: 'mdi-robot-outline',
      environment: 'mdi-server',
    },
    openingRisk: null,
    page: 1,
    itemsPerPage: 20,
    sortBy: [{ key: 'score', order: 'desc' }],
    assets: [],
    total: 0,
    totalFindingCount: null,
    loading: false,
    error: false,
    details: {},
    directDetails: {},
    expanded: [],
    fullNames: {},
    sequence: 0,
    alive: true,
    options: {},
  }),
  computed: {
    headers() {
      return [
        { title: this.$t('assetView.type'), key: 'asset_type' },
        { title: this.$t('assetView.name'), key: 'asset_name', width: 352 },
        {
          title: this.$t('assetView.dataSource'),
          key: 'data_source',
          sortable: false,
        },
        ...(this.organizationMode
          ? [{ title: this.$t('assetView.project'), key: 'project_id' }]
          : []),
        { title: this.$t('assetView.score'), key: 'score' },
        {
          title: this.$t('assetView.riskInformation'),
          key: 'risk_information',
          sortable: false,
          width: 112,
        },
        { title: this.$t('assetView.count'), key: 'finding_count' },
      ].map((header) => ({
        ...header,
        align: header.key === 'asset_name' ? 'start' : 'center',
      }))
    },
  },
  beforeUnmount() {
    this.alive = false
    this.sequence++
  },
  methods: {
    assetTagRisk,
    assetRiskColor,
    savedRiskLabel(asset, signal) {
      const stored = assetTagRisk(asset, signal)
      if (!stored)
        return (
          this.$t('assetView.signals.' + signal) +
          ': ' +
          this.$t('assetView.riskTagUnknown')
        )
      return (
        this.$t('assetView.riskLabels.' + stored.label) +
        ' — ' +
        this.$t('assetView.savedRiskTag', { tag: stored.tag })
      )
    },
    hasSCC(asset) {
      return (asset.data_sources || []).includes('google:scc')
    },
    hasDirectFindings(asset) {
      return (asset.data_sources || []).some(
        (source) => source !== 'google:scc'
      )
    },
    async loadFindings(asset, page) {
      const sequence = this.sequence
      this.directDetails[asset.rowKey] = {
        loading: true,
        error: false,
        items: [],
        total: 0,
        page,
      }
      const entry = this.directDetails[asset.rowKey]
      try {
        const result = await this.loadDetails(asset, page, null)
        if (
          this.alive &&
          sequence === this.sequence &&
          this.directDetails[asset.rowKey] === entry
        )
          Object.assign(entry, result)
      } catch {
        entry.error = true
      } finally {
        entry.loading = false
      }
    },
    mergeProps,
    sourceIcons(sources = []) {
      const icons = new Map()
      for (const source of sources || []) {
        const key = source.startsWith('aws:')
          ? 'aws'
          : source.startsWith('google:')
          ? 'google'
          : source
        if (!icons.has(key)) icons.set(key, { key, source, sources: [] })
        const group = icons.get(key)
        if (!group.sources.includes(source)) group.sources.push(source)
      }
      return [...icons.values()].map((group) => ({
        ...group,
        label: group.sources.join(', '),
      }))
    },
    assetTypeIcon(type) {
      if (!type) return 'mdi-help-circle-outline'
      const resourceIcons = {
        Image: 'mdi-docker',
        Workload: 'mdi-kubernetes',
        VM: 'mdi-server',
        EC2Instance: 'mdi-server',
        EC2SecurityGroup: 'mdi-shield-outline',
        IAMUser: 'mdi-account',
        IAMRole: 'mdi-account-key',
        S3Bucket: 'mdi-bucket-outline',
        LambdaFunction: 'mdi-function-variant',
        RDSInstance: 'mdi-database',
        EKSCluster: 'mdi-kubernetes',
        KMSKey: 'mdi-key',
        SNSTopic: 'mdi-bell-outline',
        SQSQueue: 'mdi-tray-full',
        SecretsManagerSecret: 'mdi-lock-outline',
        Unknown: 'mdi-help-circle-outline',
      }
      if (typeof resourceIcons[type] === 'string') return resourceIcons[type]
      const parts = type.replace(/^google\./, '').split('.')
      const service = (
        parts[0] === 'cloud' && parts.length > 1 ? parts[1] : parts[0]
      ).toLowerCase()
      const serviceIcons = {
        compute: 'mdi-server',
        ec2: 'mdi-server',
        storage: 'mdi-bucket-outline',
        s3: 'mdi-bucket-outline',
        iam: 'mdi-account-key',
        container: 'mdi-kubernetes',
        eks: 'mdi-kubernetes',
        k8s: 'mdi-kubernetes',
        rbac: 'mdi-kubernetes',
        artifactregistry: 'mdi-docker',
        containerregistry: 'mdi-docker',
        sql: 'mdi-database',
        sqladmin: 'mdi-database',
        rds: 'mdi-database',
        spanner: 'mdi-database',
        bigquery: 'mdi-database-search',
        functions: 'mdi-function-variant',
        cloudfunctions: 'mdi-function-variant',
        lambda: 'mdi-function-variant',
        kms: 'mdi-key',
        cloudkms: 'mdi-key',
        secretsmanager: 'mdi-lock-outline',
        secretmanager: 'mdi-lock-outline',
        logging: 'mdi-text-box-outline',
        cloudtrail: 'mdi-text-box-outline',
        pubsub: 'mdi-message-outline',
        sns: 'mdi-bell-outline',
        sqs: 'mdi-tray-full',
        dns: 'mdi-dns',
        cloudfront: 'mdi-web',
        cloudresourcemanager: 'mdi-folder-outline',
        resourcemanager: 'mdi-folder-outline',
      }
      return typeof serviceIcons[service] === 'string'
        ? serviceIcons[service]
        : 'mdi-cube-outline'
    },
    assetTypeLabel(type, sources = []) {
      if (
        type === 'Storage' &&
        sources.length &&
        sources.every((source) => source.startsWith('google:'))
      )
        return 'Cloud Storage'
      const native = (type || '').replace(/^google\./, '')
      const googleLabels = {
        'compute.Instance': 'Compute Engine',
        'compute.Disk': 'GCE Disk',
        'compute.Network': 'VPC',
        'compute.Subnetwork': 'VPC Subnet',
        'compute.Firewall': 'VPC Firewall',
        'storage.Bucket': 'Cloud Storage',
        'cloud.storage.Bucket': 'Cloud Storage',
        'container.Cluster': 'GKE',
        'cloud.sql.Instance': 'Cloud SQL',
        'cloud.sql.DatabaseInstance': 'Cloud SQL',
        'artifactregistry.Repository': 'Artifact Registry',
        'artifactregistry.DockerImage': 'Image',
        'cloud.kms.CryptoKey': 'Cloud KMS Key',
        'iam.ServiceAccount': 'Service Account',
        'iam.ServiceAccountKey': 'Service Account Key',
        'cloud.functions.CloudFunction': 'Cloud Functions',
        'cloud.bigquery.Dataset': 'BigQuery Dataset',
        'spanner.Instance': 'Spanner',
        'pubsub.Topic': 'Pub/Sub Topic',
        'pubsub.Subscription': 'Pub/Sub Subscription',
        'logging.LogBucket': 'Log Bucket',
      }
      if (Object.prototype.hasOwnProperty.call(googleLabels, native))
        return googleLabels[native]
      return (
        {
          VM: 'Compute Engine',
          EC2Instance: 'EC2',
          IAMUser: 'IAM User',
          IAMRole: 'IAM Role',
          S3Bucket: 'S3',
          EC2SecurityGroup: 'EC2 Security Group',
          LambdaFunction: 'Lambda Function',
          RDSInstance: 'RDS Instance',
          EKSCluster: 'EKS Cluster',
          KMSKey: 'KMS Key',
          SNSTopic: 'SNS Topic',
          SQSQueue: 'SQS Queue',
          SecretsManagerSecret: 'Secrets Manager Secret',
        }[type] || native
      )
    },
    riskGroups(asset) {
      return [
        { kind: 'internet', icon: 'mdi-earth', color: 'orange-darken-3' },
        { kind: 'exploit', icon: 'mdi-code-tags', color: 'orange-darken-3' },
      ]
        .map((risk) => {
          const evidence = (asset.risk_information || []).filter(
            (item) => item.kind === risk.kind
          )
          const hasKEV = evidence.some((item) => item.detail === 'KEV')
          return {
            ...risk,
            color: hasKEV ? 'red-darken-2' : risk.color,
            label: this.$t(
              'assetView.riskLabels.' + (hasKEV ? 'kev' : risk.kind)
            ),
            evidence,
          }
        })
        .filter((risk) => risk.evidence.length)
    },
    async openRiskEvidence(asset, id) {
      this.openingRisk = asset.rowKey + ':' + id
      try {
        await this.openFinding(asset, id)
      } catch {
        this.$refs.snackbar.notifyError(this.$t('assetView.error'))
      } finally {
        this.openingRisk = null
      }
    },
    async copyName(name) {
      try {
        await navigator.clipboard.writeText(name)
        this.$refs.snackbar.notifyInfo(this.$t('assetView.nameCopied'))
      } catch {
        this.$refs.snackbar.notifyError(this.$t('assetView.copyFailed'))
      }
    },
    async refresh(options) {
      this.options = options
      const sequence = ++this.sequence
      this.loading = true
      this.error = false
      this.totalFindingCount = null
      this.assets = []
      this.details = {}
      this.directDetails = {}
      this.expanded = []
      this.fullNames = {}
      try {
        const list = await this.loadAssets(options)
        if (!this.alive || sequence !== this.sequence) return
        this.assets = (list.assets || []).map((a) => ({
          ...a,
          rowKey: JSON.stringify([a.project_id, a.asset_type, a.asset_key]),
        }))
        this.total = list.total || 0
        this.totalFindingCount = list.total_finding_count ?? null
      } catch {
        if (this.alive && sequence === this.sequence) this.error = true
      } finally {
        if (this.alive && sequence === this.sequence) this.loading = false
      }
    },
    expand(keys) {
      for (const key of keys) {
        const asset = this.assets.find((a) => a.rowKey === key)
        if (!asset) continue
        if (this.hasSCC(asset) && !this.details[key]) this.loadDetail(asset, 1)
        if (this.hasDirectFindings(asset) && !this.directDetails[key])
          this.loadFindings(asset, 1)
      }
    },
    async loadDetail(asset, page) {
      const sequence = this.sequence
      this.details[asset.rowKey] = {
        loading: true,
        error: false,
        items: [],
        total: 0,
        page,
      }
      const entry = this.details[asset.rowKey]
      try {
        const result = await this.loadPackages(asset, page)
        if (
          !this.alive ||
          sequence !== this.sequence ||
          this.details[asset.rowKey] !== entry
        )
          return
        Object.assign(entry, result)
      } catch {
        entry.error = true
      } finally {
        entry.loading = false
      }
    },
    shortName(asset) {
      return (
        this.displayName(asset)?.split('/').filter(Boolean).pop() ||
        asset.asset_name
      )
    },
    displayName(asset) {
      if (asset.asset_type !== 'Image') return asset.asset_name
      return (asset.asset_name || '').replace(
        /(@sha256:)([a-fA-F0-9]{64})/g,
        (_, prefix, hash) => prefix + hash.slice(0, 12) + '…'
      )
    },
    vulnerability(data, additional = false) {
      try {
        const report = typeof data === 'string' ? JSON.parse(data) : data
        const f = report?.finding || {}
        const v = f.vulnerability || {}
        const lines = []
        if (v.cve?.id) lines.push(v.cve.id)
        for (const [label, pkg] of [
          ['package', v.offending_package],
          ['fixedPackage', v.fixed_package],
        ]) {
          if (pkg?.package_name || pkg?.packageName)
            lines.push(
              this.$t('assetView.' + label) +
                ': ' +
                [
                  pkg.package_name || pkg.packageName,
                  pkg.package_version || pkg.packageVersion,
                ]
                  .filter(Boolean)
                  .join(' / ')
            )
        }
        const locations = []
        for (const c of [
          f.container,
          ...(f.kubernetes?.objects || []).flatMap((o) => o.containers || []),
        ]) {
          if (c?.image_id || c?.uri)
            locations.push(
              this.$t('assetView.image') +
                ': ' +
                [...new Set([c.uri, c.image_id].filter(Boolean))].join(' / ')
            )
        }
        for (const file of [
          ...(f.files || []),
          ...(v.offending_package?.files || []),
        ]) {
          if (file.path)
            locations.push(this.$t('assetView.files') + ': ' + file.path)
        }
        return [...new Set(additional ? locations : lines)]
      } catch {
        return []
      }
    },
  },
}
</script>
<style scoped>
.asset-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 40px 16px;
  text-align: center;
}
.asset-loading-logo {
  object-fit: contain;
  animation: asset-loading-pulse 1.6s ease-in-out infinite;
}
.asset-loading-title {
  margin: 0;
  font-size: 14px;
}
.asset-loading-hint {
  margin: 0;
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}
@keyframes asset-loading-pulse {
  50% {
    opacity: 0.4;
  }
}
@media (prefers-reduced-motion: reduce) {
  .asset-loading-logo {
    animation: none;
  }
}

.risk-icons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 52px;
}
.risk-icons :deep(.v-icon) {
  font-size: 14px;
}
.risk-empty {
  font-family: inherit;
  font-size: 0.8125rem;
  font-weight: 400;
  color: rgba(var(--v-theme-on-surface), 0.28);
}
.risk-evidence {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-height: 240px;
  overflow-y: auto;
}
.asset-name {
  display: block;
  cursor: pointer;
  color: inherit;
  text-align: left;
  flex: 1;
  min-width: 0;
  max-width: 320px;
  overflow-wrap: anywhere;
}
.asset-name-cell {
  width: 320px;
  gap: 4px;
  padding: 16px 0;
}
.asset-short-name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-weight: 600;
  font-size: 0.875rem;
  line-height: 1.5;
}
.asset-path {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-top: 5px;
  font-size: 0.75rem;
  line-height: 1.5;
  color: rgba(var(--v-theme-on-surface), 0.55);
}
.asset-name-full .asset-path,
.asset-name-full .asset-short-name {
  display: block;
  -webkit-line-clamp: unset;
}
.asset-summary {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 16px 0 12px;
  font-size: 0.8125rem;
  color: rgba(var(--v-theme-on-surface), 0.7);
}
.asset-type {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8125rem;
  color: rgba(var(--v-theme-on-surface), 0.7);
}
.asset-type-label {
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.asset-type :deep(.v-icon) {
  flex-shrink: 0;
}
.asset-count {
  display: inline-block;
  min-width: 52px;
  padding: 4px 12px;
  border-radius: 14px;
  background: rgba(var(--v-theme-on-surface), 0.06);
  font-size: 0.8125rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.asset-table {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  overflow: hidden;
}
.asset-table :deep(.v-data-table__thead > tr > th) {
  background: rgba(var(--v-theme-on-surface), 0.025);
  font-size: 0.75rem;
  color: rgba(var(--v-theme-on-surface), 0.65);
}
.asset-table :deep(.v-data-table__tbody > tr:not(.asset-detail-row):hover) {
  background: rgba(var(--v-theme-primary), 0.035);
}
.asset-table :deep(th) {
  white-space: nowrap;
}
.asset-table :deep(td:last-of-type) {
  white-space: nowrap;
}
.asset-name:hover {
  text-decoration: underline;
}
.asset-name:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
.asset-table :deep(tr:has(+ .asset-detail-row)) {
  background: rgba(var(--v-theme-primary), 0.06);
}
.asset-detail-row {
  background: rgba(var(--v-theme-on-surface), 0.025);
}
.asset-detail-cell {
  padding: 24px !important;
}
.candidate-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}
.candidate-heading h3 {
  font-size: 1rem;
  font-weight: 700;
}
.candidate-total {
  margin-left: auto;
  color: rgba(var(--v-theme-on-surface), 0.6);
  font-size: 0.75rem;
}
@media (max-width: 600px) {
  .asset-detail-cell {
    padding: 16px 12px !important;
  }
}
.finding-detail {
  padding: 16px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 6px;
}
.asset-table :deep(.asset-detail-row > td) {
  white-space: normal;
}
.finding-detail-heading {
  gap: 8px;
}
summary {
  cursor: pointer;
  color: inherit;
}
.wrap {
  overflow-wrap: anywhere;
}
</style>
