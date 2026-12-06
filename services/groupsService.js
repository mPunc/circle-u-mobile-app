import { db } from '../lib/firebase'
import { addDoc, collection, serverTimestamp, query, getDocs, doc, updateDoc, arrayUnion, orderBy, startAt, endAt } from 'firebase/firestore'

import { readGroupsDataRepoAsync } from '../repo/groupsRepo'
import { readGroupsDataCacheAsync, updateGroupsDataCacheAsync } from '../lib/caching'

/**
 * @typedef GroupData
 * @property {number} updatedAt
 * @property {string} name
 * @property {string[]} members
 * @property {string} createdBy
 * @property {Date} createdAt
 * @property {LastActivity} lastActivity
 * @property {string} [avatar]
 * 
 * @typedef LastActivity
 * @property {string} senderId
 * @property {string} type
 * @property {string} content
 * @property {Date} createdAt
 */

/**
 * Returns fully updated groupsData. Reads cache-first. Checks and updates from database for existing "groupsData".
 * Adds new properties to "groupsData" in cache for any new given groupId as a key, matching "groups" collection in database. For ProfileContext.
 * @param {string[]} groupIds check for updates for ids
 * @returns {Promise<Object.<string, GroupData>>} updated groupData
 */
export async function getGroupsDataAsync(groupIds = []) {
  try {
  console.log("\x1b[92m" + "groupsService - getGroupsDataAsync() start" + "\x1b[0m")
  if (!Array.isArray(groupIds)) groupIds = []
  const groupsDataCache = await readGroupsDataCacheAsync()
  let needUpdates = []

  // If cache is not nullish, check if any in existing cache need updates, then check if recieved groupIds exist in cache storage, fill needUpdates
  if (groupsDataCache != null) {
    const timeNow = Date.now()
    for (const [groupId, groupData] of Object.entries(groupsDataCache)) {
      if (timeNow - groupData.updatedAt > 3600000) {
        needUpdates.push(groupId)
      }
    }
    groupIds.forEach((id) => {
      if (!(id in groupsDataCache)) {
        needUpdates.push(id)
      }
    })
    // If none need update
    if (needUpdates.length === 0) {
      console.log("\x1b[4;92m" + "groupsService - no groupsData updated, returning existing cache" + "\x1b[0m")
      return groupsDataCache
    }
  }
  // Else cache is nullish, check if groupIds !== [], needUpdates = groupIds
  else if (groupIds.length > 0) {
    console.log("\x1b[33m" + "groupsService\t:\tcache empty, updating..." + "\x1b[0m")
    needUpdates = groupIds
  }
  // Else cache is nullish and groupIds === [], return {}
  else {
    console.log("\x1b[4;31m" + "groupsService - groupsData == {}" + "\x1b[0m")
    return {}
  }

  // needUpdates !== []
  console.log("\x1b[4;33m" + 'groupsRepo - "groups" read from DB:'+ "\x1b[0m\t", needUpdates)
  const data = await readGroupsDataRepoAsync(needUpdates)
  updateGroupsDataCacheAsync(data)
  return Object.assign(groupsDataCache ?? {}, data)
  } catch (error) {
    console.log("\x1b[4;31m" + "groupsService - Something went wrong, please try again." + "\x1b[0m")
    // error handling
    return {}
  }
}

// checked line

/**
 * - Creates a simple group, used in groups/create // unfinished
 * @param {string} uid 
 * @param {string} groupName 
 */
export async function createGroupAsync(uid, groupName) {
  const groupColl = collection(db, "groups")
  await addDoc(groupColl, {
    name: groupName,
    createdBy: uid,
    createdAt: serverTimestamp(),
    members: [uid],
    lastActivity: {}
  })
}

/**
 * Returns array of {uid, username} or null, can exclude uids, used in useAddMembers()
 * @param {string} username
 * @param {string[] | null} [exclude]
 * @returns {Promise<import('../hooks/useProfile').PreviewData[] | null>}
 */
export async function searchForMembersByUsernameAsync(username, exclude = null) {
  try {
    const q = query(
      collection(db, "profiles"),
      orderBy("username"),
      startAt(username.trim()),
      endAt(username.trim() + "\uf8ff")
    )
    const qSnap = await getDocs(q)
    // set for filtering
    const excludeUids = new Set(exclude)
    const foundUsers = qSnap.docs.map((doc) => ({
      id: doc.id,
      name: doc.get("username"),
      avatar: doc.get("avatar")
    }))
    .filter((user) => !excludeUids.has(user.id))
    return foundUsers
  } catch (error) {
    console.log("ERROR \t searching for members: ", error)
  }
  return null
}

/**
 * Adds array of memberIds to target group, used in useAddMembers()
 * @param {string} groupId 
 * @param {string[]} memberIds 
 * @returns {Promise<boolean>}
 */
export async function addMembersToGroupAsync(groupId, memberIds) {
  try {
    const groupRef = doc(db, "groups", groupId)
    await updateDoc(groupRef, {
      members: arrayUnion(...memberIds)
    })
    return true
  } catch (error) {
    console.log("ERROR \t adding members: ", error)
    return false
  }
}
