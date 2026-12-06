import AsyncStorage from '@react-native-async-storage/async-storage'

// for groupsData in ProfileContext

/**
 * Reads and returns current user's cached "groupsData" from AsyncStorage as an Object.
 * @returns {Promise<Object.<string, import('../services/groupsService').GroupData> | null>}
 */
export async function readGroupsDataCacheAsync() {
  try {
    const jsonGroupsData = await AsyncStorage.getItem("groupsData")
    return jsonGroupsData != null ? JSON.parse(jsonGroupsData) : null
  } catch (error) {
    throw error
  }
}

/**
 * Updates current user's cache for "groupsData" using AsyncStorage, uses merge.
 * @param {Object.<string, import('../services/groupsService').GroupData>} groupsData
 */
export async function updateGroupsDataCacheAsync(groupsData) {
  try {
    const jsonGroupsData = JSON.stringify(groupsData)
    AsyncStorage.mergeItem("groupsData", jsonGroupsData)
  } catch (error) {
    throw error
  }
}

// Temporary remove and clear AsyncStorage for TESTING

/**
 * Clears value from AsyncStorage for given key using AsyncStorage.removeItem(key)
 * @param {string} key
 */
export async function removeCacheAsync(key) {
  try {
    AsyncStorage.removeItem(key)
  } catch (e) {
    console.log(e)
  }
}
export async function wipeCacheAsync() {
  try {
    AsyncStorage.clear()
  } catch (e) {
    console.log(e)
  }
}









// add avatar and other similar data
/**
 * @typedef ProfileDataCached
 * @property {number} updatedAt
 * @property {string} username
 * @property {string} email
 */

/**
 * - Caches ProfileData of other profiles to AS
 * @param {Object.<string, ProfileDataCached>} profilesData
 */
export async function updateProfilesDataCacheAsync(profilesData) {
  try {
    const jsonData = JSON.stringify(profilesData)
    AsyncStorage.mergeItem("profilesData", jsonData)
  } catch (e) {
    console.log(e)
  }
}
/**
 * - Reads cached ProfileData of other profiles from AS
 * @returns {Promise<Object.<string, ProfileDataCached> | null>}
 */
export async function readProfilesDataCacheAsync() {
  try {
    const jsonData = await AsyncStorage.getItem("profilesData")
    return jsonData != null ? JSON.parse(jsonData) : null
  } catch (e) {
    console.log(e)
  }
  return null
}
