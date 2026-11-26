export interface ExperienceCopyConfig {
  welcome: {
    badge: string;
    headline: string;
    supportingText: string;
    startCta: string;
    footerText: string;
  };
  nameEntry: {
    stepLabel: string;
    headline: string;
    supportingText: string;
    placeholder: string;
    continueCta: string;
    backCta: string;
    errorRequired: string;
    errorTooLong: string;
  };
  wordSelection: {
    stepLabel: string;
    headline: string;
    supportingText: string;
    searchPlaceholder: string;
    selectionStatus: string;
    continueCta: string;
    backCta: string;
    emptySearch: string;
    resetSearchCta: string;
  };
  review: {
    stepLabel: string;
    headline: string;
    supportingText: string;
    spatialPreviewLabel: string;
    confirmCta: string;
    confirmingCta: string;
    editCta: string;
  };
  success: {
    headline: string;
    supportingText: string;
    secondaryVisualCue: string;
    resetCountdownPrefix: string;
    finishNowCta: string;
    autoResetDelaySeconds: number;
  };
  error: {
    retryMessage: string;
    serverOfflineBanner: string;
    reconnectCta: string;
  };
}

export const experienceCopy: ExperienceCopyConfig = {
  welcome: {
    badge: "Words of a Century",
    headline: "Every Word Creates a Brighter Tomorrow.",
    supportingText: "Add your name, choose the word that fuels your spirit, spin the trophy 360°, and send your energy to the Century Wall!",
    startCta: "TAP TO START",
    footerText: "HOTEL MULIA SENAYAN ◆ 2–3 DEC 2026",
  },
  nameEntry: {
    stepLabel: "STEP 1 / 3",
    headline: "What’s your name?",
    supportingText: "Your name will be engraved on your trophy plaque and displayed on the Century Wall.",
    placeholder: "TYPE YOUR NAME",
    continueCta: "NEXT",
    backCta: "Back",
    errorRequired: "Please enter your name to continue.",
    errorTooLong: "Maximum 16 characters.",
  },
  wordSelection: {
    stepLabel: "STEP 2 / 3",
    headline: "Choose one word",
    supportingText: "Select the word that fuels your spirit.",
    searchPlaceholder: "Search a word…",
    selectionStatus: "1 word selected",
    continueCta: "NEXT",
    backCta: "Back",
    emptySearch: "No words match",
    resetSearchCta: "Reset Search",
  },
  review: {
    stepLabel: "STEP 3 / 3",
    headline: "Word confirmation",
    supportingText: "Swipe to explore your trophy from every angle. Happy with it? Send it to the Century Wall.",
    spatialPreviewLabel: "SWIPE TO ROTATE 360°",
    confirmCta: "SEND TO WALL",
    confirmingCta: "SENDING TO WALL…",
    editCta: "CHANGE WORD",
  },
  success: {
    headline: "Your word is now shining on the Century Wall.",
    supportingText: "Thank you for being part of Coca-Cola’s 100-year journey in Indonesia. Look up at the big screen in the foyer and watch your word come to life!",
    secondaryVisualCue: "Look up at the big screen in the foyer and watch your word come to life!",
    resetCountdownPrefix: "Returning to home in",
    finishNowCta: "Finish",
    autoResetDelaySeconds: 60,
  },
  error: {
    retryMessage: "Unable to send your word. Please try again.",
    serverOfflineBanner: "Local server connection lost. Checking localhost:3001...",
    reconnectCta: "Reconnect",
  },
};
