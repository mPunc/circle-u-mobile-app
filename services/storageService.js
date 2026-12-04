import { db } from '../lib/firebase'
import { readProfilesDataCacheAsync, updateProfilesDataCacheAsync } from '../lib/caching'
import { query, where, documentId, collection, getDocs} from 'firebase/firestore'

/**
 * Reads cache-first, updates from db if needed, used in ProfileContext.
 * @param {string[]} [uids] uids of profiles to check for updates.
 * @returns {Promise<Object.<string, import('../lib/caching').ProfileDataCached>>} Returns other users' ProfileDataCached with their uids as keys.
 */
export async function getProfilesDataAsync(uids) {
  console.log("\x1b[94m" + "storageService - getProfilesDataAsync() start" + "\x1b[0m")
  const profilesDataCache = await readProfilesDataCacheAsync()
  // Check if uids is not nullish and not an empty array
  if (uids != null && uids.length !== 0) {
    // Filter check if null or updated over an hour ago
    const needUpdates = uids.filter((uid) => 
      profilesDataCache == null
      || profilesDataCache[uid] == null
      || Date.now() - profilesDataCache[uid].updatedAt > 3600000
    )
    if (needUpdates.length > 0) {
      console.log("\x1b[4;33m" + 'storageService - "profiles" from DB read:\t' + "\x1b[0m", needUpdates)
      const q = query(collection(db, "profiles"), where(documentId(), "in", needUpdates))
      const qSnap = await getDocs(q)
      const data = Object.fromEntries(
        qSnap.docs.map(doc => [doc.id, {
          updatedAt: Date.now(),
          username: doc.data().username,
          email: doc.data().email
        }])
      )
      await updateProfilesDataCacheAsync(data)
      // @ts-ignore never null here istg
      return readProfilesDataCacheAsync()
    }
  }
  if (profilesDataCache != null) {
    console.log("\x1b[4;94m" + "storageService - no profilesData updated, returning existing cache" + "\x1b[0m")
    return profilesDataCache
  }
  else {
    console.log("\x1b[4;31m" + "storageService - profilesData == {}" + "\x1b[0m")
    return {}
  }
}
