<template>
  <v-table v-if="items.length" density="comfortable" class="finding-table">
    <thead>
      <tr>
        <th>ID</th>
        <th class="text-center">
          {{ $t('assetView.status') }}
        </th>
        <th class="text-center">
          {{ $t('assetView.findingScore') }}
        </th>
        <th>{{ $t('assetView.findingDescription') }}</th>
        <th class="expand-column">
          <span class="sr-only">{{ $t('assetView.actions') }}</span>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="finding in items"
        :key="finding.finding_id"
        class="finding-row"
        tabindex="0"
        :aria-label="
          $t('assetView.showAISummary', {
            description: finding.description || finding.finding_id,
          })
        "
        @click="
          actions({ value: finding })[0].click({
            value: finding,
          })
        "
        @keydown.enter.self="
          actions({ value: finding })[0].click({
            value: finding,
          })
        "
        @keydown.space.self.prevent="
          actions({ value: finding })[0].click({
            value: finding,
          })
        "
      >
        <td>
          <v-btn
            variant="text"
            size="small"
            class="finding-id px-0"
            @click.stop="
              actions({ value: finding })[0].click({
                value: finding,
              })
            "
            >{{ finding.finding_id }}</v-btn
          >
        </td>
        <td class="text-center">
          <v-icon
            :color="statusColor(finding.status)"
            :aria-label="finding.status"
            role="img"
            >mdi-check-circle</v-icon
          >
        </td>
        <td class="text-center">
          <v-chip
            size="small"
            variant="flat"
            :color="scoreColor(finding.score || 0)"
            >{{ formatScore(finding.score || 0) }}</v-chip
          >
        </td>
        <td class="finding-description">
          <button
            type="button"
            class="finding-description-link wrap"
            :aria-label="
              $t('assetView.showAISummary', {
                description: finding.description || finding.finding_id,
              })
            "
            @click.stop="
              actions({ value: finding })[0].click({
                value: finding,
              })
            "
          >
            {{ finding.description || finding.finding_id }}
          </button>
          <div
            class="text-caption text-medium-emphasis wrap"
            v-for="line in vulnerability(finding.data).slice(0, 1)"
            :key="line"
          >
            {{ line }}
          </div>
          <details
            v-if="vulnerability(finding.data, true).length"
            class="finding-locations text-caption mt-1"
            @click.stop
          >
            <summary>{{ $t('assetView.locations') }}</summary>
            <div
              v-for="line in vulnerability(finding.data, true)"
              :key="line"
              class="wrap mt-1"
            >
              {{ line }}
            </div>
          </details>
        </td>
        <td @click.stop>
          <v-menu
            ><template v-slot:activator="{ props }"
              ><v-btn
                v-bind="props"
                icon="mdi-dots-vertical"
                variant="text"
                size="small"
                :aria-label="$t('assetView.actions')" /></template
            ><v-list density="compact"
              ><v-list-item
                v-for="action in actions({ value: finding })"
                :key="action.text"
                :prepend-icon="action.icon"
                @click="action.click({ value: finding })"
                ><v-list-item-title>{{
                  $t(`action['${action.text}']`)
                }}</v-list-item-title></v-list-item
              ></v-list
            ></v-menu
          >
        </td>
      </tr>
    </tbody>
  </v-table>
</template>
<script>
export default {
  props: {
    items: { type: Array, required: true },
    actions: { type: Function, required: true },
    scoreColor: { type: Function, required: true },
    formatScore: { type: Function, required: true },
    statusColor: { type: Function, required: true },
    vulnerability: { type: Function, required: true },
  },
}
</script>
<style scoped>
.finding-table :deep(th) {
  white-space: nowrap;
  font-size: 0.75rem;
  color: rgba(var(--v-theme-on-surface), 0.65);
  font-weight: 500;
}
.finding-table :deep(td) {
  font-size: 0.875rem;
}
.finding-table :deep(thead) {
  background: rgba(var(--v-theme-on-surface), 0.025);
}
.expand-column {
  width: 48px;
}
.finding-row {
  cursor: pointer;
}
.finding-row:hover {
  background: rgba(var(--v-theme-on-surface), 0.04);
}
.finding-row:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: -2px;
}
.finding-description {
  min-width: 240px;
  max-width: 560px;
  padding-top: 10px !important;
  padding-bottom: 10px !important;
}
.finding-description-link {
  color: rgb(var(--v-theme-primary));
  text-align: left;
  cursor: pointer;
}
.finding-description-link:hover {
  text-decoration: underline;
}
.finding-description-link:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
.finding-id {
  text-transform: none;
  font-variant-numeric: tabular-nums;
}
.finding-locations summary {
  cursor: pointer;
  color: rgb(var(--v-theme-primary));
}
.wrap {
  overflow-wrap: anywhere;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
