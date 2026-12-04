// formatter for timestamps and similar

import { Timestamp } from "firebase/firestore"

/**
 * - Returns string for messages.
 * @param {Date|null} messageDate from db converted to Date.
 * @param {Intl.LocalesArgument} [locale = "en-GB"]
 * @returns {string}
 */
export function formatDateForMessages(messageDate, locale = "en-GB") {
  messageDate = convertToDate(messageDate)
  if (messageDate == null) return "nullish"
  try {
    const now = new Date()
    // check today
    if (now.getDate() === messageDate.getDate() && now.getMonth() === messageDate.getMonth() && now.getFullYear() === messageDate.getFullYear()) {
      return messageDate.toLocaleString(locale, {hour: "2-digit", minute: "2-digit"})
    }
    // check yesterday
    now.setDate(now.getDate() - 1)
    if (now.getDate() === messageDate.getDate() && now.getMonth() === messageDate.getMonth() && now.getFullYear() === messageDate.getFullYear()) {
      return "Yesterday " + messageDate.toLocaleString(locale, {hour: "2-digit", minute: "2-digit"})
    }
    return messageDate.toLocaleString(locale, {weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"})
  } catch (e) {
    return "not Date"
  }
}

/**
 * - Returns JS Date no matter what or null for trash
 * @param {string | Date | import("firebase/firestore").Timestamp | null} someDateFormat
 * @returns {Date | null}
 */
export function convertToDate(someDateFormat) {
  if (typeof someDateFormat === "string") {
    const date = new Date(someDateFormat)
    return Number.isNaN(date.getTime()) ? null : date
  }
  if (someDateFormat instanceof Date) return someDateFormat
  if (someDateFormat == null) return null
  if ("toDate" in someDateFormat && typeof someDateFormat.toDate === "function") {
    return someDateFormat.toDate()
  }
  return null
}
