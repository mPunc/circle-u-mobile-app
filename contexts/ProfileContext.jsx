import { createContext, useState, useEffect } from 'react'
import { useUser } from '../hooks/useUser'
import { loadProfileAsync, editProfileAsync } from '../services/profileService'
import { getGroupsDataAsync } from '../services/groupsService'
import { getProfilesDataAsync } from '../services/storageService'

// @ts-ignore
export const ProfileContext = createContext()

/**
 * - Component provider for ProfileContext, enables useProfile() hook
 * @param {Object} props
 * @param {import('react').JSX.Element} props.children
 */
export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState({})
  const [groupsData, setGroupsData] = useState({})
  const [profilesData, setProfilesData] = useState({})
  const { user } = useUser()

  /**
   * - Updates profile date for current user
   * @param {Object} data object to send to write in db
   */
  async function editProfile(data) {
    try {
      await editProfileAsync(user.uid, data)
      setProfile(prev => ({
        ...prev,
        ...data
      }))
    } catch (error) {
      throw error
    }
  }

  /**
   * - Handles profilesData, reads, updates for given uid array
   * @param {string[]} [uids] 
   */
  async function handleProfilesData(uids) {
    console.log("\x1b[36m" + "## ProfileContext - handleProfilesData uids: " + "\x1b[0m", uids)
    const refreshedProfilesData = await getProfilesDataAsync(uids)
    setProfilesData(refreshedProfilesData)
  }
  /**
   * - Handles groupsData, reads, updates for given id array
   * @param {string[]} [ids]
   */
  async function handleGroupsData(ids) {
    console.log("\x1b[36m" + "## ProfileContext - handleGroupsData ids: " + "\x1b[0m", ids)
    const refreshedGroupData = await getGroupsDataAsync(ids)
    setGroupsData(refreshedGroupData)
  }

  /**
   * - Loads profile whenever the user changes (logs in or out)
   */
  async function loadProfile() {
    console.log("\x1b[36m" + "## ProfileContext - loadProfile" + "\x1b[0m")
    const data = await loadProfileAsync(user.uid)
    // add exception handling for data == {} and errors
    setProfile(data)
  }

  /**
   * - Formats groupsData to PreviewData[], use with ConversationList
   * @returns {import('../hooks/useProfile').PreviewData[]}
   */
  function formatGroupsDataForConversationList() {
    return Object.entries(groupsData).map((groupData) => ({
      id: groupData[0],
      name: groupData[1].name,
      avatar: groupData[1]?.avatar ?? null,
      lastActivity: groupData[1].lastActivity
    }))
  }

  useEffect(() => {
    if (!!user) {
      loadProfile()
      handleGroupsData()
      handleProfilesData()
    } else {
      setProfile({})
    }
  }, [user])
  return (
    <ProfileContext.Provider value={{ profile, editProfile, groupsData, handleGroupsData, profilesData, handleProfilesData, formatGroupsDataForConversationList }}>
      {children}
    </ProfileContext.Provider>
  )
}
