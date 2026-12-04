import AsyncStorage from '@react-native-async-storage/async-storage'

/**
 * - Clears value from AS for given key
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

/**
 * - Caches GroupData to AS
 * @param {Object.<string, import('../services/groupsService').GroupDataCached>} groupsData
 */
export async function updateGroupsDataCacheAsync(groupsData) {
  try {
    const jsonData = JSON.stringify(groupsData)
    AsyncStorage.mergeItem("groupsData", jsonData)
  } catch (e) {
    console.log(e)
  }
}
/**
 * - Reads cached GroupData from AS
 * @returns {Promise<Object.<string, import('../services/groupsService').GroupDataCached> | null>}
 */
export async function readGroupsDataCacheAsync() {
  try {
    const jsonData = await AsyncStorage.getItem("groupsData")
    // the Date read from here is a string, fix that shit and fml
    return jsonData != null ? JSON.parse(jsonData) : null
  } catch (e) {
    console.log(e)
  }
  return null
}
