import { useContext } from 'react'
import { ProfileContext } from '../contexts/ProfileContext'

/**
 * @typedef PreviewData
 * @property {string} id
 * @property {string} name
 * @property {string} [avatar]
 * @property {import('../services/groupsService').LastActivityData} [lastActivity]
 */

/**
 * Hook for ProfileContext, wraps whole (dashboard)
 * @returns {{
 * profile: import('../services/profileService').ProfileData,
 * editProfile: (data: object) => Promise<void>,
 * groupsData: Object.<string, import('../services/groupsService').GroupDataCached>,
 * handleGroupsData: (ids: string[] = []) => Promise<void>,
 * profilesData: Object.<string, import('../lib/caching').ProfileDataCached>,
 * handleProfilesData: (uids: string[] = []) => Promise<void>,
 * formatGroupsDataForConversationList: () => PreviewData[],
 * }}
 */
export function useProfile() {
  const context = useContext(ProfileContext)
  
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider')
  }
  
  return context
}
