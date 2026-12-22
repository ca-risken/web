<template>
  <div>
    <v-container>
      <v-row>
        <v-col cols="12">
          <v-toolbar color="background" flat class="finding-heading-toolbar">
            <v-toolbar-title
              class="grey--text text--darken-4"
              style="flex: none"
            >
              <v-icon large class="pr-2" color="blue-lighten-2"
                >mdi-file-find-outline</v-icon
              >
              {{ $t(`submenu['Finding']`) }}
              <span v-if="isOrganizationMode" class="text-caption ml-2"
                >(Organization)</span
              >
            </v-toolbar-title>
            <v-switch
              v-model="displayMode"
              true-value="asset"
              false-value="finding"
              :label="$t('assetView.assets')"
              color="blue"
              density="compact"
              hide-details
              class="asset-view-switch ml-4 flex-grow-0"
              @update:modelValue="changeDisplayMode"
            />
            <div
              v-if="displayMode === 'asset'"
              class="asset-scope-notice"
              role="note"
            >
              <v-icon size="18" aria-hidden="true"
                >mdi-information-outline</v-icon
              >
              <span>{{ $t('assetView.scope') }}</span>
            </div>
          </v-toolbar>
        </v-col>
      </v-row>
      <v-form ref="searchForm">
        <v-row justify="center" align-content="center">
          <v-col cols="2" class="px-1">
            <v-text-field
              variant="outlined"
              density="compact"
              clearable
              hide-details
              bg-color="white"
              :placeholder="searchForm.findingID.placeholder"
              :loading="loading"
              v-model="searchModel.findingID"
            />
          </v-col>
          <v-col cols="2" class="px-1">
            <v-text-field
              variant="outlined"
              density="compact"
              clearable
              hide-details
              bg-color="white"
              :placeholder="searchForm.alertID.placeholder"
              :loading="loading"
              v-model="searchModel.alertID"
            />
          </v-col>
          <v-col cols="3" class="px-1">
            <v-combobox
              multiple
              variant="outlined"
              density="compact"
              clearable
              hide-details
              bg-color="white"
              :label="$t(`item['` + searchForm.dataSource.label + `']`)"
              :placeholder="searchForm.dataSource.placeholder"
              :items="dataSourceList"
              :loading="loading"
              v-model="searchModel.dataSource"
              ref="refDataSource"
            />
          </v-col>
          <v-col cols="3" class="text-right">
            <v-slider
              variant="outlined"
              hide-details
              min="0.0"
              max="1.0"
              step="0.1"
              :label="$t(`item['` + searchForm.score.label + `']`)"
              v-model="searchModel.scoreFrom"
              thumb-label="always"
              :thumb-color="getColorByScore(searchModel.scoreFrom)"
            ></v-slider>
          </v-col>
          <v-col cols="2" class="px-1 text-right">
            <v-tooltip bottom>
              <template v-slot:activator="{ attrs }">
                <v-btn
                  v-bind="attrs"
                  size="large"
                  density="compact"
                  variant="outlined"
                  color="grey-darken-2"
                  @click="searchMenuDetail = !searchMenuDetail"
                  :icon="
                    searchMenuDetail ? 'mdi-chevron-up' : 'mdi-chevron-down'
                  "
                />
              </template>
              <span>search detail</span>
            </v-tooltip>
            <v-tooltip bottom>
              <template v-slot:activator="{ attrs }">
                <v-btn
                  v-bind="attrs"
                  class="ml-2"
                  size="large"
                  density="compact"
                  variant="outlined"
                  color="indigo-darken-2"
                  @click="handleSearch"
                  :loading="loading"
                  risken-action-name="search-finding-by-condition-from-finding"
                  icon="mdi-magnify"
                />
              </template>
              <span>search</span>
            </v-tooltip>
            <v-menu v-if="displayMode === 'finding'">
              <template v-slot:activator="{ props }">
                <v-btn
                  v-bind="props"
                  class="ml-2"
                  size="large"
                  density="compact"
                  variant="outlined"
                  color="green-darken-2"
                  :loading="loading"
                  icon="mdi-format-list-bulleted-square"
                >
                </v-btn>
              </template>
              <v-list dense>
                <v-list-item
                  v-for="action in getSelectedActionList()"
                  :key="action.text"
                  @click="action.click"
                  :prepend-icon="action.icon"
                  :disabled="!table.selected || table.selected.length <= 0"
                >
                  <v-list-item-title class="ma-1">{{
                    $t(`action['` + action.text + `']`)
                  }}</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </v-col>
        </v-row>
        <v-row v-if="displayMode === 'asset'">
          <v-col cols="12" md="6" class="px-1">
            <v-text-field
              v-model="searchModel.assetName"
              :placeholder="$t('assetView.name')"
              variant="outlined"
              density="compact"
              clearable
              hide-details
              bg-color="white"
              maxlength="512"
              @keydown.enter.prevent="handleSearch"
              @click:clear="$nextTick(handleSearch)"
            />
          </v-col>
        </v-row>
        <transition name="fade">
          <div v-show="searchMenuDetail">
            <v-row>
              <v-col cols="3" class="px-1">
                <v-combobox
                  multiple
                  variant="outlined"
                  density="compact"
                  clearable
                  small-chips
                  deletable-chips
                  hide-details
                  bg-color="white"
                  :label="$t(`item['` + searchForm.tag.label + `']`)"
                  :placeholder="searchForm.tag.placeholder"
                  :items="searchForm.tagList"
                  :loading="loading"
                  :disabled="isOrganizationMode"
                  v-model="searchModel.tag"
                  ref="refTag"
                />
              </v-col>

              <v-col cols="4" class="px-1">
                <v-combobox
                  multiple
                  variant="outlined"
                  density="compact"
                  clearable
                  small-chips
                  deletable-chips
                  hide-details
                  bg-color="white"
                  v-model="searchModel.resourceName"
                  :loading="loading"
                  :disabled="isOrganizationMode"
                  :label="$t(`item['` + searchForm.resourceName.label + `']`)"
                  :placeholder="searchForm.resourceName.placeholder"
                  :items="resourceNameCombobox"
                  ref="refResourceName"
                  no-filter
                />
              </v-col>
            </v-row>

            <!-- SearchHistory -->
            <v-row v-show="searchMenuDetail">
              <v-col>
                <p class="ml-4">{{ $t(`view.finding['SearchHistory']`) }}</p>
              </v-col>
            </v-row>
            <v-row v-show="searchMenuDetail">
              <v-col class="pb-10">
                <v-slide-group show-arrows>
                  <v-slide-group-item
                    v-for="history in availableFindingHistory"
                    :key="history.search_at"
                  >
                    <v-chip
                      :text="history.label"
                      label
                      closable
                      class="wrap mx-1"
                      @click="searchByHistory(history)"
                      @click:close="deleteSearchHistory(history)"
                      risken-action-name="search-finding-by-history-from-finding"
                    >
                      {{ history.label }}
                      <v-tooltip activator="parent" location="bottom"
                        ><span class="wrap">{{
                          history.tooltip
                        }}</span></v-tooltip
                      >
                    </v-chip>
                  </v-slide-group-item>
                </v-slide-group>
              </v-col>
            </v-row>
          </div>
        </transition>
      </v-form>

      <!-- Popular Search -->
      <v-row>
        <v-col class="pb-10">
          <v-slide-group>
            <v-slide-group-item
              v-for="cond in availablePopularSearchConditions"
              :key="cond.label"
            >
              <v-chip
                :text="cond.label"
                label
                color="indigo-darken-4"
                text-color="white"
                class="wrap mx-2"
                @click="searchByPopularCondition(cond)"
                risken-action-name="search-finding-by-popular-condition"
              >
                {{
                  $t(`view.finding.PopularSearch.label['` + cond.label + `']`)
                }}
                <v-tooltip activator="parent" location="bottom"
                  ><span class="wrap">{{
                    $t(
                      `view.finding.PopularSearch.tooltip['` + cond.label + `']`
                    )
                  }}</span></v-tooltip
                >
              </v-chip>
            </v-slide-group-item>
          </v-slide-group>
        </v-col>
      </v-row>

      <v-row class="mt-2">
        <v-col>
          <v-tabs
            v-model="searchModel.tab"
            color="cyan-darken-3"
            fixed-tabs
            @update:modelValue="handleChangeStatus"
          >
            <v-tab class="mx-0 px-0">{{ $t(`view.finding['ACTIVE']`) }}</v-tab>
            <v-tab class="mx-0 px-0">{{ $t(`view.finding['ARCHIVE']`) }}</v-tab>
            <v-tab class="mx-0 px-0">{{ $t(`view.finding['ALL']`) }}</v-tab>
          </v-tabs>
        </v-col>
      </v-row>
      <FindingAssetList
        v-if="displayMode === 'asset' && !isInitializing"
        :key="assetScope + assetRevision"
        :load-assets="loadAssets"
        :open-finding="openRiskFinding"
        :load-details="loadAssetDetails"
        :load-packages="loadAssetPackages"
        :status-color="getColorByFindingStatus"
        :actions="getActionList"
        :score-color="getColorByScore"
        :data-source-icon="getDataSourceIcon"
        :data-source-icon-color="getDataSourceIconColor"
        :format-score="formatScore"
        :organization-mode="isOrganizationMode"
      />
      <v-row v-if="displayMode === 'finding'">
        <v-col cols="12">
          <v-card>
            <v-divider></v-divider>
            <v-card-text class="pa-0">
              <v-data-table-server
                :headers="headers"
                :items-length="table.total"
                :items="table.items"
                v-model:sort-by="table.options.sortBy"
                v-model:items-per-page="table.options.itemsPerPage"
                :items-per-page-options="table.footer.itemsPerPageOptions"
                :show-current-page="table.footer.showCurrentPage"
                :items-per-page-text="table.footer.itemsPerPageText"
                :loading="loading"
                locale="ja-jp"
                loading-text="Loading..."
                no-data-text="No data."
                class="elevation-1"
                item-key="finding_id"
                @click:row="handleRowClick"
                @update:options="updateOptions"
                @update:sort-by="handleSort($event)"
                v-model="table.selected"
                show-select
              >
                <template v-slot:[`item.resource_name`]="{ item }">
                  {{ cutLongText(item.value.resource_name, 64) }}
                </template>
                <template v-slot:[`item.data_source`]="{ item }">
                  <v-layout justify-center>
                    <v-avatar
                      v-if="item.value.data_source == 'RISKEN'"
                      tile
                      class="ma-0"
                      size="30px"
                    >
                      <img src="/static/m.png" :alt="item.value.data_source" />
                    </v-avatar>
                    <v-icon
                      v-else
                      :color="getDataSourceIconColor(item.value.data_source)"
                    >
                      {{ getDataSourceIcon(item.value.data_source) }}
                    </v-icon>
                  </v-layout>
                </template>
                <template v-slot:[`item.status`]="{ item }">
                  <v-icon
                    v-if="item.value.status"
                    :color="getColorByFindingStatus(item.value.status)"
                    >mdi-check-circle</v-icon
                  >
                  <v-icon v-else color="grey">mdi-cancel</v-icon>
                </template>
                <template v-slot:[`item.score`]="{ item }">
                  <v-chip
                    variant="flat"
                    :color="getColorByScore(item.value.score)"
                    >{{ formatScore(item.value.score) }}</v-chip
                  >
                </template>
                <template v-slot:[`item.tags`]="{ item }">
                  <v-chip prepend-icon="mdi-label">
                    <v-tooltip location="top" activator="parent" :scrim="false">
                      <v-chip
                        v-for="t in item.value.tags"
                        :key="t.finding_tag_id"
                        class="ma-1"
                        >{{ t.tag }}</v-chip
                      >
                    </v-tooltip>
                    {{ itemCount(item.value.tags) }}
                  </v-chip>
                </template>
                <template v-slot:[`item.action`]="{ item }">
                  <v-menu>
                    <template v-slot:activator="{ props }">
                      <v-icon v-bind="props" icon="mdi-dots-vertical"></v-icon>
                    </template>
                    <v-list class="pa-0" dense>
                      <v-list-item
                        v-for="action in getActionList(item)"
                        :key="action.text"
                        @click="action.click(item)"
                        :prepend-icon="action.icon"
                      >
                        <v-list-item-title>{{
                          $t(`action['` + action.text + `']`)
                        }}</v-list-item-title>
                      </v-list-item>
                    </v-list>
                  </v-menu>
                </template>
              </v-data-table-server>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>

    <FindingDetailDialog
      v-model="viewDialog"
      :finding-model="findingModel"
      :recommend-model="recommendModel"
      :loading="loading"
      :ai-answer="aiAnswer"
      @recommend="handleRecommendItem"
      @archive="handleArchiveButtonClick"
      @pend="handlePendButtonClick"
      @new-tag="handleNewTag"
      @untag="handleUntag"
    />

    <FindingTagDialog
      v-model="tagDialog"
      :loading="loading"
      @submit="handleNewTagSubmit"
    />
    <FindingDeleteDialog
      v-model="deleteDialog"
      :finding-model="findingModel"
      :loading="loading"
      @submit="handleDeleteSubmit"
    />
    <FindingPendDialog
      v-model="pendDialog"
      :finding-id="findingModel.finding_id"
      :selected-count="table.selected.length"
      :is-archived="isArchived"
      :pend-all="pendAll"
      :loading="loading"
      @submit="handlePendSubmit"
    />
    <FindingRecommendDialog
      v-model="recommendDialog"
      :recommend-model="recommendModel"
    />
    <bottom-snack-bar ref="snackbar" />
  </div>
