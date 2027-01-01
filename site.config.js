const SITE_CONFIG = {
  // "prelaunch" = teaser page with email signup
  // "launched"  = app download page with store links
  // "closed"    = farewell page (Rebuy has shut down)
  SITE_MODE: "closed",

  // Appwrite config for email signup (pre-launch mode only)
  APPWRITE_ENDPOINT: "https://base.anchorit.dk/v1",
  APPWRITE_PROJECT_ID: "69cec156003797f30534",
  APPWRITE_DATABASE_ID: "rebuy",
  APPWRITE_COLLECTION_ID: "signups",

  // Appwrite config for contact form (separate project & instance from signup)
  APPWRITE_APP_ENDPOINT: "https://base.anchorit.dk/v1",
  APPWRITE_APP_PROJECT_ID: "69cec156003797f30534",
  APPWRITE_CONTACT_COLLECTION_ID: "website_contact",

  // App store URLs (launched mode only)
  APP_STORE_URL: "https://apps.apple.com/dk/app/rebuy-kids-secondhand-dk/id6762342818",
  PLAY_STORE_URL: "https://play.google.com/store/apps/details?id=com.anchorit.rebuy",

  // Contact
  SUPPORT_EMAIL: "support@rebuy.dk",
};
