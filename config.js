try {
  if (!process.env._DOTENV_LOADED) {
    require("dotenv").config({ path: require("path").join(__dirname, ".env") });
    process.env._DOTENV_LOADED = "1";
  }
} catch {}

const asBool = (v, d) => (v == null ? d : /^(1|true|yes|on)$/i.test(String(v)));
const asNum = (v, d) =>
  v == null || v === "" || Number.isNaN(Number(v)) ? d : Number(v);
const asStr = (v, d) => (v == null ? d : String(v));

const config = {

  // basic bot info
  TOKEN: asStr(process.env.TOKEN, ""),
  APP_ID: asStr(process.env.APP_ID, ""),
  DEV_GUILD_ID: asStr(process.env.DEV_GUILD_ID, ""), 

  // Database
  MONGO_URI: asStr(process.env.MONGO_URI, ""),

  // lets you turn db logs on/off so dev mode isn’t flooded
  DB_LOGGING: asBool(process.env.DB_LOGGING, true),

  // how many fast retries before it switches to slow mode
  DB_MAX_IMMEDIATE_RETRIES: asNum(process.env.DB_MAX_IMMEDIATE_RETRIES, 5),

  // slow retry timer
  DB_SLOW_RETRY_MS: asNum(process.env.DB_SLOW_RETRY_MS, 60000),

  // base ms for the fast retry backoff curve
  DB_BACKOFF_BASE: asNum(process.env.DB_BACKOFF_BASE, 1000),

  // max ms the fast backoff can reach
  DB_MAX_BACKOFF: asNum(process.env.DB_MAX_BACKOFF, 30000),

  // Commands
  PREFIX: asStr(process.env.PREFIX, "!"), // basic prefix

  // Feature toggles
  // turns hot reload on/off
  HOT_RELOAD: asBool(process.env.HOT_RELOAD, false),

  // handles shutdown signals so it closes clean
  PROCESS_HANDLERS: asBool(process.env.PROCESS_HANDLERS, true),

  // warns you if you try using an intent you didn't enable
  CHECK_INTENTS: asBool(process.env.CHECK_INTENTS, true),

  // helps catch typos on event names
  CHECK_EVENT_NAMES: asBool(process.env.CHECK_EVENT_NAMES, true),

  // pushes slash commands on startup
  REGISTER_COMMANDS: asBool(process.env.REGISTER_COMMANDS, true),

  // cleaner console errors
  FANCY_ERRORS: asBool(process.env.FANCY_ERRORS, true),

  // ERLC & Session
  ERLC_API_KEY: asStr(process.env.ERLC_API_KEY, "hQKyRxBPxsRujLguzGhs-MbcctkOanLsxENXbAzyIGwuuzvMmrpcFDgDOHGeg"),
  MAIN_GUILD_ID: asStr(process.env.MAIN_GUILD_ID, ""),
  ROLE_ON_DUTY: asStr(process.env.ROLE_ON_DUTY, ""),
  ROLE_SESSION_PING: asStr(process.env.ROLE_SESSION_PING, ""),
  CHANNEL_SESSION: asStr(process.env.CHANNEL_SESSION, ""),
  ERLC_SERVER_NAME: asStr(process.env.ERLC_SERVER_NAME, "Chicago Roleplay"),
  ERLC_SERVER_CODE: asStr(process.env.ERLC_SERVER_CODE, " CHRPSRP"),
  ERLC_JOIN_LINK: asStr(process.env.ERLC_JOIN_LINK, "https://policeroleplay.community/join/CHRPSRP"),
  ROLE_ERLC_CMD: asStr(process.env.ROLE_ERLC_CMD, ""),

  // Docksys
  DOCKSYS_API_KEY: asStr(process.env.DOCKSYS_API_KEY, ""),
  DOCKSYS_PID: asStr(process.env.DOCKSYS_PID, ""),

  // Ticket System
  CHANNEL_ASSISTANCE: asStr(process.env.CHANNEL_ASSISTANCE, ""),
  CHANNEL_TRANSCRIPTS: asStr(process.env.CHANNEL_TRANSCRIPTS, ""),
  CATEGORY_GENERAL: asStr(process.env.CATEGORY_GENERAL, ""),
  ROLE_GENERAL: asStr(process.env.ROLE_GENERAL, ""),
  CATEGORY_IA: asStr(process.env.CATEGORY_IA, ""),
  ROLE_IA: asStr(process.env.ROLE_IA, ""),
  CATEGORY_HR: asStr(process.env.CATEGORY_HR, ""),
  ROLE_HR: asStr(process.env.ROLE_HR, ""),

  // Community
  CHANNEL_SUGGESTIONS: asStr(process.env.CHANNEL_SUGGESTIONS, ""),
  ROLE_SUGGESTION_MANAGEMENT: asStr(process.env.ROLE_SUGGESTION_MANAGEMENT, ""),

  // Verification
  CHANNEL_VERIFICATION: asStr(process.env.CHANNEL_VERIFICATION, ""),
  ROLE_VERIFIED: asStr(process.env.ROLE_VERIFIED, ""),

  // Infractions
  CHANNEL_INFRACTIONS: asStr(process.env.CHANNEL_INFRACTIONS, ""),
  ROLE_INFRACTION_MANAGEMENT: asStr(process.env.ROLE_INFRACTION_MANAGEMENT, ""),
  ROLE_INFRACTION_DELETE: asStr(process.env.ROLE_INFRACTION_DELETE, ""),

  // Promotions
  CHANNEL_PROMOTIONS: asStr(process.env.CHANNEL_PROMOTIONS, ""),
  ROLE_PROMOTION_MANAGEMENT: asStr(process.env.ROLE_PROMOTION_MANAGEMENT, ""),
  ROLE_PROMOTION_VOID: asStr(process.env.ROLE_PROMOTION_VOID, ""), 

  // Requests
  CHANNEL_REQUESTS: asStr(process.env.CHANNEL_REQUESTS, ""),
  ROLE_REQUEST_PERMISSION: asStr(process.env.ROLE_REQUEST_PERMISSION, ""),

  // Feedback
  CHANNEL_FEEDBACK: asStr(process.env.CHANNEL_FEEDBACK, ""),
};

module.exports = Object.freeze(config);
