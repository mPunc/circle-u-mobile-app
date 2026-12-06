import { db } from "../lib/firebase"
import { query, collection, where, documentId, getDocs } from "firebase/firestore"

/**
 * Reads from firestore database for given array of groupIds
 * @param {string[]} groupIds groupIds for groups to read from firestore
 * @returns {Promise<Object.<string, import("../services/groupsService").GroupData>>}
 */
export async function readGroupsDataRepoAsync(groupIds) {
  const q = query(collection(db, "groups"), where(documentId(), "in", [...new Set(groupIds)]))
  const qSnap = await getDocs(q)
  const dataObject = Object.fromEntries(
    qSnap.docs.map(doc => {
      const data = doc.data()
      return [doc.id, {
        updatedAt: Date.now(),
        name: data.name,
        members: data.members,
        createdBy: data.createdBy,
        createdAt: data.createdAt.toDate(),
        lastActivity: {
          ...data.lastActivity,
          createdAt: data.lastActivity?.createdAt?.toDate()
        }
      }]
    })
  )
  return dataObject
}

export async function writeGroupsDataRepoAsync() {

}
