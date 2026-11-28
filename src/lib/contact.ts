// SPDX-FileCopyrightText: 2026 Mateo NICOUD
//
// SPDX-License-Identifier: AGPL-3.0-or-later

export const EDITEUR = "Matéo Nicoud";
export const ADRESSE = "contact@monaio.fr";
export const GITHUB = "https://github.com/aio-sloth";

const OBJET = "Parler de nos besoins";
const MESSAGE = "Bonjour,\n\nNotre structure : \nNos besoins : \n";

// `encodeURIComponent`, et non `URLSearchParams` : un client de
// messagerie garde le `+` tel quel à la place des espaces.
export const COURRIEL_BESOINS = `mailto:${ADRESSE}?subject=${encodeURIComponent(OBJET)}&body=${encodeURIComponent(MESSAGE)}`;
