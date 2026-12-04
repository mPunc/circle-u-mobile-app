import { db } from '../lib/firebase'
import { readGroupsDataCacheAsync, updateGroupsDataCacheAsync } from '../lib/caching'
import { addDoc, collection, serverTimestamp, query, where, getDocs, doc, updateDoc, arrayUnion, getDoc, orderBy, startAt, endAt, documentId } from 'firebase/firestore'

/**
 * @typedef GroupPreviewData
 * @property {string} id
 * @property {string} name
 * @property {string} avatar
 * @property {LastActivityData} lastActivity
 */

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
 * @typedef LastActivityData
 * @property {string} senderId
 * @property {string} type
 * @property {string} content
 * @property {Date} createdAt
 */

/**
 * @typedef GroupDataCached
 * @property {number} updatedAt
 * @property {string} name
 * @property {string[]} members
 * @property {string} createdBy
 * @property {Date} createdAt
 * @property {LastActivityData} lastActivity
 */

/**
 * - Reads cache-first, updates from db if needed, used in ProfileContext.
 * @param {string[]} groupIds groupIds for groups to check for updates.
 * @returns {Promise<Object.<string, GroupDataCached>>} GroupDataCached for sent groupIds with their ids as keys.
 */
export async function getGroupsDataAsync(groupIds = []) {
  console.log("\x1b[92m" + "groupsService - getGroupsDataAsync() start" + "\x1b[0m")
  if (!Array.isArray(groupIds)) groupIds = []
  const groupsDataCache = await readGroupsDataCacheAsync()
  let needUpdates = []
  // If cache is not nullish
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
  }
  // If cache is nullish and groupIds isn't empty, need updates for all received ids
  else if (groupsDataCache == null && groupIds.length > 0) {
    console.log("\x1b[33m" + "groupsService\t:\tcache empty, updating..." + "\x1b[0m")
    needUpdates = groupIds
  }
  // Else cache is nullish and groupIds is empty, return {}
  else {
    console.log("\x1b[4;31m" + "groupsService - groupsData == {}" + "\x1b[0m")
    return {}
  }
  if (needUpdates.length > 0) {
    console.log("\x1b[4;33m" + 'groupsService - "groups" from DB read:'+ "\x1b[0m\t", needUpdates)
    const q = query(collection(db, "groups"), where(documentId(), "in", [...new Set(needUpdates)]))
    const qSnap = await getDocs(q)
    const data = Object.fromEntries(
      qSnap.docs.map(doc => [doc.id , {
        updatedAt: Date.now(),
        name: doc.data().name,
        members: doc.data().members,
        createdBy: doc.data().createdBy,
        createdAt: doc.data().createdAt.toDate(),
        lastActivity: {
          ...doc.data().lastActivity,
          createdAt: doc.data().lastActivity?.createdAt?.toDate()
        }
      }])
    )
    await updateGroupsDataCacheAsync(data)
    // @ts-ignore never null here istg
    return readGroupsDataCacheAsync()
  }
  console.log("\x1b[4;92m" + "groupsService - no groupsData updated, returning existing cache" + "\x1b[0m")
  // @ts-ignore never null here istg
  return groupsDataCache
}

/**
 * Fetches single group data by id, used in groups/[id] dynamic route
 * @param {string} id
 * @returns {Promise<Object | null>}
 */
export async function getGroupByIdAsync(id) {
  try {
    console.log("groupsService\t:\tReading group data from DB for id == ", id)
    const groupRef = doc(db, "groups", id)
    const groupSnap = await getDoc(groupRef)
    if (groupSnap.exists()) return groupSnap.data()
  } catch (error) {
    console.log("ERROR \t fetching group data: ", error)
  }
  return null
}

/**
 * Returns array of {uid, username} or null, can exclude uids, used in useAddMembers()
 * @param {string} username
 * @param {string[] | null} [exclude]
 * @returns {Promise<{uid: string, username: string}[] | null>}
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
      uid: doc.id,
      username: doc.get("username")
    }))
    .filter((user) => !excludeUids.has(user.uid))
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
