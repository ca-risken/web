<template>
  <v-dialog
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    @click:outside="handleClickOutside"
    max-width="70%"
    persistent
    :retain-focus="false"
  >
    <v-card>
      <v-toolbar>
        <copy-link :url="getPageUrl" />
        <v-card-title class="mx-0 px-0">{{
          $t(`submenu['Finding']`)
        }}</v-card-title>
        <v-spacer />
        <v-btn
          v-if="canAttackFlowAnalyze(findingModel.resource_name)"
          color="blue-grey"
          variant="outlined"
          style="text-transform: none"
          class="mx-2"
          :to="{
            path: '/analysis/attack-flow/',
            query: { resource_name: findingModel.resource_name },
          }"
        >
          <template v-slot:prepend>
            <v-icon color="success">mdi-sitemap-outline</v-icon>
          </template>
          {{ $t(`action['Analyze Attack Flow']`) }}
        </v-btn>

        <v-btn
          icon
          color="grey-darken-1"
          @click="close"
          size="x-small"
          variant="tonal"
        >
          <v-icon color="grey-darken-1">mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <v-container fluid>
        <v-row dense class="mx-2">
          <v-col cols="3">
            <v-list-item two-line>
              <v-list-item-subtitle>
                <v-icon size="large" color="black" left icon="mdi-identifier" />
                Finding ID
                <clip-board
                  size="large"
                  name="Finding ID"
                  :text="String(findingModel.finding_id)"
                />
              </v-list-item-subtitle>
              <v-list-item-title class="text-h5">
                {{ findingModel.finding_id }}
              </v-list-item-title>
            </v-list-item>
          </v-col>
          <v-col cols="3">
            <v-list-item two-line>
              <v-list-item-subtitle>
                <v-icon
                  left
                  :color="getDataSourceIconColor(findingModel.data_source)"
                >
                  {{ getDataSourceIcon(findingModel.data_source) }}
                </v-icon>
                {{ $t(`item['Data Source']`) }}
                <clip-board
                  size="large"
                  :name="$t(`item['Data Source']`)"
                  :text="findingModel.data_source"
                />
              </v-list-item-subtitle>
              <v-list-item-title class="text-h5">
                {{ findingModel.data_source }}
              </v-list-item-title>
            </v-list-item>
          </v-col>
          <v-col cols="6">
            <v-list-item two-line>
              <v-list-item-subtitle>
                <v-icon left>mdi-file-find-outline</v-icon>
                {{ $t(`item['Resource Name']`) }}
                <clip-board
                  size="large"
                  :name="$t(`item['Resource Name']`)"
                  :text="findingModel.resource_name"
                />
              </v-list-item-subtitle>
              <v-list-item-title class="text-h5">
                {{ findingModel.resource_name }}
              </v-list-item-title>
            </v-list-item>
          </v-col>
        </v-row>
        <v-row dense class="mx-2">
          <v-col cols="12">
            <v-list-item two-line>
              <v-list-item-subtitle>
                <v-icon left>mdi-image-text</v-icon>
                {{ $t(`item['Description']`) }}
                <clip-board
                  size="large"
                  :name="$t(`item['Description']`)"
                  :text="findingModel.description"
                />
              </v-list-item-subtitle>
              <v-list-item-title class="text-h5">
                {{ findingModel.description }}
              </v-list-item-title>
            </v-list-item>
          </v-col>
        </v-row>

        <v-row dense class="mx-2">
          <v-col cols="2">
            <v-list-item two-line>
              <v-list-item-subtitle>
                <v-icon :color="getColorByScore(findingModel.score)"
                  >mdi-scoreboard</v-icon
                >
                {{ $t(`item['Score']`) }}
              </v-list-item-subtitle>
              <v-list-item-title class="text-h5">
                <v-chip
                  variant="flat"
                  :color="getColorByScore(findingModel.score)"
                  @click="handleTriageClick"
                  style="cursor: pointer"
                  >{{ formatScore(findingModel.score) }}</v-chip
                >
              </v-list-item-title>
            </v-list-item>
          </v-col>
          <v-col cols="2">
            <v-list-item two-line>
              <v-list-item-subtitle>
                <v-icon>mdi-scoreboard</v-icon>
                {{ $t(`item['Original Score']`) }}
              </v-list-item-subtitle>
              <v-list-item-title class="text-h5">
                {{ findingModel.original_score }}
              </v-list-item-title>
            </v-list-item>
          </v-col>
          <v-col cols="4" v-if="recommendModel.recommend_id">
            <v-list-item-subtitle>
              <v-icon left>mdi-run</v-icon>
              {{ $t(`item['Recommend']`) }}
            </v-list-item-subtitle>
            <v-list-item-title>
              <v-btn
                text
                variant="outlined"
                color="purple-darken-2"
                class="ma-1"
                :loading="loading"
                @click="handleRecommendItem"
              >
                {{ $t(`btn['Recommendation']`) }}
              </v-btn>
            </v-list-item-title>
          </v-col>
        </v-row>
        <v-row dense class="ma-2">
          <v-col cols="8">
            <v-list-item-subtitle class="my-1">
              <v-icon left>mdi-gesture-tap</v-icon>
              {{ $t(`item['Action']`) }}
            </v-list-item-subtitle>
            <v-list-item-title>
              <v-btn
                color="red-darken-1"
                text
                variant="outlined"
                class="mx-2"
                @click="handleArchiveButtonClick"
              >
                {{ $t(`btn['ARCHIVE']`) }}
              </v-btn>
              <v-btn
                color="red-darken-1"
                text
                variant="outlined"
                class="mx-2"
                @click="handlePendButtonClick"
              >
                {{ $t(`btn['PEND']`) }}
              </v-btn>
              <v-btn
                v-if="!isOrganizationMode"
                color="blue-grey"
                variant="outlined"
                style="text-transform: none"
                class="mx-2"
                @click="handleGenerativeAI"
              >
                <template v-slot:prepend>
                  <v-icon color="purple">mdi-forum-outline</v-icon>
                </template>
                {{ $t(`btn['Chat with AI']`) }}
              </v-btn>
              <v-btn
                v-if="!isOrganizationMode && canGenerateRemediation"
                color="deep-purple"
                variant="outlined"
                class="mx-2"
                :loading="Boolean(remediationRequest)"
                @click="openRemediation()"
              >
                <template v-slot:prepend>
                  <v-icon>mdi-auto-fix</v-icon>
                </template>
                {{ $t('findingRemediation.title') }}
              </v-btn>
            </v-list-item-title>
          </v-col>
        </v-row>

        <template v-if="findingModel.status != 'ACTIVE'">
          <v-row v-if="findingModel.pendModel.note != ''" class="mx-4">
            <v-col cols="12">
              <v-list-item-subtitle>
                <v-icon left>mdi-check-circle-outline</v-icon>
                {{ $t(`view.finding['ARCHIVE']`) }}
              </v-list-item-subtitle>
              <v-list-item-title>
                <v-alert
                  border="start"
                  border-color="warning"
                  type="warning"
                  variant="outlined"
                >
                  <Markdown
                    breaks
                    linkify
                    :source="findingModel.pendModel.note"
                  />
                </v-alert>
              </v-list-item-title>
            </v-col>
          </v-row>
          <v-row v-if="findingModel.pendModel.pend_user" class="mx-4 my-1">
            <v-col cols="3">
              <v-list-item-subtitle>
                <v-icon left>mdi-account-outline</v-icon>
                {{ $t(`item['Archived By']`) }}
              </v-list-item-subtitle>
              <v-list-item-title align="center">
                <v-chip>{{ findingModel.pendModel.pend_user }}</v-chip>
              </v-list-item-title>
            </v-col>
            <v-col v-if="findingModel.pendModel.expired_at" cols="3">
              <v-list-item-subtitle>
                <v-icon left>mdi-clock-outline</v-icon>
                {{ $t(`item['Expired At']`) }}
              </v-list-item-subtitle>
              <v-list-item-title>
                <v-chip>{{
                  formatTime(findingModel.pendModel.expired_at)
                }}</v-chip>
              </v-list-item-title>
            </v-col>
          </v-row>
        </template>

        <v-row dense class="mx-4">
          <v-col cols="12">
            <v-list-item-subtitle>
              <v-icon left>mdi-label</v-icon>
              {{ $t(`item['Tag']`) }}
              <v-btn
                text
                variant="outlined"
                color="black-lighten-1"
                class="ma-4"
                :loading="loading"
                @click="handleNewTag"
              >
                {{ $t(`btn['NEW TAG']`) }}
              </v-btn>
            </v-list-item-subtitle>
            <v-list-item-title>
              <v-chip
                v-for="tag in findingModel.tags"
                :key="tag.finding_tag_id"
                @click:close.stop.prevent="handleUntag(tag)"
                class="mx-1"
                closable
                :link="!isOrganizationMode"
                :to="
                  isOrganizationMode
                    ? undefined
                    : {
                        path: '/finding/finding/',
                        query: { tag: tag.tag, from_score: 0 },
                      }
                "
                :target="isOrganizationMode ? undefined : '_blank'"
                rel="noopener"
                risken-action-name="search-finding-by-tag-from-finding"
              >
                {{ tag.tag }}
                <v-icon v-if="!isOrganizationMode" class="ml-1" color="grey"
                  >mdi-open-in-new</v-icon
                >
              </v-chip>
            </v-list-item-title>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="12">
            <AIPanel :loading="loading" :ai-answer="aiAnswer" />
          </v-col>
        </v-row>

        <v-row class="mx-2 my-0">
          <v-col cols="11 py-0 dense-list">
            <v-list-item-subtitle>
              <v-icon left>mdi-link-variant</v-icon>
              URL
            </v-list-item-subtitle>
            <v-list class="py-0 dense-list">
              <v-list-item
                v-for="(urlItem, index) in findingModel.urls"
                :key="index"
                :href="urlItem.url"
                target="_blank"
                rel="noopener"
                class="my-0 py-0"
                density="compact"
              >
                <v-list-item-content class="text-truncate">
                  <span class="d-flex">
                    <v-icon size="small" color="grey-darken-2" class="mx-2"
                      >mdi-open-in-new</v-icon
                    >
                    <span class="text-grey-darken-2">{{ urlItem.label }}:</span>
                    <span class="ml-2 font-italic text-truncate url-link">{{
                      urlItem.url
                    }}</span>
                  </span>
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </v-col>
        </v-row>

        <v-row class="ma-2">
          <v-col cols="12">
            <v-list-item-subtitle>
              <v-icon left>mdi-code-json</v-icon>
              JSON Data
              <clip-board
                size="large"
                name="JSON Data"
                :text="pretty(findingModel.data)"
              />
            </v-list-item-subtitle>
            <json-view :jsonData="findingModel.data" />
          </v-col>
        </v-row>
        <v-row class="ma-2" v-if="getExternalLink(findingModel.data)">
          <v-col cols="12">
            <v-list-item-subtitle>
              <v-icon left>mdi-link</v-icon>
              {{ $t(`item['External Link']`) }}
            </v-list-item-subtitle>
            <a :href="getExternalLink(findingModel.data)" target="blank_">{{
              getExternalLink(findingModel.data)
            }}</a>
          </v-col>
        </v-row>
        <v-row class="ma-2">
          <v-col cols="4">
            <v-list-item-subtitle>
              <v-icon left>mdi-clock-outline</v-icon>
              {{ $t(`item['Created']`) }}
            </v-list-item-subtitle>
            <v-list-item-title>
              <v-chip>{{ formatTime(findingModel.created_at) }}</v-chip>
            </v-list-item-title>
          </v-col>
          <v-col cols="4">
            <v-list-item-subtitle>
              <v-icon left>mdi-clock-outline</v-icon>
              {{ $t(`item['Updated']`) }}
            </v-list-item-subtitle>
            <v-list-item-title>
              <v-chip>{{ formatTime(findingModel.updated_at) }}</v-chip>
            </v-list-item-title>
          </v-col>
        </v-row>
      </v-container>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="red-darken-1"
          text
          variant="outlined"
          @click="handleArchiveButtonClick"
        >
          {{ $t(`btn['ARCHIVE']`) }}
        </v-btn>
        <v-btn
          color="red-darken-1"
          text
          variant="outlined"
          @click="handlePendButtonClick"
        >
          {{ $t(`btn['PEND']`) }}
        </v-btn>
        <v-btn text variant="outlined" color="grey-darken-1" @click="close">
          {{ $t(`btn['CANCEL']`) }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <FindingTriageDialog v-model="triageDialog" :triage-data="getTriageData" />
  <v-dialog v-model="remediationDialog" max-width="900" scrollable>
    <v-card>
      <v-card-item>
        <template #prepend>
          <v-avatar color="deep-purple" variant="tonal" icon="mdi-auto-fix" />
        </template>
        <v-card-title>{{ $t('findingRemediation.title') }}</v-card-title>
        <template
          v-if="
            !remediationRequest &&
            remediationProposal?.status === 'SUCCEEDED' &&
            remediationPlan
          "
          #append
        >
          <v-chip
            color="success"
            variant="tonal"
            prepend-icon="mdi-check-circle-outline"
          >
            {{ $t('findingRemediation.generated') }}
          </v-chip>
        </template>
      </v-card-item>
      <v-divider />
      <v-card-text class="pa-4 pa-sm-6">
        <v-row>
          <v-col v-if="remediationProposals.length" cols="12" sm="4">
            <h3 class="text-subtitle-1 font-weight-bold mb-2">
              {{ $t('findingRemediation.history') }}
            </h3>
            <v-sheet max-height="320" class="overflow-y-auto" border rounded>
              <v-list density="compact" nav>
                <v-list-item
                  v-for="proposal in remediationProposals"
                  :key="proposal.remediation_proposal_id"
                  :active="
                    remediationProposalId === proposal.remediation_proposal_id
                  "
                  :title="
                    formatRemediationDate(proposal.created_at) ||
                    '#' + proposal.remediation_proposal_id
                  "
                  :subtitle="$t(remediationStatusLabels[proposal.status])"
                  color="deep-purple"
                  @click="
                    selectRemediationProposal(proposal.remediation_proposal_id)
                  "
                />
              </v-list>
            </v-sheet>
          </v-col>
          <v-col cols="12" :sm="remediationProposals.length ? 8 : 12">
            <div
              v-if="
                remediationRequest ||
                (!remediationError && remediationProposal?.status === 'PENDING')
              "
              role="status"
              class="py-6"
            >
              <p class="text-subtitle-1 font-weight-medium mb-3">
                {{
                  $t(
                    `findingRemediation.${
                      remediationRequest ||
                      (remediationSlow ? 'generatingSlow' : 'generating')
                    }`
                  )
                }}
              </p>
              <v-progress-linear
                v-if="remediationRequest || !remediationSlow"
                indeterminate
                color="deep-purple"
                rounded
              />
            </div>
            <v-alert v-else-if="remediationError" type="error" variant="tonal">
              {{ remediationError }}
            </v-alert>
            <template
              v-else-if="
                remediationProposal?.status === 'SUCCEEDED' && remediationPlan
              "
            >
              <v-sheet color="deep-purple-lighten-5" rounded="lg" class="pa-4">
                <h3 class="text-subtitle-2 mb-1">
                  {{ $t('findingRemediation.summary') }}
                </h3>
                <p class="text-body-1 font-weight-medium wrap">
                  {{ remediationPlan.summary }}
                </p>
                <p
                  v-if="findingModel.resource_name"
                  class="text-caption wrap mt-2"
                >
                  {{ findingModel.resource_name }}
                </p>
              </v-sheet>
              <section class="mt-6">
                <h3 class="text-subtitle-1 font-weight-bold mb-2">
                  {{ $t('findingRemediation.currentState') }}
                </h3>
                <ul class="pl-5">
                  <li
                    v-for="(state, index) in remediationPlan.current_state"
                    :key="index"
                    class="text-body-2 wrap mb-1"
                  >
                    {{ state }}
                  </li>
                </ul>
              </section>
              <section class="mt-6">
                <h3 class="text-subtitle-1 font-weight-bold mb-3">
                  {{ $t('findingRemediation.steps') }}
                </h3>
                <p v-if="!remediationPlan.steps?.length" class="text-body-2">
                  {{ $t('findingRemediation.noSteps') }}
                </p>
                <v-card
                  v-for="(step, index) in remediationPlan.steps"
                  :key="index"
                  variant="outlined"
                  class="mb-3 pa-4"
                >
                  <h4 class="text-subtitle-2 d-flex align-start mb-4">
                    <v-avatar
                      color="deep-purple"
                      variant="tonal"
                      size="24"
                      class="mr-2"
                    >
                      {{ index + 1 }}
                    </v-avatar>
                    <span class="wrap">{{ step.title }}</span>
                  </h4>
                  <v-sheet
                    v-for="command in [
                      { label: 'command', value: step.command },
                      { label: 'verify', value: step.verification_command },
                    ]"
                    :key="command.label"
                    color="grey-lighten-4"
                    rounded
                    class="pa-3 mt-2"
                  >
                    <div class="d-flex align-center justify-space-between">
                      <span class="text-caption font-weight-bold">
                        {{ $t(`findingRemediation.${command.label}`) }}
                      </span>
                      <v-btn
                        icon="mdi-content-copy"
                        size="small"
                        variant="text"
                        :aria-label="
                          $t(`findingRemediation.${command.label}Copy`)
                        "
                        :title="$t(`findingRemediation.${command.label}Copy`)"
                        @click="copyRemediationCommand(command.value)"
                      />
                    </div>
                    <pre
                      class="text-body-2 wrap"
                    ><code>{{ command.value }}</code></pre>
                  </v-sheet>
                </v-card>
              </section>
              <div
                v-if="remediationPlan.metadata"
                class="d-flex flex-wrap text-caption mt-4"
              >
                <span v-if="remediationPlan.metadata.model" class="mr-4">
                  {{ $t('findingRemediation.model') }}
                  {{ remediationPlan.metadata.model }}
                </span>
                <span v-if="remediationPlan.metadata.generated_at">
                  {{ $t('findingRemediation.generatedAt') }}
                  {{
                    formatRemediationDate(remediationPlan.metadata.generated_at)
                  }}
                </span>
              </div>
            </template>
            <v-alert
              v-else-if="remediationProposal?.status === 'FAILED'"
              type="error"
              variant="tonal"
              :title="$t('findingRemediation.failed')"
            >
              {{ remediationProposal.status_detail }}
            </v-alert>
          </v-col>
        </v-row>
      </v-card-text>
      <v-divider />
      <v-card-actions>
        <v-btn
          v-if="remediationProposals.length"
          color="deep-purple"
          prepend-icon="mdi-auto-fix"
          :disabled="Boolean(remediationRequest)"
          @click="openRemediation(true)"
        >
          {{ $t('findingRemediation.generateNew') }}
        </v-btn>
        <v-spacer />
        <v-btn @click="remediationDialog = false">
          {{ $t('findingRemediation.close') }}
        </v-btn>
      </v-card-actions>
    </v-card>
    <bottom-snack-bar ref="remediationSnackbar" />
  </v-dialog>
