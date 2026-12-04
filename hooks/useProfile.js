import { useContext } from 'react'
import { ProfileContext } from '../contexts/ProfileContext'

/**
 * Hook for ProfileContext, wraps whole (dashboard)
 * @returns {{
 * profile: import("../services/profileService").ProfileData,
 * editProfile: (data: object) => Promise<void>,
 * groupsData: Object.<string, import("../services/groupsService").GroupDataCached>,
 * handleGroupsData: (ids: string[] = []) => Promise<void>,
 * profilesData: Object.<string, import('../lib/caching').ProfileDataCached>,
 * handleProfilesData: (uids: string[] = []) => Promise<void>,
 * formatGroupsDataForConversationList: () => import('../services/groupsService').GroupPreviewData[],
 * }}
 */
export function useProfile() {
  const context = useContext(ProfileContext)
  
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider')
  }
  
  return context
}
