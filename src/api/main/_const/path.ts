const MAIN_API_PATH = {
  AUTH: {
    LOGIN: "/api/v1/auth/login",
    REFRESH: "/api/v1/auth/refresh",
    LOGOUT: "/api/v1/auth/logout",
    ME: "/api/v1/auth/me",
    ME_EXPERIENCE_POINTS: "/api/v1/auth/me/experience-points",
    ME_POINTS: "/api/v1/auth/me/points",
    SWITCH_ROLE: "/api/v1/auth/switch-role",
    REQUEST_DM: "/api/v1/auth/me/request-dm",
    PROFILE: "/api/v1/auth/profile",
    PASSWORD: "/api/v1/auth/password",
  },
  STORY: {
    DEFAULT: "/api/v1/stories",
    // Detail and members accept the story id (UUID) or its slug
    DETAIL: (identifier: string) => `/api/v1/stories/${identifier}`,
    MEMBERS: (identifier: string) => `/api/v1/stories/${identifier}/members`,
    // Join and cancel-join take the id only
    JOIN: (id: string) => `/api/v1/stories/${id}/join`,
    CANCEL_JOIN: (id: string) => `/api/v1/stories/${id}/cancel-join`,
    // Comment list accepts the id or slug; writes take the story id only
    COMMENTS: (identifier: string) => `/api/v1/stories/${identifier}/comments`,
    COMMENT: (id: string, commentId: string) =>
      `/api/v1/stories/${id}/comments/${commentId}`,
    COMMENT_PIN: (id: string, commentId: string) =>
      `/api/v1/stories/${id}/comments/${commentId}/pin`,
    COMMENT_UNPIN: (id: string, commentId: string) =>
      `/api/v1/stories/${id}/comments/${commentId}/unpin`,
    // PUT sets (or switches) the caller's reaction, DELETE removes it
    COMMENT_REACTION: (id: string, commentId: string) =>
      `/api/v1/stories/${id}/comments/${commentId}/reaction`,
    COMMENT_REPLIES: (identifier: string, commentId: string) =>
      `/api/v1/stories/${identifier}/comments/${commentId}/replies`,
    // Public list of who reacted (comments and replies), newest first
    COMMENT_REACTIONS: (identifier: string, commentId: string) =>
      `/api/v1/stories/${identifier}/comments/${commentId}/reactions`,
  },
  EVENT: {
    DEFAULT: "/api/v1/events",
    // Detail and members accept the event id (UUID) or its slug
    DETAIL: (identifier: string) => `/api/v1/events/${identifier}`,
    MEMBERS: (identifier: string) => `/api/v1/events/${identifier}/members`,
    // Join and cancel-join take the id only
    JOIN: (id: string) => `/api/v1/events/${id}/join`,
    CANCEL_JOIN: (id: string) => `/api/v1/events/${id}/cancel-join`,
    // Comment list accepts the id or slug; writes take the event id only
    COMMENTS: (identifier: string) => `/api/v1/events/${identifier}/comments`,
    COMMENT: (id: string, commentId: string) =>
      `/api/v1/events/${id}/comments/${commentId}`,
    COMMENT_PIN: (id: string, commentId: string) =>
      `/api/v1/events/${id}/comments/${commentId}/pin`,
    COMMENT_UNPIN: (id: string, commentId: string) =>
      `/api/v1/events/${id}/comments/${commentId}/unpin`,
    // PUT sets (or switches) the caller's reaction, DELETE removes it
    COMMENT_REACTION: (id: string, commentId: string) =>
      `/api/v1/events/${id}/comments/${commentId}/reaction`,
    COMMENT_REPLIES: (identifier: string, commentId: string) =>
      `/api/v1/events/${identifier}/comments/${commentId}/replies`,
    // Public list of who reacted (comments and replies), newest first
    COMMENT_REACTIONS: (identifier: string, commentId: string) =>
      `/api/v1/events/${identifier}/comments/${commentId}/reactions`,
  },
  SCHEDULE: {
    DEFAULT: "/api/v1/schedules",
  },
  USER: {
    // Public guildmates list; search matches username or display name
    DEFAULT: "/api/v1/users",
    TOP_DM_EXPERIENCE: "/api/v1/users/top-dm-experience",
    TOP_PLAYER_EXPERIENCE: "/api/v1/users/top-player-experience",
    // Detail and story lists accept the username or the user id
    DETAIL: (identifier: string) =>
      `/api/v1/users/${encodeURIComponent(identifier)}`,
    CREATED_STORIES: (identifier: string) =>
      `/api/v1/users/${encodeURIComponent(identifier)}/created-stories`,
    JOINED_STORIES: (identifier: string) =>
      `/api/v1/users/${encodeURIComponent(identifier)}/joined-stories`,
    JOINED_EVENTS: (identifier: string) =>
      `/api/v1/users/${encodeURIComponent(identifier)}/joined-events`,
  },
  BOARD: {
    STORY: {
      // Player board: stories the logged-in user is a member of
      DEFAULT: "/api/v1/board/stories",
      // Detail and members 404 unless the caller is a member
      DETAIL: (id: string) => `/api/v1/board/stories/${id}`,
      MEMBERS: (id: string) => `/api/v1/board/stories/${id}/members`,
    },
    EVENT: {
      // Player board: events the logged-in user is a member of
      DEFAULT: "/api/v1/board/events",
      // Detail and members 404 unless the caller is a member
      DETAIL: (id: string) => `/api/v1/board/events/${id}`,
      MEMBERS: (id: string) => `/api/v1/board/events/${id}/members`,
    },
  },
  FILE: {
    UPLOAD: "/api/v1/files/upload",
  },
  MASTER: {
    IAM: {
      USER: {
        DEFAULT: "/api/v1/master/iam/users",
        OPTIONS: "/api/v1/master/iam/users/options",
        GUESTS: "/api/v1/master/iam/users/guests",
        LINK_GUEST: (id: string) =>
          `/api/v1/master/iam/users/guests/${id}/link`,
        DETAIL: (id: string) => `/api/v1/master/iam/users/${id}`,
        EXPERIENCE_POINTS: (id: string) =>
          `/api/v1/master/iam/users/${id}/experience-points`,
        POINTS: (id: string) => `/api/v1/master/iam/users/${id}/points`,
      },
      ROLE: {
        DEFAULT: "/api/v1/master/iam/roles",
        OPTIONS: "/api/v1/master/iam/roles/options",
        DETAIL: (id: string) => `/api/v1/master/iam/roles/${id}`,
      },
      PERMISSION: {
        DEFAULT: "/api/v1/master/iam/permissions",
        OPTIONS: "/api/v1/master/iam/permissions/options",
      },
    },
    STORY: {
      DEFAULT: "/api/v1/master/stories",
      DETAIL: (id: string) => `/api/v1/master/stories/${id}`,
      ARCHIVE: (id: string) => `/api/v1/master/stories/${id}/archive`,
      PUBLISH: (id: string) => `/api/v1/master/stories/${id}/publish`,
      UNARCHIVE: (id: string) => `/api/v1/master/stories/${id}/unarchive`,
      CANCEL: (id: string) => `/api/v1/master/stories/${id}/cancel`,
      COMPLETE: (id: string) => `/api/v1/master/stories/${id}/complete`,
      MEMBERS: (id: string) => `/api/v1/master/stories/${id}/members`,
      AVAILABLE_USERS: (id: string) =>
        `/api/v1/master/stories/${id}/available-users`,
    },
    // Event ids must be UUIDs here (no slugs)
    EVENT: {
      DEFAULT: "/api/v1/master/events",
      DETAIL: (id: string) => `/api/v1/master/events/${id}`,
      ARCHIVE: (id: string) => `/api/v1/master/events/${id}/archive`,
      PUBLISH: (id: string) => `/api/v1/master/events/${id}/publish`,
      UNARCHIVE: (id: string) => `/api/v1/master/events/${id}/unarchive`,
      CANCEL: (id: string) => `/api/v1/master/events/${id}/cancel`,
      COMPLETE: (id: string) => `/api/v1/master/events/${id}/complete`,
      MEMBERS: (id: string) => `/api/v1/master/events/${id}/members`,
      AVAILABLE_USERS: (id: string) =>
        `/api/v1/master/events/${id}/available-users`,
    },
    CRON: {
      DEFAULT: "/api/v1/master/crons",
      RUN: (key: string) => `/api/v1/master/crons/${key}`,
    },
  },
};

export default MAIN_API_PATH;
