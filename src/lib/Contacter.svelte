<!--
SPDX-FileCopyrightText: 2026 Mateo NICOUD

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script lang="ts">
  // L'action principale, l'adresse affichée à côté : on peut aussi la
  // copier et écrire soi-même.
  import { ADRESSE, COURRIEL_BESOINS } from "#lib/contact.js";
</script>

<div class="flex flex-wrap items-center gap-x-5 gap-y-2">
  <a
    href={COURRIEL_BESOINS}
    class="inline-flex min-h-12 items-center rounded-control bg-accent px-6 text-base font-bold text-surface"
    >Parler de vos besoins</a
  >
  <span class="text-lg font-semibold text-surface select-all">{ADRESSE}</span>
</div>
