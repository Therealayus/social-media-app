/**
 * Socket event names
 *
 * Rules:
 * - CLIENT_*  → client → server
 * - *  → server → client
 * - Past tense for server events (state already changed)
 */
export const SOCKET_EVENTS = {
  /* ───────────────────────── FOLLOW SYSTEM ───────────────────────── */

  FOLLOW_REQUEST: "follow:request",      // private profile → request created
  FOLLOW_CANCEL: "follow:cancel",        // request cancelled OR unfollow
  FOLLOW_APPROVED: "follow:approved",    // request approved OR public follow
  FOLLOW_REJECTED: "follow:rejected",    // request rejected by target

  /* ───────────────────────── POSTS ───────────────────────── */

  POST_LIKED: "post:liked",
  POST_UNLIKED: "post:unliked",

  /* ───────────────────────── COMMENTS ───────────────────────── */

  COMMENT_ADDED: "comment:added",
  COMMENT_LIKED: "comment:liked",

  /* ───────────────────────── NOTIFICATIONS ───────────────────────── */

  NOTIFICATION_NEW: "notification:new",

  /* ───────────────────────── FEED ───────────────────────── */

  FEED_INVALIDATE: "feed:invalidate",

  /* ───────────────────────── SYSTEM ───────────────────────── */

  CLIENT_PING: "sys:ping",   // client → server
  PONG: "sys:pong"    // server → client
} as const;

/**
 * Union type of all socket events
 */
export type SocketEvent =
  (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS];