</template>

<script>
import mixin from '@/mixin'
import Util from '@/util'
import store from '@/store'
import finding from '@/mixin/api/finding'
import alert from '@/mixin/api/alert'
import iam from '@/mixin/api/iam'
import signin from '@/mixin/api/signin'
import organization_helper from '@/mixin/helper/organization_helper'
import BottomSnackBar from '@/component/widget/snackbar/BottomSnackBar.vue'
import { VDataTableServer } from 'vuetify/labs/VDataTable'
import FindingRecommendDialog from '@/component/dialog/finding/Recommend.vue'
import FindingPendDialog from '@/component/dialog/finding/Pend.vue'
import FindingDeleteDialog from '@/component/dialog/finding/Delete.vue'
import FindingTagDialog from '@/component/dialog/finding/Tag.vue'
import FindingAssetList from '@/component/finding/FindingAssetList.vue'
import FindingDetailDialog from '@/component/dialog/finding/Detail.vue'

export default {
  name: 'FindingList',
  mixins: [mixin, finding, alert, iam, signin, organization_helper],
  components: {
    BottomSnackBar,
    VDataTableServer,
    FindingRecommendDialog,
    FindingPendDialog,
    FindingDeleteDialog,
    FindingTagDialog,
    FindingDetailDialog,
    FindingAssetList,
  },
  data() {
    return {
      displayMode:
        this.$route.query.asset_view === 'true' ? 'asset' : 'finding',
      assetRevision: 0,
      listSequence: 0,
      loading: false,
      searchMenuDetail: false,
      searchModel: {
        findingID: '',
        alertID: '',
        dataSource: [],
        resourceName: [],
        assetName: '',
        tag: [],
        scoreFrom: 0.5,
        scoreTo: 1.0,
        tab: 0,
        status: 1,
      },
      searchForm: {
        findingID: { label: 'ID', placeholder: 'ID' },
        alertID: { label: 'AlertID', placeholder: 'AlertID' },
        dataSource: {
          label: 'Data Source',
          placeholder: 'Filter data sources',
        },
        resourceName: {
          label: 'Resource Name',
          placeholder: 'Filter resource',
        },
        tag: { label: 'Tag', placeholder: 'Filter tag' },
        score: { label: 'Score', placeholder: 'Filter score' },
        tagList: [],
      },
      findingModel: {
        finding_id: '',
        project_id: '',
        status: '',
        score: '',
        original_score: '',
        data_source: '',
        resource_name: '',
        description: '',
        tags: [],
        data: '',
        created_at: '',
        updated_at: '',
        new_tag: '',
        pend_note: '',
        urls: [],
      },
      viewDialog: false,
      tagDialog: false,
      deleteDialog: false,
      pendDialog: false,
      recommendDialog: false,
      recommendModel: {
        recommend_id: '',
        finding_id: '',
        data_source: '',
        type: '',
        risk: '',
        recommendation: '',
      },
      pendModel: {
        finding_id: '',
        note: '',
        expired_at: '',
        false_positive: false,
      },
      pendExpiredItems: [
        '3 days',
        '7 days',
        '30 days',
        '90 days',
        'No expiration',
      ],
      popularSearchConditions: [
        { label: 'ALL', search_condition: { status: 1, scoreFrom: 0.0 } },
        {
          label: 'HighScore',
          search_condition: { status: 1, scoreFrom: 0.8 },
        },
        {
          label: 'AWS',
          search_condition: {
            status: 1,
            scoreFrom: 0.5,
            dataSource: ['aws:'],
          },
        },
        {
          label: 'GCP',
          search_condition: {
            status: 1,
            scoreFrom: 0.5,
            dataSource: ['google:'],
          },
          tooltip: '',
        },
        {
          label: 'Azure',
          search_condition: {
            status: 1,
            scoreFrom: 0.5,
            dataSource: ['azure:'],
          },
          tooltip: '',
        },
        {
          label: 'SecretKey',
          search_condition: {
            status: 1,
            scoreFrom: 0.5,
            dataSource: ['code:gitleaks'],
          },
        },
        {
          label: 'WordPress',
          search_condition: {
            status: 1,
            scoreFrom: 0.5,
            dataSource: ['diagnosis:wpscan'],
          },
        },
        {
          label: 'IAM',
          search_condition: { status: 1, scoreFrom: 0.5, tag: ['IAM', 'iam'] },
        },
        {
          label: 'PublicFacing',
          search_condition: {
            status: 1,
            scoreFrom: 0.5,
            tag: ['public-facing'],
          },
        },
      ],
      isArchived: false,
      pendAll: false,
      table: {
        selected: [],
        options: {
          page: 1,
          itemsPerPage: 20,
          sortBy: ['id', 'score', 'data_source', 'resource', 'description'],
        },
        sort: {
          key: 'finding_id',
          direction: 'asc',
        },
        total: 0,
        footer: {
          itemsPerPageOptions: [
            { value: 20, title: '20' },
            { value: 50, title: '50' },
            { value: 100, title: '100' },
          ],
          itemsPerPageText: 'Rows/Page',
          showCurrentPage: true,
        },
        items: [],
      },
      findingHistory: [],
      aiAnswer: '',
      aiLoading: false,
      aiFetchProgress: false,
      aiFetchController: new AbortController(),
      isInitializing: true,
    }
  },
  filters: {},
  watch: {
    '$route.query.asset_view'(value) {
      const mode = value === 'true' ? 'asset' : 'finding'
      if (!this.isInitializing && this.displayMode !== mode) {
        this.displayMode = mode
        this.table.selected = []
        this.listSequence++
        this.refleshList(true)
      }
    },
    assetScope() {
      this.listSequence++
      this.table.selected = []
      if (!this.isInitializing) this.refleshList(true)
    },
  },
  computed: {
    assetScope() {
      return JSON.stringify([
        this.isOrganizationMode,
        this.getCurrentProjectID(),
        this.getCurrentOrganizationID(),
      ])
    },
    headers() {
      return [
        {
          title: this.$i18n.t('item["ID"]'),
          align: 'center',
          width: '5%',
          key: 'finding_id',
        },
        {
          title: this.$i18n.t('item["Status"]'),
          align: 'center',
          width: '10%',
          key: 'status',
          sortable: false,
        },
        {
          title: this.$i18n.t('item["Score"]'),
          align: 'center',
          width: '5%',
          key: 'score',
        },
        {
          title: this.$i18n.t('item["Data Source"]'),
          align: 'center',
          width: '10%',
          key: 'data_source',
        },
        {
          title: this.$i18n.t('item["Resource"]'),
          align: 'start',
          width: '30%',
          key: 'resource_name',
        },
        {
          title: this.$i18n.t('item["Description"]'),
          align: 'start',
          width: '30%',
          key: 'description',
        },
        {
          title: this.$i18n.t('item["Tags"]'),
          align: 'start',
          width: '5%',
          key: 'tags',
          sortable: false,
        },
        {
          title: this.$i18n.t('item["Action"]'),
          align: 'center',
          width: '5%',
          key: 'action',
          sortable: false,
        },
      ]
    },
    sortedFindingHistory() {
      return this.findingHistory.slice().sort((a, b) => {
        return b.search_at - a.search_at // desc
      })
    },
    availableFindingHistory() {
      if (!this.isOrganizationMode) {
        return this.sortedFindingHistory
      }
      return this.sortedFindingHistory.filter(
        (history) =>
          !history.search_condition?.tag?.length &&
          !history.search_condition?.resourceName?.length
      )
    },
    availablePopularSearchConditions() {
      if (!this.isOrganizationMode) {
        return this.popularSearchConditions
      }
      return this.popularSearchConditions.filter(
        (condition) =>
          !condition.search_condition?.tag?.length &&
          !condition.search_condition?.resourceName?.length
      )
    },
    formatScore() {
      return (score) => {
        if (!Number.isInteger(score)) {
          return score
        }
        return score.toFixed(2)
      }
    },
    itemCount() {
      return (items) => {
        if (items && items.length) {
          return items.length
        }
        return 0
      }
    },
    pendDialogTitle() {
      if (this.isArchived) {
        return `message['Do you want to archive this?']`
      }
      return `message['Do you want to update PENDING this?']`
    },
    pendDialogNoteLabel() {
      if (this.isArchived) {
        return 'archive note'
      }
      return 'pending note'
    },
    pendDialogSubmitButtonText() {
      let label = ''
      if (this.isArchived) {
        label = 'ARCHIVE'
      } else if (this.pendModel.expired_at === 'No expiration') {
        label = 'ARCHIVE'
      } else {
        label = 'PEND'
      }
      if (this.pendAll) {
        label += ' ALL'
      }
      return label
    },
  },
  async mounted() {
    this.isInitializing = true
    await this.reSign()
    this.findingHistory = this.getSearchHistory()
    if (this.isOrganizationMode) {
      await this.UpdateAlertFirstViewedAt()
    } else {
      await Promise.all([
        this.UpdateAlertFirstViewedAt(),
        this.getTag(),
        this.listResourceNameForCombobox(),
      ])
    }
    await this.refleshList(true)
    this.isInitializing = false
  },
  methods: {
    async refleshList(parse) {
      this.table.options.page = 1
      this.table.total = 0
      await this.loadList(parse)
    },
    updateOptions(options) {
      if (this.isInitializing) {
        return
      }
      this.table.options.page = options.page
      this.table.options.itemsPerPage = options.itemsPerPage
      this.loadList(true)
    },
    changeDisplayMode() {
      this.table.selected = []
      this.listSequence++
      this.refleshList()
    },
    async openRiskFinding(asset, id) {
      const scope = this.assetScope
      let item
      if (this.isOrganizationMode) {
        const result = await this.listFindingForOrganization(
          this.getCurrentOrganizationID(),
          '&finding_id=' +
            encodeURIComponent(id) +
            '&from_score=0&to_score=1&status=0&limit=1'
        )
        const detail = result.findings?.[0]
        if (!detail || detail.finding.project_id !== asset.project_id)
          throw new Error('Finding unavailable')
        item = this.organizationFindingModel(detail)
      } else {
        item = await this.getFindingDetail(id)
        if (item.project_id !== asset.project_id)
          throw new Error('Finding unavailable')
      }
      if (scope !== this.assetScope) return
      await this.handleViewItem({ value: item })
    },
    async loadAssets(options) {
      return this.loadAssetPage(options, null)
    },
    async loadAssetPackages(asset, page, packageKey = null) {
      const list = await this.loadAssetPage(
        {
          page,
          itemsPerPage: 20,
          sortBy: [{ key: 'finding_id', order: 'asc' }],
        },
        asset,
        true,
        packageKey,
        ['google:scc']
      )
      return { packages: list.packages || [], total: list.total || 0 }
    },
    async loadAssetDetails(asset, page, packageKey) {
      const scope = this.assetScope
      const list = await this.loadAssetPage(
        {
          page,
          itemsPerPage: 20,
          sortBy: [{ key: 'finding_id', order: 'asc' }],
        },
        asset,
        false,
        packageKey,
        packageKey
          ? ['google:scc']
          : (asset.data_sources || []).filter(
              (source) => source !== 'google:scc'
            )
      )
      if (scope !== this.assetScope) return { items: [], total: 0 }
      const items = this.isOrganizationMode
        ? (list.findings || []).map(this.organizationFindingModel)
        : await Promise.all((list.finding_id || []).map(this.getFindingDetail))
      return { items, total: list.total || 0 }
    },
    async loadAssetPage(
      options,
      asset,
      packageView = false,
      packageKey = null,
      sources = null
    ) {
      const params = new URLSearchParams(this.getSearchCondition(false))
      params.set('offset', (options.page - 1) * options.itemsPerPage)
      params.set('limit', options.itemsPerPage)
      params.set('sort', options.sortBy?.[0]?.key || 'score')
      params.set('direction', options.sortBy?.[0]?.order || 'desc')
      params.set('asset_view', asset ? 'false' : 'true')
      if (packageView) params.set('package_view', 'true')
      if (packageKey) params.set('package_key', packageKey)
      if (sources) {
        const selected = params.get('data_source')?.split(',').filter(Boolean)
        const scoped = selected?.length
          ? sources.filter((source) =>
              selected.some((prefix) => source.startsWith(prefix))
            )
          : sources
        if (!scoped.length)
          return { findings: [], finding_id: [], packages: [], total: 0 }
        params.set('data_source', scoped.join(','))
      }
      if (asset) {
        params.set('asset_type', asset.asset_type)
        params.set('asset_key', asset.asset_key)
        params.set('asset_project_id', asset.project_id)
      }
      const condition = '&' + params.toString()
      return this.isOrganizationMode
        ? this.listFindingForOrganization(
            this.getCurrentOrganizationID(),
            condition
          )
        : this.listFinding(condition)
    },
    async loadList(parse) {
      if (parse) this.parseQuery()
      if (this.displayMode === 'asset') {
        this.getSearchCondition()
        this.assetRevision++
        this.loading = false
        return
      }
      if (this.isOrganizationMode) {
        await this.loadListForOrganization(false)
      } else {
        await this.loadProjectList(false)
      }
    },
    async loadProjectList(parse) {
      const sequence = ++this.listSequence
      this.loading = true
      this.clearList()
      if (parse) {
        this.parseQuery()
      }
      const list = await this.listFinding(this.getSearchCondition())
      if (sequence !== this.listSequence) return
      if (!list.finding_id || list.finding_id.length == 0) {
        this.loading = false
        return
      }
      this.table.total = list.total
      let findings = []
      for (const id of list.finding_id) {
        findings.push(this.getFindingDetail(id))
      }
      const items = await Promise.all(findings)
      if (sequence !== this.listSequence) return
      this.table.items = items
      this.loading = false
    },
    async loadListForOrganization(parse) {
      const sequence = ++this.listSequence
      this.loading = true
      this.clearList()
      if (parse) {
        this.parseQuery()
      }
      const list = await this.listFindingForOrganization(
        this.getCurrentOrganizationID(),
        this.getSearchCondition()
      )
      if (sequence !== this.listSequence) return
      if (!list.findings || list.findings.length == 0) {
        this.loading = false
        return
      }
      this.table.total = list.total
      this.table.items = list.findings.map(this.organizationFindingModel)
      this.loading = false
    },
    organizationFindingModel(findingDetail) {
      return {
        finding_id: findingDetail.finding.finding_id,
        project_id: findingDetail.finding.project_id,
        status: findingDetail.pend_info
          ? findingDetail.pend_info.status
          : 'ACTIVE',
        score: findingDetail.finding.score,
        original_score: findingDetail.finding.original_score,
        data_source: findingDetail.finding.data_source,
        resource_name: findingDetail.finding.resource_name,
        description: findingDetail.finding.description,
        tags: findingDetail.finding_tags || [],
        data: findingDetail.finding.data,
        updated_at: findingDetail.finding.updated_at,
        created_at: findingDetail.finding.created_at,
        pendModel: {
          finding_id: findingDetail.finding.finding_id,
          pend_user_id:
            findingDetail.pend_info && findingDetail.pend_info.user_name
              ? 1
              : 0,
          pend_user: findingDetail.pend_info
            ? findingDetail.pend_info.user_name
            : '',
          note: findingDetail.pend_info ? findingDetail.pend_info.note : '',
          expired_at: findingDetail.pend_info
            ? findingDetail.pend_info.expired_at
            : null,
        },
      }
    },
    async getFindingDetail(id) {
      const [finding, tag, pend] = await Promise.all([
        this.getFinding(id),
        this.listFindingTag(id),
        this.getPendFinding(id),
      ])
      return {
        finding_id: id,
        project_id: finding.project_id,
        status: this.isPending(pend),
        score: finding.score,
        original_score: finding.original_score,
        data_source: finding.data_source,
        resource_name: finding.resource_name,
        description: finding.description,
        tags: tag,
        data: finding.data,
        updated_at: finding.updated_at,
        created_at: finding.created_at,
        pendModel: {
          finding_id: id,
          pend_user_id: pend.pend_user_id ? pend.pend_user_id : 0,
          pend_user: pend.pend_user_id
            ? await this.getPendUser(pend.pend_user_id)
            : '',
          note: pend.note ? pend.note : '',
          expired_at: pend.expired_at ? pend.expired_at : null,
          false_positive: pend.false_positive,
        },
      }
    },
    clearList() {
      this.table.items = []
    },
    isPending(pend) {
      if (!pend.finding_id) {
        return 'ACTIVE'
      }
      if (pend.expired_at && pend.expired_at < Math.floor(Date.now() / 1000)) {
        return 'ACTIVE'
      }
      return 'ARCHIVE'
    },

    async getTag() {
      this.searchForm.tagList = []
      const tag = await this.listFindingTagName()
      this.searchForm.tagList = tag
    },
    getActionList(item) {
      let list = [
        { text: 'View Finding', icon: 'mdi-eye', click: this.handleViewItem },
      ]
      if (!item.value.status) return list
      if (item.value.status === 'ACTIVE') {
        list.push({
          text: 'Archive Finding',
          icon: 'mdi-archive',
          click: this.handleArchiveItem,
        })
        list.push({
          text: 'Pend Finding',
          icon: 'mdi-check-circle-outline',
          click: this.handlePendItem,
        })
      } else {
        list.push({
          text: 'Activate Finding',
          icon: 'mdi-check-circle',
          click: this.handleActivateItem,
        })
      }
      list.push({
        text: 'Delete Finding',
        icon: 'mdi-trash-can-outline',
        click: this.handleDeleteItem,
      })
      return list
    },
    getSelectedActionList() {
      let list = []
      if (this.searchModel.status != this.getFindingStatus('ARCHIVE')) {
        list.push({
          text: 'Archive selected findings',
          icon: 'mdi-archive',
          click: this.handleArchiveSelected,
        })
        list.push({
          text: 'Pend selected findings',
          icon: 'mdi-check-circle-outline',
          click: this.handlePendSelected,
        })
      }
      if (this.searchModel.status != this.getFindingStatus('ACTIVE')) {
        list.push({
          text: 'Activate selected findings',
          icon: 'mdi-check-circle',
          click: this.handleActivateSelected,
        })
      }
      list.push({
        text: 'Delete selected findings',
        icon: 'mdi-trash-can-outline',
        click: this.handleDeleteSelected,
      })
      list.push({
        text: 'Download selected findings CSV',
        icon: 'mdi-file-download-outline',
        click: this.handleDownloadCSVSelected,
      })
      return list
    },

    // handler
    async handleRowClick(event, findings) {
      this.handleViewItem(findings.item)
    },
    async handleViewItem(item) {
      this.findingModel = Object.assign(this.findingModel, item.value)
      this.findingModel.urls = await this.getUrlsFromJson(
        this.findingModel.data
      )
      this.recommendModel = await this.getRecommend(
        this.findingModel.finding_id,
        this.findingModel.project_id
      )
      this.overrideRecommend()
      this.viewDialog = true
      this.aiLoading = true
      await this.getAISummaryContent()
      this.aiLoading = false
    },
    overrideRecommend() {
      let d
      try {
        d = JSON.parse(this.findingModel.data) || {}
      } catch {
        return
      }
      switch (this.findingModel.data_source) {
        case 'google:scc':
          if (d.source_properties && d.source_properties.Recommendation) {
            this.recommendModel.recommendation =
              d.source_properties.Recommendation
          }
          break
        case 'aws:guard-duty':
          if (d.Title && d.Description) {
            this.recommendModel.risk = d.Title + '\n- ' + d.Description
          }
          break
        case 'diagnosis:application-scan':
          this.recommendModel.recommendation =
            this.recommendModel.recommendation.replaceAll(
              '\nPhase:',
              '\n\nPhase:'
            )
          break
        default:
          break
      }
    },
    parseQuery() {
      if (!this.$route.query) return
      const query = this.$route.query
      this.searchModel.assetName = query.asset_name
        ? String(query.asset_name)
        : ''
      if (query.finding_id && query.finding_id != '') {
        this.searchModel.findingID = query.finding_id
      }
      if (query.alert_id && query.alert_id != '') {
        this.searchModel.alertID = query.alert_id
      }
      if (query.data_source && query.data_source != '') {
        this.searchModel.dataSource = String(query.data_source).split(',')
      }
      if (!this.isOrganizationMode && query.tag && query.tag != '') {
        this.searchModel.tag = String(query.tag).split(',')
      }
      if (
        !this.isOrganizationMode &&
        query.resource_name &&
        query.resource_name != ''
      ) {
        this.searchModel.resourceName = String(query.resource_name).split(',')
      }
      this.searchModel.scoreFrom = 0.5
      this.searchModel.scoreTo = 1.0
      if (query.from_score) {
        this.searchModel.scoreFrom = query.from_score
      }
      this.searchModel.status = this.getFindingStatus('ACTIVE')
      if (query.status) {
        this.searchModel.status = query.status
      }
      this.setStatusTab()
    },
    getSearchCondition(updateRoute = true) {
      let searchCond = ''
      let queryOld = this.$route.query
      let queryNew = {}
      if (this.displayMode === 'asset') {
        queryNew.asset_view = 'true'
        if (this.searchModel.assetName) {
          searchCond +=
            '&asset_name=' + encodeURIComponent(this.searchModel.assetName)
          queryNew.asset_name = this.searchModel.assetName
        }
      }
      for (const key of ['project_id', 'organization_id', 'mode']) {
        if (queryOld[key] !== undefined) queryNew[key] = queryOld[key]
      }
      if (this.searchModel.findingID) {
        searchCond += '&finding_id=' + this.searchModel.findingID
        queryNew.finding_id = this.searchModel.findingID
      }
      if (this.searchModel.alertID) {
        searchCond += '&alert_id=' + this.searchModel.alertID
        queryNew.alert_id = this.searchModel.alertID
      }
      if (this.searchModel.dataSource?.length) {
        searchCond +=
          '&data_source=' + encodeURIComponent(this.searchModel.dataSource)
        queryNew.data_source = this.searchModel.dataSource
      }
      if (!this.isOrganizationMode && this.searchModel.tag?.length) {
        searchCond += '&tag=' + encodeURIComponent(this.searchModel.tag)
        queryNew.tag = this.searchModel.tag
      }
      if (!this.isOrganizationMode && this.searchModel.resourceName?.length) {
        searchCond +=
          '&resource_name=' + encodeURIComponent(this.searchModel.resourceName)
        queryNew.resource_name = this.searchModel.resourceName
      }
      if (!this.searchModel.scoreFrom) {
        this.searchModel.scoreFrom = 0
      }
      searchCond += '&from_score=' + this.searchModel.scoreFrom
      queryNew.from_score = this.searchModel.scoreFrom
      if (this.searchModel.status) {
        searchCond += '&status=' + this.searchModel.status
        queryNew.status = this.searchModel.status
      }
      const offset =
        (this.table.options.page - 1) * this.table.options.itemsPerPage
      const limit = this.table.options.itemsPerPage
      const sort = this.table.sort.key
      const direction = this.table.sort.direction
      searchCond +=
        '&offset=' +
        offset +
        '&limit=' +
        limit +
        '&sort=' +
        sort +
        '&direction=' +
        direction
      const scopeKey = this.isOrganizationMode
        ? 'organization_id'
        : 'project_id'
      const scopeID = this.isOrganizationMode
        ? this.getCurrentOrganizationID()
        : this.getCurrentProjectID()
      if (
        updateRoute &&
        String(queryOld[scopeKey]) === String(scopeID) &&
        Object.entries(queryNew).sort().toString() !=
          Object.entries(queryOld).sort().toString()
      ) {
        this.$router.push({ query: queryNew })
      }
      return searchCond
    },
    handleSort(newSort) {
      if (!newSort.length) return
      const newSortKey = newSort[0].key
      const oldKey = this.table.sort.key
      const oldDirection = this.table.sort.direction
      if (oldKey === newSortKey) {
        this.table.sort.direction = oldDirection === 'asc' ? 'desc' : 'asc' // reverse direction
      } else {
        this.table.sort.key = newSortKey
        this.table.sort.direction = 'asc'
      }
      this.refleshList()
    },
    handleSearch() {
      this.$refs.refDataSource.blur()
      this.$refs.refTag.blur()
      this.$refs.refResourceName.blur()
      this.$nextTick(() => {
        this.refleshList()
        this.updateSearchHistory()
      })
    },
    handleNewTag() {
      this.tagDialog = true
    },
    async handleNewTagSubmit(newTag) {
      this.loading = true
      if (this.findingModel.finding_id && newTag) {
        await this.tagFinding(
          this.findingModel.project_id,
          this.findingModel.finding_id,
          newTag
        )
        this.finishSuccess('Success: New Tag `' + newTag + '`.')
      }
      this.loading = false
    },
    async handleUntag(item) {
      this.loading = true
      if (item.finding_tag_id) {
        await this.untagFinding(
          this.findingModel.project_id,
          item.finding_tag_id
        )
        this.finishSuccess('Success: Untag `' + item.tag + '`.')
      }
      this.viewDialog = false
      this.loading = false
    },
    // Delete
    handleDeleteItem(row) {
      this.findingModel = Object.assign(this.findingModel, row.value)
      this.deleteDialog = true
    },
    async handleDeleteSubmit() {
      this.loading = true
      await this.deleteFinding(
        this.findingModel.project_id,
        this.findingModel.finding_id
      )
      this.finishSuccess('Success: Delete.')
    },
    async handleDeleteSelected() {
      this.loading = true
      const count = this.table.selected.length
      this.table.selected.forEach(async (item) => {
        if (!item.finding_id) return
        await this.deleteFinding(item.project_id, item.finding_id)
      })
      this.table.selected = []
      this.finishSuccess('Success: Delete ' + count + ' findings.')
    },
    async handleActivateItem(row) {
      this.loading = true
      await this.deletePendFinding(row.value.project_id, row.value.finding_id)
      this.finishSuccess('Success: Activated.')
    },
    async handleActivateSelected() {
      this.loading = true
      const count = this.table.selected.length
      this.table.selected.forEach(async (item) => {
        if (!item.finding_id) return
        await this.deletePendFinding(item.project_id, item.finding_id)
      })
      this.table.selected = []
      this.finishSuccess('Success: Activated ' + count + ' findings.')
    },
    // Pend
    handleArchiveButtonClick() {
      this.pendAll = false
      this.isArchived = true
      this.pendModel.false_positive = false
      this.assignPendModel()
      this.pendDialog = true
    },
    handlePendButtonClick() {
      this.pendAll = false
      this.isArchived = false
      this.pendModel.false_positive = false
      this.assignPendModel()
      this.pendDialog = true
    },
    handleArchiveItem(row) {
      this.findingModel = Object.assign(this.findingModel, row.value)
      this.assignPendModel()
      this.pendAll = false
      this.isArchived = true
      this.pendDialog = true
    },
    handlePendItem(row) {
      this.findingModel = Object.assign(this.findingModel, row.value)
      this.pendAll = false
      this.assignPendModel()
      this.isArchived = false
      this.pendDialog = true
    },
    async handlePendSubmit(pendModel) {
      this.loading = true
      const pendReason = this.getPendReason(pendModel.false_positive)
      if (this.pendAll) {
        const count = this.table.selected.length
        this.table.selected.forEach(async (item) => {
          if (!item.finding_id) return
          await this.putPendFinding(
            item.project_id,
            item.finding_id,
            pendModel.note,
            pendReason,
            this.getPendExpiredSecound(pendModel.expired_at)
          )
        })
        this.table.selected = []
        if (this.isArchived) {
          this.finishSuccess('Success: Archived ' + count + ' findings.')
          return
        }
        this.finishSuccess('Success: Pend ' + count + ' findings.')
      } else {
        await this.putPendFinding(
          this.findingModel.project_id,
          pendModel.finding_id,
          pendModel.note,
          pendReason,
          this.getPendExpiredSecound(pendModel.expired_at)
        )
        if (this.isArchived) {
          this.finishSuccess('Success: Archived.')
          return
        }
        this.finishSuccess('Success: Pending.')
      }
    },
    async handleArchiveSelected() {
      this.pendAll = true
      this.pendModel.note = ''
      this.pendModel.expired_at = null
      this.isArchived = true
      this.pendDialog = true
    },
    async handlePendSelected() {
      this.pendAll = true
      this.pendModel.note = ''
      this.isArchived = false
      this.pendDialog = true
    },
    getPendExpiredSecound(expiredAt) {
      const parsedDate = Date.parse(expiredAt)
      if (!isNaN(parsedDate)) {
        return parsedDate / 1000
      }
      const nowUnix = Math.floor(Date.now() / 1000)
      const oneDaySec = 86400
      switch (expiredAt) {
        case 'No expiration':
          return null
        case '3 days':
          return nowUnix + oneDaySec * 3
        case '7 days':
          return nowUnix + oneDaySec * 7
        case '30 days':
          return nowUnix + oneDaySec * 30
        case '90 days':
          return nowUnix + oneDaySec * 90
        default:
          return null
      }
    },
    getPendReason(false_positive) {
      if (false_positive) {
        return 1
      }
      return 0
    },
    async handleRecommendItem() {
      this.recommendDialog = true
    },
    handleChangeStatus(tabNumber) {
      switch (tabNumber) {
        case 0:
          this.searchModel.status = this.getFindingStatus('ACTIVE')
          break
        case 1:
          this.searchModel.status = this.getFindingStatus('ARCHIVE')
          break
        case 2:
          this.searchModel.status = this.getFindingStatus('ALL')
          break
        default:
          this.searchModel.status = this.getFindingStatus('ACTIVE')
      }
      this.loadList()
    },
    setStatusTab() {
      const status = this.getFindingStatusText(this.searchModel.status)
      switch (status) {
        case 'ACTIVE':
          this.searchModel.tab = 0
          break
        case 'ARCHIVE':
          this.searchModel.tab = 1
          break
        case 'ALL':
          this.searchModel.tab = 2
          break
        default:
          this.searchModel.tab = 0
      }
    },

    // CSV
    handleDownloadCSVSelected() {
      this.loading = true
      const count = this.table.selected.length
      let csv =
        '\ufeff' +
        'finding_id,data_source,description,score,status,tags,created_at,updtated_at\n'
      this.table.selected.forEach((item) => {
        let created_at = Util.formatDate(
          new Date(item.created_at * 1000),
          'yyyy/MM/dd HH:mm'
        )
        let updated_at = Util.formatDate(
          new Date(item.updated_at * 1000),
          'yyyy/MM/dd HH:mm'
        )
        if (!item.finding_id) return
        let tags = ''
        if (item.tags && Array.isArray(item.tags)) {
          tags = item.tags.map((tag) => tag.tag).join(',')
        }
        const line =
          '' +
          item['finding_id'] +
          ',"' +
          item['data_source'] +
          '","' +
          item['description'] +
          '",' +
          item['score'] +
          ',"' +
          item['status'] +
          '","' +
          tags +
          '","' +
          created_at +
          '","' +
          updated_at +
          '"\n'
        csv += line
      })
      let blob = new Blob([csv], { type: 'text/csv' })
      let link = document.createElement('a')
      let fileDate = Util.formatDate(new Date(), 'yyyyMMddTHHmmss')
      link.href = window.URL.createObjectURL(blob)
      link.download = 'finding_' + fileDate + '.csv'
      link.click()
      this.finishSuccess('Success: Export ' + count + ' findings.')
    },

    // searchHistory
    getSearchHistory() {
      if (this.$store.state.findingHistory) {
        return this.$store.state.findingHistory
      }
      return []
    },
    async deleteSearchHistory(target) {
      let history = []
      for (const h of this.getSearchHistory()) {
        if (h.search_at == target.search_at) {
          continue
        }
        history.push(h)
      }
      await store.commit('updateFindingHistory', history)
      this.findingHistory = history
    },
    async searchByHistory(target) {
      this.searchModel = {}
      this.searchModel = Object.assign(
        this.searchModel,
        target.search_condition
      ) // merge & ovveride
      this.refleshList()
      await this.updateSearchHistory()
    },
    async searchByPopularCondition(target) {
      this.searchModel = {}
      this.searchModel = Object.assign(
        this.searchModel,
        target.search_condition
      ) // merge & ovveride
      this.refleshList()
      this.setStatusTab()
    },
    async updateSearchHistory() {
      const currentSearch = {
        search_at: Date.now(),
        label: this.getSearchHistoryLabel(),
        tooltip: this.getSearchHistoryTooltip(),
        search_condition: Object.assign({}, this.searchModel), // copy obj
      }
      if (this.displayMode !== 'asset')
        delete currentSearch.search_condition.assetName
      let history = []
      let existsHistory = false
      for (const h of this.getSearchHistory()) {
        if (h.tooltip === currentSearch.tooltip) {
          history.push(currentSearch)
          existsHistory = true
        } else {
          history.push(h)
        }
      }
      if (!existsHistory) {
        history.push(currentSearch)
      }

      this.findingHistory = []
      await this.findingHistory.push(...history)
      this.findingHistory = await this.findingHistory.slice().sort((a, b) => {
        return b.search_at - a.search_at
      }) // desc
      if (this.findingHistory.length > 30) {
        this.findingHistory.pop()
      }
      await store.commit('updateFindingHistory', this.findingHistory)
    },
    getSearchHistoryLabel() {
      let labels = []
      if (this.searchModel.findingID) {
        labels.push(this.searchModel.findingID)
      }
      if (this.searchModel.dataSource) {
        for (const ds of this.searchModel.dataSource) {
          labels.push(ds)
        }
      }
      if (this.searchModel.tag) {
        for (const t of this.searchModel.tag) {
          labels.push(t)
        }
      }
      if (this.searchModel.resourceName) {
        for (const rn of this.searchModel.resourceName) {
          labels.push(rn)
        }
      }
      if (this.displayMode === 'asset' && this.searchModel.assetName)
        labels.push('asset:' + this.searchModel.assetName)
      if (this.searchModel.alertID) {
        labels.push('alert:' + this.searchModel.alertID)
      }
      labels.push('score:' + this.searchModel.scoreFrom)

      let formatedLabel = ''
      for (const l of labels) {
        if (formatedLabel.length > 0) {
          formatedLabel = formatedLabel + ', '
        }
        formatedLabel = formatedLabel + l
        if (formatedLabel.length > 15) {
          formatedLabel = formatedLabel + '...'
          return formatedLabel
        }
      }
      return formatedLabel
    },
    getSearchHistoryTooltip() {
      let tooltip = ''
      if (this.searchModel.findingID) {
        tooltip += '- finding_id: ' + this.searchModel.findingID + '\n'
      }
      if (
        this.searchModel.dataSource &&
        this.searchModel.dataSource.length > 0
      ) {
        tooltip += '- data_source: ' + this.searchModel.dataSource + '\n'
      }
      if (this.searchModel.tag && this.searchModel.tag.length > 0) {
        tooltip += '- tag: ' + this.searchModel.tag + '\n'
      }
      if (
        this.searchModel.resourceName &&
        this.searchModel.resourceName.length > 0
      ) {
        tooltip += '- resource_name: ' + this.searchModel.resourceName + '\n'
      }
      if (this.searchModel.alertID) {
        tooltip += '- alert_id: ' + this.searchModel.alertID + '\n'
      }
      if (this.displayMode === 'asset' && this.searchModel.assetName)
        tooltip += '- asset_name: ' + this.searchModel.assetName + '\n'
      tooltip += '- score: ' + this.searchModel.scoreFrom + '\n'
      return tooltip
    },
    async getAISummaryContent() {
      if (this.aiFetchProgress) {
        this.abortAIFetching()
        this.aiFetchController = new AbortController()
      }
      this.aiFetchProgress = true
      this.aiAnswer = ''
      const self = this // reference `this`（Vue instance）
      // api
      this.getAISummaryStream(
        this.findingModel.finding_id,
        this.$i18n.locale,
        this.aiFetchController.signal,
        this.findingModel.project_id
      )
        .then((resp) => {
          const reader = resp.body.getReader()
          const decoder = new TextDecoder()
          return reader.read().then(function processText({ done, value }) {
            if (done) {
              self.aiFetchProgress = false
              return
            }
            self.aiAnswer += decoder.decode(value) // `self.aiAnswer` = `this.aiAnswer`
            return reader.read().then(processText) // recursive read the next chunk
          })
        })
        .catch((err) => {
          if (err.name === 'AbortError') {
            console.warn('Fetch aborted')
            return
          } else {
            return Promise.reject(err)
          }
        })
    },
    async abortAIFetching() {
      this.aiFetchController.abort() // Abort the fetch request
    },
    assignPendModel() {
      let expired_at = null
      if (this.findingModel.pendModel.expired_at) {
        expired_at = this.formatTime(this.findingModel.pendModel.expired_at)
      }
      this.pendModel = {
        finding_id: this.findingModel.finding_id,
        pend_user_id: this.findingModel.pendModel.pend_user_id,
        note: this.findingModel.pendModel.note,
        expired_at: expired_at,
      }
    },
    async getPendUser(userID) {
      const user = await this.getUserAPI(userID).catch((err) => {
        console.error(err)
        return null
      })
      return user?.name || ''
    },

    // finish
    async finishSuccess(msg) {
      await new Promise((resolve) => setTimeout(resolve, 500))
      this.$refs.snackbar.notifySuccess(msg)
      this.finish(true)
    },
    async finishError(msg) {
      await new Promise((resolve) => setTimeout(resolve, 500))
      this.$refs.snackbar.notifyError(msg)
      this.finish(false)
    },
    async finish(reflesh) {
      this.loading = false
      this.viewDialog = false
      this.deleteDialog = false
      this.pendDialog = false
      this.tagDialog = false
      if (reflesh) {
        this.handleSearch()
      }
    },
    toPascalCase(str) {
      return str
        .split(/[._]/)
        .map(
          (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join('')
    },
    getUrlsFromJson(data) {
      if (!data) {
        return []
      }

      try {
        const jsonData = JSON.parse(data)
        const urlMap = new Map()

        const findUrls = (obj, parentKey = '') => {
          if (!obj) return

          if (typeof obj === 'object') {
            for (const [key, value] of Object.entries(obj)) {
              if (typeof value === 'string') {
                const extractedUrls = value.match(/https?:\/\/[^\s"<>)]+/g)
                if (extractedUrls) {
                  extractedUrls.forEach((url) => {
                    if (
                      !urlMap.has(url) ||
                      parentKey.length + key.length < urlMap.get(url).length
                    ) {
                      urlMap.set(url, key)
                    }
                  })
                }
              }
              if (value && typeof value === 'object') {
                findUrls(value, `${parentKey}${key}.`)
              }
            }
          }
        }

        findUrls(jsonData)
        return Array.from(urlMap).map(([url, label]) => ({
          url,
          label: this.toPascalCase(label),
        }))
      } catch (e) {
        console.error('Error parsing JSON:', e)
        return []
      }
    },
  },
}
</script>

<style lang="scss">
.wrap {
  word-wrap: break-word;
  white-space: pre-wrap;
}
.finding-heading-toolbar .v-toolbar__content {
  height: auto !important;
  min-height: 64px;
  flex-wrap: wrap;
  gap: 8px 0;
  padding: 8px 0;
}
.asset-scope-notice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0 16px;
  padding: 8px 12px;
  max-width: 620px;
  min-width: 0;
  border: 1px solid rgba(var(--v-theme-info), 0.25);
  border-radius: 6px;
  background: rgba(var(--v-theme-info), 0.08);
  color: rgb(var(--v-theme-on-surface));
  font-size: 0.75rem;
  line-height: 1.6;
}
.asset-scope-notice > .v-icon {
  flex-shrink: 0;
  color: rgb(var(--v-theme-info));
}
.asset-view-switch .v-switch__thumb {
  background-color: rgb(var(--v-theme-surface));
}
.asset-view-switch .v-selection-control--dirty .v-switch__track {
  opacity: 1;
}
</style>