</template>

<script>
import mixin from '@/mixin'
import ai from '@/mixin/api/ai'
import organization_helper from '@/mixin/helper/organization_helper'
import ClipBoard from '@/component/widget/clipboard/ClipBoard.vue'
import JsonView from '@/component/text/JsonView.vue'
import AIPanel from '@/component/text/AIPanel.vue'
import FindingTriageDialog from '@/component/dialog/finding/Triage.vue'
import CopyLink from '@/component/link/CopyLink.vue'
import Markdown from '@/component/text/Markdown.vue'
import BottomSnackBar from '@/component/widget/snackbar/BottomSnackBar.vue'

export default {
  name: 'FindingDetailDialog',
  components: {
    ClipBoard,
    JsonView,
    AIPanel,
    FindingTriageDialog,
    CopyLink,
    Markdown,
    BottomSnackBar,
  },
  mixins: [mixin, organization_helper, ai],
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    findingModel: {
      type: Object,
      required: true,
    },
    recommendModel: {
      type: Object,
      required: true,
    },
    loading: {
      type: Boolean,
      default: false,
    },
    aiAnswer: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      triageDialog: false,
      remediationDialog: false,
      remediationRequest: '',
      remediationProposals: [],
      remediationProposalId: null,
      remediationError: '',
      remediationSlow: false,
      remediationStatusLabels: {
        PENDING: 'findingRemediation.pending',
        SUCCEEDED: 'findingRemediation.generated',
        FAILED: 'findingRemediation.failedStatus',
      },
    }
  },
  computed: {
    canGenerateRemediation() {
      return [
        'aws:cloudsploit',
        'aws:access-analyzer',
        'aws:portscan',
        'aws:admin-checker',
      ].includes(this.findingModel.data_source)
    },
    remediationProposal() {
      return this.remediationProposals.find(
        (proposal) =>
          proposal.remediation_proposal_id === this.remediationProposalId
      )
    },
    remediationProjectId() {
      return this.findingModel.project_id || this.getCurrentProjectID()
    },
    remediationPendingId() {
      if (
        this.remediationDialog &&
        this.remediationProposal?.status === 'PENDING'
      ) {
        return this.remediationProposalId
      }
      return null
    },
    remediationPlan() {
      if (!this.remediationProposal?.remediation_plan) return null
      try {
        return typeof this.remediationProposal.remediation_plan === 'string'
          ? JSON.parse(this.remediationProposal.remediation_plan)
          : this.remediationProposal.remediation_plan
      } catch (error) {
        return null
      }
    },
    formatScore() {
      return (score) => {
        if (!Number.isInteger(score)) {
          return score
        }
        return score.toFixed(2)
      }
    },
    getTriageData() {
      if (!this.findingModel.data) {
        return {}
      }
      try {
        const data = JSON.parse(this.findingModel.data)
        return data.risken_triage?.assessment || {}
      } catch (e) {
        return {}
      }
    },
    getPageUrl() {
      const baseUrl = window.location.origin
      return `${baseUrl}/finding/finding?from_score=0&status=0&project_id=${this.$route.query.project_id}&finding_id=${this.findingModel.finding_id}`
    },
  },
  watch: {
    async remediationPendingId(proposalId, _, onCleanup) {
      this.remediationSlow = false
      if (!proposalId) return
      let cancelled = false
      const createdAt = this.remediationProposal?.created_at
      const elapsed = createdAt ? Math.max(0, Date.now() - createdAt * 1000) : 0
      let slowTimer
      if (elapsed >= 60000) {
        this.remediationSlow = true
      } else {
        slowTimer = setTimeout(() => {
          this.remediationSlow = true
        }, 60000 - elapsed)
      }
      onCleanup(() => {
        cancelled = true
        clearTimeout(slowTimer)
      })
      const projectId = this.remediationProjectId
      try {
        const deadline = Date.now() + 5 * 60 * 1000
        while (!cancelled && Date.now() < deadline) {
          const proposal = await this.getRemediationProposal(
            projectId,
            proposalId
          )
          if (cancelled) return
          if (proposal) {
            this.remediationProposals = this.remediationProposals.map((entry) =>
              entry.remediation_proposal_id === proposalId ? proposal : entry
            )
            if (proposal.status !== 'PENDING') return
          }
          await new Promise((resolve) => setTimeout(resolve, 3000))
        }
        if (!cancelled)
          this.remediationError = this.$t('findingRemediation.timeout')
      } catch (error) {
        if (!cancelled) this.showRemediationError(error, 'loadFailed')
      } finally {
        clearTimeout(slowTimer)
      }
    },
  },
  methods: {
    async openRemediation(generateNew = false) {
      if (this.remediationRequest) return
      const projectId = this.remediationProjectId
      const findingId = this.findingModel.finding_id
      this.remediationError = ''
      this.remediationRequest = generateNew ? 'generating' : 'loadingHistory'
      this.remediationDialog = true
      try {
        if (!generateNew) {
          this.remediationProposals = []
          this.remediationProposalId = null
          this.remediationProposals = await this.listRemediationProposals(
            projectId,
            findingId
          )
          if (this.remediationProposals.length) {
            this.remediationProposals.sort(
              (first, second) =>
                second.created_at - first.created_at ||
                second.remediation_proposal_id - first.remediation_proposal_id
            )
            this.selectRemediationProposal(
              this.remediationProposals[0].remediation_proposal_id
            )
            return
          }
        }
        this.remediationRequest = 'generating'
        const result = await this.generateRemediationProposal(
          projectId,
          findingId
        )
        const proposalId = result?.remediation_proposal_id
        if (!proposalId) throw new Error()
        this.remediationProposals.unshift({
          remediation_proposal_id: proposalId,
          status: 'PENDING',
          created_at: Math.floor(Date.now() / 1000),
        })
        this.selectRemediationProposal(proposalId)
      } catch (error) {
        this.showRemediationError(
          error,
          this.remediationRequest === 'loadingHistory' ? 'loadFailed' : 'failed'
        )
      } finally {
        this.remediationRequest = ''
      }
    },
    selectRemediationProposal(proposalId) {
      if (this.remediationProposalId === proposalId) return
      this.remediationError = ''
      this.remediationProposalId = proposalId
    },
    showRemediationError(error, fallback) {
      this.remediationError =
        error.response?.data?.error?.message ||
        error.response?.data?.error ||
        error.message ||
        this.$t(`findingRemediation.${fallback}`)
    },
    formatRemediationDate(timestamp) {
      return timestamp ? new Date(timestamp * 1000).toLocaleString() : ''
    },
    async copyRemediationCommand(command) {
      try {
        await navigator.clipboard.writeText(command)
        this.$refs.remediationSnackbar?.notifySuccess(
          this.$t('findingRemediation.copied')
        )
      } catch {
        this.$refs.remediationSnackbar?.notifyError(
          this.$t('findingRemediation.copyFailed')
        )
      }
    },
    close() {
      this.$emit('update:modelValue', false)
    },
    async handleGenerativeAI() {
      const context =
        'Detected the following finding data:\n\n' +
        '\n\n## Finding Data:\n' +
        JSON.stringify(this.findingModel, null, 2) +
        '\n\n## AI Summary:\n' +
        this.aiAnswer

      this.$root.$refs.aiChatRef.open({
        name: 'Finding Detail',
        content: context,
      })
    },
    handleRecommendItem() {
      this.$emit('recommend')
    },
    handleArchiveButtonClick() {
      this.$emit('archive')
    },
    handlePendButtonClick() {
      this.$emit('pend')
    },
    handleNewTag() {
      this.$emit('new-tag')
    },
    handleUntag(tag) {
      this.$emit('untag', tag)
    },
    getExternalLink(data) {
      if (!data) {
        return ''
      }
      const jsonData = JSON.parse(JSON.stringify(JSON.parse(data), null, 2))
      if (jsonData.external_link) {
        return jsonData.external_link
      }
      return ''
    },
    handleTriageClick() {
      this.triageDialog = true
    },
    handleClickOutside(event) {
      const chatEl = document.getElementById('ai-chat-window')
      if (
        chatEl &&
        (event.target === chatEl || chatEl.contains(event.target))
      ) {
        this.$emit('update:modelValue', true)
        return
      }
      this.$emit('update:modelValue', false)
    },
  },
}
</script>

<style lang="scss" scoped>
.wrap {
  word-wrap: break-word;
  white-space: pre-wrap;
}

.url-link {
  color: #068cca;
  cursor: pointer;
}

.dense-list {
  :deep(.v-list-item) {
    min-height: 32px;
  }
}
</style>
