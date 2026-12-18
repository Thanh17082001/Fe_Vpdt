/** User-facing messages shared by every call to the back end. */
export const NETWORK_ERROR_MESSAGE = "Không kết nối được máy chủ. Vui lòng thử lại.";

export const TOO_MANY_REQUESTS = 429;
/**
 * Replaces the back end's message on 429: its rate limiter answers in English
 * ("Too Many Requests"), which must not reach Vietnamese users.
 */
export const RATE_LIMITED_MESSAGE = "Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.";
